import React from "react";

function badgeType(status) {
  if (["Compliant", "Delivered", "Passed", "Completed"].includes(status)) return "good";
  if (["Low Hours", "Scheduled", "In Repair"].includes(status)) return "warn";
  if (["DVIR Hold", "Open Defect"].includes(status)) return "bad";
  return "neutral";
}

export function Badge({ status }) {
  return <span className={`badge ${badgeType(status)}`}>{status}</span>;
}
