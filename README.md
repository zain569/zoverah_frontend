# ZEVORAH authentication

Responsive React authentication screens for ZEVORAH, connected to the NestJS auth API.

## Run locally

```sh
npm install
npm run dev
```

All requests use the single `VITE_BACKEND_URL` value in the frontend `.env` file.
Change that value to point the entire frontend at another backend, then restart
the dev server or rebuild the frontend so Vite reloads the environment.

For a deployed frontend, set `VITE_BACKEND_URL` in the deployment's build
environment and configure the NestJS backend's `FRONTEND_URL` to the deployed
frontend origin. The backend must allow credentialed CORS requests from that
origin; the client uses HTTP-only cookie-based authentication and never stores
JWTs in browser storage.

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
# zoverah_frontend
