const MASK = "***";
const levels = { trace: 0, debug: 1, info: 2, error: 3 };
const configuredLevel = String(import.meta.env.VITE_LOG_LEVEL || "info").toLowerCase();
const activeLevel = levels[configuredLevel] ?? levels.info;
const sensitiveKeys = [
  "authorization",
  "apiKey",
  "api_key",
  "clientSecret",
  "client_secret",
  "code",
  "codeChallenge",
  "codeVerifier",
  "code_challenge",
  "code_verifier",
  "password",
  "passwordHash",
  "passwordSecret",
  "secret",
  "token"
];

export const logger = {
  trace: (message, details) => log("trace", message, details),
  debug: (message, details) => log("debug", message, details),
  info: (message, details) => log("info", message, details),
  error: (message, details) => log("error", message, details)
};

export function createCorrelationId() {
  if (window.crypto?.randomUUID) return window.crypto.randomUUID();
  const bytes = new Uint8Array(16);
  if (window.crypto?.getRandomValues) {
    window.crypto.getRandomValues(bytes);
  } else {
    bytes.forEach((_, index) => {
      bytes[index] = Math.floor(Math.random() * 256);
    });
  }
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0"));
  return `${hex.slice(0, 4).join("")}-${hex.slice(4, 6).join("")}-${hex.slice(6, 8).join("")}-${hex.slice(8, 10).join("")}-${hex.slice(10, 16).join("")}`;
}

export function maskSensitiveData(value) {
  if (Array.isArray(value)) return value.map((item) => maskSensitiveData(item));
  if (value && typeof value === "object") {
    if (value instanceof Error) {
      return { name: value.name, message: value.message };
    }
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, isSensitiveKey(key) ? MASK : maskSensitiveData(item)])
    );
  }
  if (typeof value === "string") return maskSensitiveString(value);
  return value;
}

function log(level, message, details) {
  if (levels[level] < activeLevel) return;
  const payload = details === undefined ? undefined : maskSensitiveData(details);
  const target = level === "error" ? console.error : level === "trace" ? console.trace : console.log;
  target(`[${level}] ${message}`, ...(payload === undefined ? [] : [payload]));
}

function isSensitiveKey(key) {
  const normalized = String(key || "").replace(/[-_]/g, "").toLowerCase();
  return sensitiveKeys.some((item) => normalized.includes(item.replace(/[-_]/g, "").toLowerCase()));
}

function maskSensitiveString(value) {
  return value
    .replace(/(Bearer\s+)[A-Za-z0-9._~+/-]+=*/gi, `$1${MASK}`)
    .replace(/([?&](?:token|apiKey|api_key|password|secret|clientSecret|client_secret)=)[^&]+/gi, `$1${MASK}`)
    .replace(/(postgres(?:ql)?:\/\/[^:]+:)[^@]+(@)/gi, `$1${MASK}$2`)
    .replace(/(mysql:\/\/[^:]+:)[^@]+(@)/gi, `$1${MASK}$2`);
}
