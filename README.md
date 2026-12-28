# ZEVORAH authentication

Responsive React authentication screens for ZEVORAH, connected to the NestJS auth API.

## Run locally

```sh
npm install
npm run dev
```

Copy `.env.example` to `.env` and set `VITE_BACKEND_URL` to the backend origin.
All requests use this single value. Change it to point the entire frontend at
another backend, then restart the dev server or rebuild the frontend.

Do not commit `.env`; it is ignored by Git. For Netlify, set `VITE_BACKEND_URL`
in the site's build environment as a **plain, non-secret value**. A Vite
`VITE_` variable is included in client-side JavaScript, so it must never contain
credentials or other secrets. Configure the NestJS backend's `FRONTEND_URL` to
the deployed frontend origin and allow credentialed CORS requests from it. The
client uses HTTP-only cookie-based authentication and never stores JWTs in
browser storage.

## Authentication routes

- `/login`
- `/register`
- `/forgot-password`
- `/verify-otp`
- `/reset-password`
- `/verify-email?token=...` (backend email link)
- `/verify-email/:token` (path-token fallback)

The verification screen accepts a token from the query string, path, or URL
fragment. If a link arrives without a token, it offers to resend the verification
email. Routes and in-app links use React Router DOM.

Authentication screens live in `src/components/pages`, shared UI in
`src/components`, corresponding styles in `src/styles`, and requests in
`src/api/authApi.js`. Password-reset authorization is passed through React Router
location state instead of URL query parameters or local storage.

Netlify serves direct visits to React Router paths through `public/_redirects`,
so routes such as `/verify-email?token=...` load the app instead of returning a
hosting-level 404.
# zoverah_frontend
