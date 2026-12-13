# Norey admin

Yeron's admin for the Norey Wedding Podcast website: bookings, the calendar, packages, photos and the site's text. It is only pages. Everything is read and saved through the [Norey API](https://github.com/noreyofficail/backend), which checks the sign-in on every request.

Stack: Vite, React 19, React Router. In production `server.mjs` (no dependencies) serves the built files with security headers.

## Local development

```bash
cp .env.example .env     # the API and website addresses
npm ci
npm run dev              # http://localhost:3400
```

The API must be running with `ADMIN_URL=http://localhost:3400`. Create an account there with `npm run admin:create -- you@example.com`. Use `localhost`, not `127.0.0.1`, for both the API and the admin: the sign-in cookie is only sent between pages of the same site.

Checks: `npm run check` (typecheck and lint), `npm run build`.

## Deploying

See the admin section of the API's [deploy guide](https://github.com/noreyofficail/backend/blob/main/deploy/aletcloud-apps.md). The API and website addresses are compiled in at build time. A production build without `VITE_API_URL` / `VITE_WEB_URL` uses the live addresses in `vite.config.ts`.
