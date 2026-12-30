# ZEVORAH storefront

The React app provides a guest-checkout storefront and a separate admin
dashboard. Customer login, registration, and account pages are intentionally not
included. Admin access remains available at `/admin`.

## Run locally

```sh
npm install
npm run dev
```

During local development Vite proxies `/api` to `http://localhost:3000`. Set
`VITE_BACKEND_URL` in `.env` to override the backend origin. For a separate
frontend and backend deployment, set `VITE_BACKEND_URL` to the public backend
origin in the frontend build environment. For a same-origin deployment, the
storefront uses relative `/api` requests.

`VITE_BACKEND_URL` is included in client-side JavaScript. It must contain only
the public backend URL, never credentials or other secrets. Configure the
backend's `FRONTEND_URL` to allow the deployed storefront origin. Do not commit
`.env`.

## Storefront routes

- `/`: home and featured collections
- `/shop`, `/collections`, `/product/:slug`: product discovery
- `/cart`, `/checkout`, `/payment/result`: guest checkout with COD or Safepay
- `/track`: secure order tracking with the order number and tracking token
- `/wishlist`, `/about`, `/contact`, `/unsubscribe`, `/policies/:policy`
- `/admin`: protected admin dashboard

The backend must have its database migrations applied and a shipping policy
configured before checkout can be used. Safepay additionally requires backend
credentials, public callback URLs, and the registered webhook. See the backend
README for setup and sandbox testing instructions.
