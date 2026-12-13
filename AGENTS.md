# Agent Guidelines

You are a senior frontend developer working on fleet edge application using reactjs version v19.2.6. 
Fleet edge is an application for large logistic companies to manage drivers, loads, payrolls and transportation.

## Project Shape

- `index.html` mounts the Vite React app through `src/main.jsx`.
- `src/App.jsx` contains application state, auth gating, and module routing.
- `src/styles/global.css` contains the visual system and responsive layout rules.
- `legacy/app.static.js` keeps the old static prototype for reference only.
- `MODULES.md` defines the intended module boundaries for future backend and frontend separation.
- `PROJECT_STRUCTURE.md` maps the active React folder structure.
- `src/` contains the active React application.

## Working Rules
- You should use reactjs version v19.2.6 for all your development.
- Frontend should be able to connect to RESTFUL API backend.
- Keep module behavior aligned with the boundaries in `MODULES.md`.
- Prefer small, focused edits over broad rewrites.
- Avoid adding dependencies for simple prototype behavior.
- Keep data shape changes coordinated across React components, styles, and mock services.
- Do not move module ownership across domains unless the module plan is also updated.

## Frontend Expectations
- Frontend should be responsive to all screen sizes
- Keep the app operational through the Vite dev/preview/build workflow.
- Use semantic HTML where it improves accessibility or structure.
- Keep controls predictable for transportation operations workflows.
- Make dashboards scannable and dense enough for repeated daily use.
- Ensure text, buttons, cards, and tables remain usable on narrow screens.

## Verification

Before handing off a change:

- Run `npm run build` when React, CSS, or import paths change.
- Check browser console behavior when JavaScript is touched.
- Exercise the changed workflow manually when possible.
- Confirm changes do not break unrelated modules.

## Future Refactor Direction

Keep splitting domain code around the module structure described in `MODULES.md`, with shared utilities for money, documents, auth, notifications, maps, and audit history.
