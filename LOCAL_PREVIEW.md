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

- Select **Watch demo** beside **Get started**. The 36-second overview starts
  muted. Try the sound, timeline, full screen and transcript. Close the player
  with the close button or Escape, then reopen it to check that playback resets.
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

## Homepage video and feature photo credits

The linked originals are from Unsplash. See https://unsplash.com/license for the licence.

Opening by Mason Gemelke
https://unsplash.com/photos/a-semi-truck-drives-along-a-scenic-highway-near-mountains-g_FizakXz50

Dispatch by Tom Jackson
https://unsplash.com/photos/a-row-of-semi-trucks-parked-next-to-each-other-QUlrLU1tjV8

Live tracking in the video by Bernd Dittrich
https://unsplash.com/photos/an-aerial-view-of-two-trucks-driving-down-a-highway-lZZ_yiDelrA

Driver app by Ahmet Yüksek
https://unsplash.com/photos/person-driving-truck-on-road-NcpIPQaI0Vk

Maintenance in the video and on the homepage by Donovan Silva
https://unsplash.com/photos/people-repairing-engine-cylinder-head-YWHQpwPRV5k

Payroll and invoicing in the video and on the homepage by SumUp
https://unsplash.com/photos/a-person-typing-on-a-laptop-on-a-desk-IIcjlBm610M

Closing by Vitalii Onyshchuk
https://unsplash.com/photos/trucks-drive-on-a-highway-at-sunset-qms-kprAgJM

Live tracking on the homepage by William Hadley
https://unsplash.com/photos/smartphone-navigation-app-displaying-a-route-on-car-dashboard-P85dQzlsPlc
