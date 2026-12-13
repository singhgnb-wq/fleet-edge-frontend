# Project Structure

This is the active Vite/React structure for the Fleet Edge frontend.

```text
fleet-edge-frontend/
  index.html
  package.json
  legacy/
    app.static.js
  public/
  assets/
  src/
    App.jsx
    main.jsx
    assets/
    components/
      features/
        admin/
        auth/
        compliance-tracking/
        dashboard/
        dispatch/
        driver-app/
        expenses/
        fleet/
        invoicing/
        loads/
        payroll/
        repairs/
        vendors/
    config/
    data/
    hooks/
    layouts/
    pages/
    services/
    store/
    styles/
      index.css
      global.css
    types/
    utils/
```

## Folder Notes

- `src/components/features/` owns domain workflows and module screens.
- `src/components/` contains reusable UI shared across feature modules.
- `src/layouts/` contains app shell and layout components.
- `src/services/` contains mock API clients and future backend integration points.
- `src/styles/` contains global CSS entry points and shared design styles.
- `legacy/` keeps the old static prototype out of the active app root.
