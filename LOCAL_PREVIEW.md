# Local preview

Do **not** double-click `index.html` to preview this app. It is a
React/Vite app, and browsers block its JavaScript modules when the page
is opened directly as a `file://` page. You will see a CORS error for
`src/main.jsx` and a blank page.

Run the dev server instead:

```powershell
cd C:\Users\HP\Documents\GitHub\fleet-edge-frontend
npm install
npm run dev
```

Keep that terminal open, then open the local address Vite prints
(usually http://localhost:5173) in your browser.

To review the premium dark landing page branch in GitHub Desktop,
click **Fetch origin**, then select the `premium-dark-home` branch
before running the commands above. Switch back to `main` afterwards.

Press `Ctrl + C` in the terminal to stop the dev server.
