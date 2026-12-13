import React, { useState } from "react";
import { API_BASE_URL, consumeAuthNotice, signInWithCredentials, signInWithProvider, signUpWithCredentials } from "../../../services/authService.js";
import { FIELD_LIMITS, firstValidationError, validateEmail, validateMaxLength } from "../../../utils/validation.js";

const initialForm = {
  name: "",
  email: "",
  password: ""
};

export function AuthView({ onAuthenticated }) {
  const [mode, setMode] = useState("signin");
  const [form, setForm] = useState(initialForm);
  const [status, setStatus] = useState(() => consumeAuthNotice());
  const [busy, setBusy] = useState(false);

  const isSignUp = mode === "signup";
  const isPendingStatus = status.startsWith("Account created");

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleCredentials(event) {
    event.preventDefault();
    setStatus("");
    const validationError = firstValidationError([
      isSignUp ? validateMaxLength(form.name, FIELD_LIMITS.name, "Full name") : "",
      validateEmail(form.email, "Work email"),
      validateMaxLength(form.password, FIELD_LIMITS.password, "Password")
    ]);
    if (validationError) {
      setStatus(validationError);
      return;
    }
    setBusy(true);
    try {
      const session = isSignUp
        ? await signUpWithCredentials(form)
        : await signInWithCredentials(form);
      if (!session && !isSignUp) {
        setStatus("Redirecting...");
        return;
      }
      if (!session?.token) {
        setStatus(session?.message || "Account created. A company admin must approve access before sign in.");
        setMode("signin");
        return;
      }
      onAuthenticated(session);
    } catch (error) {
      setStatus(error.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleProvider(provider) {
    setStatus("");
    setBusy(true);
    try {
      const session = await signInWithProvider(provider);
      if (session) onAuthenticated(session);
    } catch (error) {
      setStatus(error.message);
      setBusy(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-panel" aria-labelledby="auth-title">
        <div className="auth-brand">
          <div className="brand-mark">FE</div>
          <div>
            <strong>Fleet Edge</strong>
            <span>Secure operations access</span>
          </div>
        </div>

        <div>
          <p className="eyebrow">Identity access</p>
          <h1 id="auth-title">{isSignUp ? "Create your Fleet Edge account" : "Sign in to Fleet Edge"}</h1>
          <p className="route">
            OAuth 2.0 providers route through the REST auth service. Credential signup is ready for the same backend path.
          </p>
        </div>

        <div className="provider-grid" aria-label="OAuth providers">
          <button className="provider-button" type="button" disabled={busy} onClick={() => handleProvider("google")}>
            <span className="provider-icon google-icon">G</span>
            Continue with Google
          </button>
          <button className="provider-button" type="button" disabled={busy} onClick={() => handleProvider("apple")}>
            <span className="provider-icon apple-icon">A</span>
            Continue with Apple
          </button>
        </div>

        <div className="auth-divider"><span>or</span></div>

        <form className="auth-form" onSubmit={handleCredentials}>
          {isSignUp && (
            <label>
              Full name
              <input
                name="name"
                autoComplete="name"
                maxLength={FIELD_LIMITS.name}
                value={form.name}
                onChange={(event) => updateField("name", event.target.value)}
                required
              />
            </label>
          )}
          <label>
            Work email
            <input
              name="email"
              type="text"
              inputMode="email"
              pattern="[^@\s]+@[^@\s]+\.[^@\s]+"
              title="Enter a valid email address."
              autoComplete="email"
              maxLength={FIELD_LIMITS.email}
              value={form.email}
              onChange={(event) => updateField("email", event.target.value)}
              required
            />
          </label>
          <label>
            Password
            <input
              name="password"
              type="password"
              autoComplete={isSignUp ? "new-password" : "current-password"}
              minLength={8}
              maxLength={FIELD_LIMITS.password}
              value={form.password}
              onChange={(event) => updateField("password", event.target.value)}
              required
            />
          </label>
          <button className="primary-button full-button" type="submit" disabled={busy}>
            {busy ? "Checking..." : isSignUp ? "Create account" : "Sign in"}
          </button>
        </form>

        {status && <p className={`auth-status ${isPendingStatus ? "neutral" : "bad"}`}>{status}</p>}

        <div className="auth-footer">
          <span>{isSignUp ? "Already have an account?" : "Need a Fleet Edge account?"}</span>
          <button className="ghost-button" type="button" onClick={() => setMode(isSignUp ? "signin" : "signup")}>
            {isSignUp ? "Sign in" : "Sign up"}
          </button>
        </div>

        <p className="auth-api-note">
          {`Auth API: ${API_BASE_URL}`}
        </p>
      </section>
    </main>
  );
}
