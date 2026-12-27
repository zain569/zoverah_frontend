# ZEVORAH authentication

Responsive React authentication screens for ZEVORAH, connected to the NestJS auth API.

## Run locally

```sh
npm install
npm run dev
```

The Vite development server proxies `/api/*` to `http://localhost:3000/*`, so run the
NestJS backend on port `3000`. To use another local backend, set
`VITE_API_PROXY_TARGET` to its origin before starting Vite.

For a deployed frontend, set `VITE_API_URL` to the backend origin when building,
and configure the backend's `FRONTEND_URL` to the deployed frontend origin so
credentialed requests and cookies are allowed. The client uses HTTP-only
cookie-based authentication and never stores JWTs in browser storage.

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
