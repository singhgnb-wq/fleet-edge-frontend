import React, { useState } from "react";
import { consumeAuthNotice, signInWithCredentials, signInWithProvider, signUpWithCredentials } from "../../../services/authService.js";
import { Icon } from "../../Icon.jsx";
import { FIELD_LIMITS, firstValidationError, validateEmail, validateMaxLength } from "../../../utils/validation.js";

const initialForm = {
  name: "",
  email: "",
  password: ""
};

export function AuthView({ onAuthenticated, isSignUp }) {
  const [visible, setVisible] = useState(false);
  const [form, setForm] = useState(initialForm);
  const [status, setStatus] = useState(() => consumeAuthNotice());
  const [busy, setBusy] = useState(false);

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
        setVisible(false);
        updateField("password", "");
        window.location.hash = "sign-in";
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
    <section className="auth-page" aria-labelledby="auth-title">
      <div className="auth-panel">
        <div>
          <h1 id="auth-title">{isSignUp ? "Create an account" : "Welcome back"}</h1>
          <p className="auth-intro">{isSignUp ? "Your company admin will review your request." : "Sign in to your Fleet Edge account."}</p>
        </div>

        <form className="auth-form" onSubmit={handleCredentials}>
          {isSignUp && (
            <label>
              Full name
              <input
                name="name"
                placeholder="Your full name"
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
              type="email"
              placeholder="you@company.com"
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
          <div className="password-field">
            <label htmlFor="account-password">Password</label>
            <input
              id="account-password"
              name="password"
              type={visible ? "text" : "password"}
              placeholder={isSignUp ? "At least 8 characters" : "Enter your password"}
              autoComplete={isSignUp ? "new-password" : "current-password"}
              minLength={8}
              maxLength={FIELD_LIMITS.password}
              value={form.password}
              onChange={(event) => updateField("password", event.target.value)}
              required
            />
            <button type="button" aria-label={visible ? "Hide password" : "Show password"}
              onClick={() => setVisible(!visible)}>
              <Icon name={visible ? "hidden" : "eye"} />
            </button>
          </div>
          <button className="site-button" type="submit" disabled={busy}>
            {busy ? "Checking..." : isSignUp ? "Create account" : "Sign in"}
          </button>
        </form>

        {status && <p role="status" className={`auth-status ${isPendingStatus ? "neutral" : "bad"}`}>{status}</p>}

        <div className="auth-divider"><span>or continue with</span></div>
        <div className="provider-grid" aria-label="OAuth providers">
          <button className="provider-button" type="button" disabled={busy} onClick={() => handleProvider("google")}>
            <span className="provider-icon google-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="20" height="20" focusable="false">
                <path fill="#4285F4" d="M23.5 12.3c0-.9-.1-1.5-.3-2.2H12v4.3h6.5c-.1 1.1-.8 2.7-2.4 3.8l3.7 2.9c2.3-2.1 3.7-5.1 3.7-8.8z"/>
                <path fill="#34A853" d="M12 24c3.2 0 5.9-1.1 7.9-2.9l-3.7-2.9c-1 .7-2.4 1.2-4.2 1.2-3.2 0-5.9-2.1-6.8-5l-3.9 3C3.3 21.3 7.3 24 12 24z"/>
                <path fill="#FBBC05" d="M5.2 14.4c-.2-.7-.4-1.5-.4-2.4s.1-1.7.4-2.4l-3.9-3C.5 8.2 0 10 0 12s.5 3.8 1.3 5.4l3.9-3z"/>
                <path fill="#EA4335" d="M12 4.7c1.8 0 3 .8 3.7 1.4l3.3-3.2C17.9 1.1 15.2 0 12 0 7.3 0 3.3 2.7 1.3 6.6l3.9 3c.9-2.8 3.6-4.9 6.8-4.9z"/>
              </svg>
            </span>
            Google
          </button>
          <button className="provider-button" type="button" disabled={busy} onClick={() => handleProvider("apple")}>
            <span className="provider-icon apple-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="19" height="19" fill="#111827" focusable="false">
                <path d="M17.05 12.54c-.03-2.89 2.36-4.27 2.47-4.34-1.35-1.97-3.44-2.24-4.18-2.27-1.78-.18-3.47 1.05-4.37 1.05-.9 0-2.29-1.02-3.77-1-1.94.03-3.72 1.13-4.72 2.86-2.01 3.49-.51 8.66 1.45 11.5.96 1.39 2.1 2.95 3.6 2.89 1.45-.06 2-.93 3.74-.93s2.24.93 3.76.9c1.55-.02 2.54-1.41 3.49-2.8 1.1-1.61 1.55-3.17 1.58-3.25-.04-.02-3.03-1.16-3.05-4.61ZM14.16 4.06c.8-.97 1.34-2.31 1.19-3.65-1.15.05-2.55.77-3.38 1.74-.74.86-1.39 2.23-1.22 3.55 1.29.1 2.6-.65 3.41-1.64Z"/>
              </svg>
            </span>
            Apple
          </button>
        </div>

        <div className="auth-footer">
          <span>{isSignUp ? "Already have an account?" : "New to Fleet Edge?"}</span>
          <a href={isSignUp ? "#sign-in" : "#sign-up"} onClick={() => {
            setStatus("");
            setVisible(false);
            updateField("password", "");
          }}>
            {isSignUp ? "Sign in" : "Sign up"}
          </a>
        </div>
      </div>
    </section>
  );
}
