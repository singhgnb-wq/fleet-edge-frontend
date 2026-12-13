import React from "react";

export function LoadingIndicator({ label = "Loading data", compact = false }) {
  return (
    <div className={`loading-indicator ${compact ? "compact" : ""}`} role="status" aria-live="polite">
      <span className="loading-spinner" aria-hidden="true"></span>
      <span>{label}</span>
    </div>
  );
}
