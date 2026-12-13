import React from "react";

export function CardLine({ label, value, className = "" }) {
  return <div className={`card-line ${className}`.trim()}><span>{label}</span><strong>{value}</strong></div>;
}
