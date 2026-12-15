# Review the Fleet Edge redesign locally

In GitHub Desktop, choose **Fetch origin**, then select the branch
`design/royal-blue-refresh` under **Current branch**. Choose **Repository → Open
in Terminal**.

With Node.js and npm installed, run the following commands from the repository
folder.

```powershell
npm ci
npm run dev -- --host 127.0.0.1
```

Open the Local address printed by Vite in your browser. Keep the terminal open
until you finish reviewing. Press Ctrl+C to stop the server.

## What to check

- On the homepage, try the four platform tabs, Pricing and FAQ.
- At phone width, open the menu, select a section and check browser Back.
- Visit Sign in and Get started, then return to the homepage.
- For signed-in workflows, use a development API and a test account. Vite's
  development server defaults to `http://localhost:8080` for API calls when
  `VITE_API_BASE_URL` is unset. Check any local overrides before signing in.

This is a React application. Opening the source index.html file directly will
not start Vite. The separate offline HTML design preview works without Vite
and uses sample data.

The production configuration can point to the live API. No deployment or
upload is needed for this review.
