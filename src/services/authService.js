import { createCorrelationId, logger, maskSensitiveData } from "../utils/logger.js";

const SESSION_KEY = "fleet-edge-auth-session";
const AUTH_NOTICE_KEY = "fleet-edge-auth-notice";
const PKCE_KEY = "fleet-edge-pkce";
const SUPER_USER_ROLE = "Super User";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";
const API_TIMEOUT_MS = Number(import.meta.env.VITE_API_TIMEOUT_MS || 15000);
const OAUTH2_CLIENT_ID = import.meta.env.VITE_OAUTH2_CLIENT_ID || "fleet-edge-web";
const OAUTH2_SCOPE = import.meta.env.VITE_OAUTH2_SCOPE || "openid profile email fleet:read fleet:write";
const OAUTH2_REDIRECT_PATH = import.meta.env.VITE_OAUTH2_REDIRECT_PATH || "/";
const BACKEND_TO_FRONTEND_MODULES = {
  samsara: "tracking",
  expenses: "payroll",
  repairs: "maintenance"
};

const providerConfig = {
  google: {
    label: "Google",
    authPath: "/api/auth/oauth/google"
  },
  apple: {
    label: "Apple",
    authPath: "/api/auth/oauth/apple"
  }
};

function readJson(key, fallback) {
  try {
    return JSON.parse(window.localStorage.getItem(key)) || fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  window.localStorage.setItem(key, JSON.stringify(value));
}

function readSessionJson(key, fallback) {
  try {
    return JSON.parse(window.sessionStorage.getItem(key)) || fallback;
  } catch {
    return fallback;
  }
}

function writeSessionJson(key, value) {
  window.sessionStorage.setItem(key, JSON.stringify(value));
}

function normalizeFrontendModules(modules = []) {
  return Array.from(new Set(
    modules
      .map((moduleId) => BACKEND_TO_FRONTEND_MODULES[moduleId] || moduleId)
      .filter(Boolean)
  ));
}

function readOAuthCallbackSession() {
  const params = new URLSearchParams(window.location.search);
  const token = params.get("token");
  const authError = params.get("auth_error");
  if (!authError && !token) return null;
  window.localStorage.setItem(AUTH_NOTICE_KEY, authError || "Legacy token callback sign-in is not supported. Please sign in again.");
  cleanAuthCallbackUrl();
  return null;
}

function authRedirectUri() {
  return `${window.location.origin}${OAUTH2_REDIRECT_PATH}`;
}

function cleanAuthCallbackUrl() {
  const cleanUrl = `${window.location.origin}${window.location.pathname}${window.location.hash}`;
  window.history.replaceState({}, document.title, cleanUrl);
}

function decodeTokenPayload(token) {
  try {
    const payload = String(token || "").split(".")[1];
    if (!payload) return {};
    const padded = payload.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(payload.length / 4) * 4, "=");
    return JSON.parse(window.atob(padded));
  } catch {
    return {};
  }
}

function normalizeSessionModules(session) {
  if (!session?.user) return session;
  const tokenModules = decodeTokenPayload(session.token || session.accessToken).modules || [];
  const modules = session.user.modules?.length ? session.user.modules : tokenModules;
  return { ...session, user: { ...session.user, modules: normalizeFrontendModules(modules) } };
}

function normalizeSession(result, provider = "authorization_code") {
  const session = {
    token: result.access_token || result.token,
    accessToken: result.access_token || result.token,
    refreshToken: result.refresh_token || result.refreshToken,
    tokenType: result.token_type || "Bearer",
    expiresIn: result.expires_in,
    scope: result.scope || "",
    provider,
    user: result.user
  };
  const normalizedSession = normalizeSessionModules(session);
  writeJson(SESSION_KEY, normalizedSession);
  return normalizedSession;
}

async function postAuth(path, body) {
  const correlationId = createCorrelationId();
  logger.debug("Auth request started", { correlationId, path, body: maskSensitiveData(body) });
  const response = await fetchWithTimeout(`${API_BASE_URL}${path}`, {
    method: "POST",
    headers: buildRequestHeaders({ correlationId, hasBody: true }),
    credentials: "include",
    body: JSON.stringify(body)
  });

  if (!response.ok) {
    const message = await response.text();
    logger.error("Auth request failed", { correlationId, backendCorrelationId: response.headers.get("X-Correlation-Id"), path, status: response.status, message });
    throw new Error(message || "Authentication request failed.");
  }

  logger.info("Auth request completed", { correlationId, backendCorrelationId: response.headers.get("X-Correlation-Id"), path, status: response.status });
  return response.json();
}

async function signInWithAuthorizationCode({ email, password }) {
  const redirectUri = authRedirectUri();
  const pkce = await createPkcePair();
  const authorization = await postAuth("/api/auth/authorize", {
    response_type: "code",
    client_id: OAUTH2_CLIENT_ID,
    redirect_uri: redirectUri,
    scope: OAUTH2_SCOPE,
    code_challenge: pkce.challenge,
    code_challenge_method: "S256",
    email,
    password
  });
  const token = await postAuth("/api/auth/token", {
    grant_type: "authorization_code",
    client_id: OAUTH2_CLIENT_ID,
    redirect_uri: redirectUri,
    code: authorization.code,
    code_verifier: pkce.verifier
  });
  return normalizeSession(token);
}

async function refreshStoredSession(session) {
  if (!session?.refreshToken) return null;
  const token = await postAuth("/api/auth/token", {
    grant_type: "refresh_token",
    refresh_token: session.refreshToken,
    scope: session.scope || ""
  });
  return normalizeSession(token, session.provider || "refresh_token");
}

async function authFetch(path, options = {}) {
  const { _retry, ...fetchOptions } = options;
  const session = readJson(SESSION_KEY, null);
  const existingCorrelationId = headerValue(fetchOptions.headers, "X-Correlation-Id");
  const correlationId = existingCorrelationId || createCorrelationId();
  logger.debug("API request started", { correlationId, path, method: fetchOptions.method || "GET", headers: fetchOptions.headers });
  const response = await fetchWithTimeout(`${API_BASE_URL}${path}`, {
    ...fetchOptions,
    headers: buildRequestHeaders({ headers: fetchOptions.headers, correlationId, token: session?.token, hasBody: Boolean(fetchOptions.body) }),
    credentials: "include"
  });

  if (response.status === 401 && session?.refreshToken && !_retry) {
    try {
      const refreshedSession = await refreshStoredSession(session);
      if (refreshedSession?.token) {
        return authFetch(path, { ...fetchOptions, _retry: true });
      }
    } catch (error) {
      logger.info("Session refresh failed", { correlationId, path, error });
      clearStoredSession();
    }
  }

  if (!response.ok) {
    const message = await response.text();
    logger.error("API request failed", { correlationId, backendCorrelationId: response.headers.get("X-Correlation-Id"), path, method: fetchOptions.method || "GET", status: response.status, message });
    throw new Error(message || "API request failed.");
  }

  logger.info("API request completed", { correlationId, backendCorrelationId: response.headers.get("X-Correlation-Id"), path, method: fetchOptions.method || "GET", status: response.status });
  return response.json();
}

async function createPkcePair() {
  const verifier = randomUrlSafeString(64);
  const bytes = new TextEncoder().encode(verifier);
  if (!window.crypto?.subtle) {
    throw new Error("This browser does not support secure PKCE login.");
  }
  const digest = await window.crypto.subtle.digest("SHA-256", bytes);
  return { verifier, challenge: base64UrlEncode(new Uint8Array(digest)) };
}

function randomUrlSafeString(byteLength) {
  const bytes = new Uint8Array(byteLength);
  window.crypto.getRandomValues(bytes);
  return base64UrlEncode(bytes);
}

function base64UrlEncode(bytes) {
  let binary = "";
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  return window.btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function buildRequestHeaders({ headers = {}, correlationId, token, hasBody = false }) {
  const normalizedHeaders = Object.fromEntries(
    Object.entries(headers || {}).filter(([key]) => String(key).toLowerCase() !== "x-correlation-id")
  );
  return {
    Accept: "application/json",
    ...(hasBody ? { "Content-Type": "application/json" } : {}),
    ...normalizedHeaders,
    "X-Correlation-Id": correlationId,
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  };
}

function headerValue(headers = {}, name) {
  const match = Object.entries(headers || {}).find(([key]) => String(key).toLowerCase() === name.toLowerCase());
  return match?.[1];
}

export async function apiRequest(path, options = {}) {
  return authFetch(path, options);
}

async function fetchWithTimeout(url, options = {}) {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), API_TIMEOUT_MS);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } catch (error) {
    if (error?.name === "AbortError") {
      throw new Error("The backend did not respond in time. Please retry.");
    }
    throw error;
  } finally {
    window.clearTimeout(timeout);
  }
}

export function getStoredSession() {
  const callbackSession = readOAuthCallbackSession();
  if (callbackSession) return callbackSession;
  const session = readJson(SESSION_KEY, null);
  if (!session) return null;
  const storedToken = String(session?.token || session?.accessToken || "");
  if (storedToken && !storedToken.includes(".")) {
    clearStoredSession();
    return null;
  }
  return normalizeSessionModules(session);
}

export async function completeAuthorizationCodeRedirect() {
  const params = new URLSearchParams(window.location.search);
  const code = params.get("code");
  if (!code) return null;
  const authError = params.get("auth_error") || params.get("error_description") || params.get("error");
  if (authError) {
    window.localStorage.setItem(AUTH_NOTICE_KEY, authError);
    cleanAuthCallbackUrl();
    return null;
  }
  const pkce = readSessionJson(PKCE_KEY, null);
  if (!pkce?.verifier || !pkce?.redirectUri || !pkce?.clientId) {
    window.localStorage.setItem(AUTH_NOTICE_KEY, "The sign-in request expired. Please sign in again.");
    cleanAuthCallbackUrl();
    return null;
  }
  if (pkce.state && params.get("state") !== pkce.state) {
    window.localStorage.setItem(AUTH_NOTICE_KEY, "The sign-in state did not match. Please sign in again.");
    cleanAuthCallbackUrl();
    return null;
  }
  try {
    const token = await postAuth("/api/auth/token", {
      grant_type: "authorization_code",
      client_id: pkce.clientId,
      redirect_uri: pkce.redirectUri,
      code,
      code_verifier: pkce.verifier
    });
    return normalizeSession(token);
  } finally {
    window.sessionStorage.removeItem(PKCE_KEY);
    cleanAuthCallbackUrl();
  }
}

export function consumeAuthNotice() {
  const notice = window.localStorage.getItem(AUTH_NOTICE_KEY) || "";
  window.localStorage.removeItem(AUTH_NOTICE_KEY);
  return notice;
}

export function clearStoredSession() {
  window.localStorage.removeItem(SESSION_KEY);
}

export async function signInWithCredentials({ email, password }) {
  return startAuthorizationCodeRedirect({ email, password });
}

export async function signUpWithCredentials({ name, email, password }) {
  const result = await postAuth("/api/auth/signup", { name, email, password });
  if (result.token) writeJson(SESSION_KEY, result);
  return result;
}

export async function signInWithProvider(provider) {
  const config = providerConfig[provider];
  if (!config) throw new Error("Unsupported identity provider.");
  const redirectUri = authRedirectUri();
  const pkce = await createPkcePair();
  const state = createCorrelationId();
  writeSessionJson(PKCE_KEY, { verifier: pkce.verifier, redirectUri, clientId: OAUTH2_CLIENT_ID, state });
  const params = new URLSearchParams({
    redirect_uri: redirectUri,
    client_id: OAUTH2_CLIENT_ID,
    scope: OAUTH2_SCOPE,
    code_challenge: pkce.challenge,
    code_challenge_method: "S256",
    state
  });
  window.location.assign(`${API_BASE_URL}${config.authPath}?${params.toString()}`);
  return null;
}

export async function getRoles() {
  const result = await authFetch("/api/auth/roles");
  return (result.roles || []).map((role) => ({ ...role, modules: normalizeFrontendModules(role.modules || []) }));
}

export async function getModules() {
  const result = await authFetch("/api/auth/modules");
  return result.modules || [];
}

export async function startAuthorizationCodeRedirect({ email, password }) {
  const redirectUri = authRedirectUri();
  const pkce = await createPkcePair();
  const state = createCorrelationId();
  writeSessionJson(PKCE_KEY, { verifier: pkce.verifier, redirectUri, clientId: OAUTH2_CLIENT_ID, state });
  const authorization = await postAuth("/api/auth/authorize", {
    response_type: "code",
    client_id: OAUTH2_CLIENT_ID,
    redirect_uri: redirectUri,
    scope: OAUTH2_SCOPE,
    code_challenge: pkce.challenge,
    code_challenge_method: "S256",
    state,
    email,
    password
  });
  window.location.assign(authorization.redirect_uri);
  return null;
}

export async function getCompanyUsers() {
  const result = await authFetch("/api/auth/users");
  return result.users || [];
}

export async function createRole({ name, modules }) {
  const result = await authFetch("/api/auth/roles", { method: "POST", body: JSON.stringify({ name, modules }) });
  return normalizeRole(result.role);
}

export async function updateRoleModules(roleId, modules) {
  const result = await authFetch(`/api/auth/roles/${encodeURIComponent(roleId)}/modules`, { method: "PATCH", body: JSON.stringify({ modules }) });
  return normalizeRole(result.role);
}

export async function assignUserRole(userId, roleName) {
  const result = await authFetch(`/api/auth/users/${encodeURIComponent(userId)}/role`, {
    method: "PATCH",
    body: JSON.stringify({ role: roleName })
  });
  return result.user;
}

export async function approveCompanyUser(userId) {
  const result = await authFetch(`/api/auth/users/${encodeURIComponent(userId)}/approve`, { method: "PATCH" });
  return result.user;
}

export async function disableCompanyUser(userId) {
  const result = await authFetch(`/api/auth/users/${encodeURIComponent(userId)}/disable`, { method: "PATCH" });
  return result.user;
}

export function getAccessibleModules() {
  return [];
}

export async function getIntegrationSnapshot() {
  return authFetch("/api/integrations");
}

export async function saveIntegrationConfig(config) {
  return authFetch("/api/integrations", { method: "POST", body: JSON.stringify(config) });
}

export async function updateIntegrationConfig(providerId, config) {
  return authFetch(`/api/integrations/${encodeURIComponent(providerId)}`, { method: "PATCH", body: JSON.stringify(config) });
}

export async function deactivateIntegrationConfig(providerId) {
  return authFetch(`/api/integrations/${encodeURIComponent(providerId)}/deactivate`, { method: "PATCH", body: JSON.stringify({}) });
}

export function userCanAccessModule(roleName, moduleId) {
  if (moduleId === "loadDetail") return getAccessibleModules(roleName).includes("dispatch");
  return getAccessibleModules(roleName).includes(moduleId);
}

export { API_BASE_URL, providerConfig, SUPER_USER_ROLE };

function normalizeRole(role) {
  return role ? { ...role, modules: normalizeFrontendModules(role.modules || []) } : role;
}
