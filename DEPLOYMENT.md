# IONOS Subdomain Deployment

This React app builds to static files in `dist/`.

## Build

Create `.env.production` before building:

```text
VITE_API_BASE_URL=https://fleet-edge-api.happyrock-4cb2ce13.eastus.azurecontainerapps.io
```

```bash
npm install
npm run build
```

Credential login goes to the backend API. The seeded Super User account is:

```text
brinderjit@gmail.com
password123
```

## Upload To IONOS

Upload the contents of `dist/` to the document root assigned to the subdomain in IONOS.

Do not upload the `dist` folder itself unless the subdomain document root is intentionally set to that folder. The subdomain root should contain:

```text
index.html
assets/
```

## Subdomain Setup

In IONOS, create or edit the subdomain, assign it to a webspace directory, then upload the build files into that directory using Webspace Explorer, SFTP, or FTP.

Because the app currently uses client-side state and does not define nested browser routes, no special rewrite rule is required for the current build.
