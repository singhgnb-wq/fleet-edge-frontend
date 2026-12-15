import React from "react";

const paths = {
  arrow: "M4 12h16m-7-7 7 7-7 7",
  back: "M20 12H4m7 7-7-7 7-7",
  down: "M12 4v16m7-7-7 7-7-7",
  check: "m5 12 4 4L19 6",
  close: "M6 6l12 12M6 18 18 6",
  menu: "M3 6h18M3 12h18M3 18h18",
  plus: "M5 12h14M12 5v14",
  sync: "M3 10a9 9 0 0 1 15-4l3 3M21 4v5h-5M21 14a9 9 0 0 1-15 4l-3-3M3 20v-5h5",
  columns: "M3 4h18v16H3zM9 4v16M15 4v16",
  dashboard: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
  trucks: "M3 17H2V5h13v12H8m7-9h4l3 5v4h-1m-6 0h1M8 18a2.2 2.2 0 1 1-4.4 0 2.2 2.2 0 1 1 4.4 0Zm12.6 0a2.2 2.2 0 1 1-4.4 0 2.2 2.2 0 1 1 4.4 0Z",
  dispatch: "M8 6a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM22 18a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM8 6h9a3 3 0 0 1 0 6H7a3 3 0 0 0 0 6h9",
  tracking: "M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z",
  driver: "M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2ZM11 18h2",
  payroll: "M4 5v15h15V9m0-4V2L5 5a2 2 0 0 0 0 4h16v11h-3M21 13h-6v4h6",
  maintenance: "M14 3a6 6 0 0 0-5 8l-6 6a2.8 2.8 0 0 0 4 4l6-6a6 6 0 0 0 8-7l-4 4-4-1-1-4 4-4-2 0Z",
  people: "M15 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM3 20c0-7 16-7 16 0M18 5a4 4 0 0 1 0 7m2 3q2 1 2 5",
  compliance: "M12 2 3 6v5q0 7 9 11 9-4 9-11V6ZM8 12l3 3 5-6",
  more: "M4 12h.1M12 12h.1M20 12h.1",
  eye: "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Zm13 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z",
  hidden: "M3 3l18 18M9 5.5Q16 3 22 12l-2 3M6 7l-4 5q7 10 15 6M10 10a3 3 0 0 0 4 4",
  settings: "M3 6h6m4 0h8M3 18h10m4 0h4M9 4h4v4H9ZM13 16h4v4h-4zM3 12h2m4 0h12M5 10h4v4H5Z",
  logout: "M10 3H4v18h6M9 12h12m-5-5 5 5-5 5"
};

export function Icon({ name, size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth={name === "more" ? 3.5 : 1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name] || paths.settings} />
    </svg>
  );
}
