# Daily Grocery — Mobile-First E-Commerce PWA

React (Vite) client for the ITE101 final project. **No backend code, database drivers, payment secret keys, or AI keys live in this repository.** Everything goes through the documented `/api/v1` REST API using `src/api/client.js`.

## Run locally

```bash
npm install
cp .env.example .env      # set VITE_API_BASE_URL to your Express /api/v1 base
npm run dev
npm run build             # production build in dist/
npm run generate-icons    # regenerate PWA icons if needed
```

Deploy the `dist/` folder to Vercel or Netlify with an SPA rewrite rule (`/*` → `/index.html`).

## Supabase database

Paste [`../backend/supabase/schema.sql`](../backend/supabase/schema.sql) into **Supabase Dashboard → SQL Editor → New query → Run**. It creates:

- `profiles`, `addresses`, `categories`, `products`, `product_images`, `product_reviews`
- `carts`, `cart_items`, `coupons`, `payment_methods`
- `orders`, `order_items`, `payments`, `order_events`, `ai_queries`
- enums, indexes, triggers, RLS policies, helper functions (`match_products`, `validate_coupon`, `get_cart_summary`) and seed data (grocery products, categories, coupons, **Maya & PayMongo** payment methods).

The **service_role key belongs only in your Express backend**, never in this frontend. The frontend `.env` only has `VITE_API_BASE_URL`.

## Routes

`/`, `/products`, `/products/:id`, `/ai-assistant`, `/cart`, `/checkout`, `/payment/success`, `/payment/cancelled`, `/orders`, `/orders/:id`, `/login`, `/register`, `/admin/*`, `*` (404).

Order pages intentionally contain **no tracking timeline and no location map** — they show a simple order receipt with items, totals and payment method only.

## Admin panel

`/admin` is available only to `admin`/`staff` accounts. The **Live orders** tab refreshes
every 10 seconds and shows the customer, payment status, order total, and every item
purchased (quantity + line total). Promote an account from the backend with
`npm run make:admin -- your-email@example.com` — see [`../backend/MAYA_SETUP.md`](../backend/MAYA_SETUP.md).

## Payments

This client only redirects to the `checkoutUrl` returned by the backend. Maya and
PayMongo keys stay in the backend/Render environment. A successful return page only
**reads** the authoritative status; `POST /orders/:id/verify` asks the backend to
re-check the provider. See [`../backend/MAYA_SETUP.md`](../backend/MAYA_SETUP.md) for the
Maya merchant onboarding, webhook registration and sandbox/production steps.

## Backend endpoints the client expects

| Area | Endpoints |
| --- | --- |
| Auth | `POST /auth/register`, `POST /auth/login`, `GET /auth/me` |
| Catalog | `GET /categories`, `GET /products`, `GET /products/:id`, `GET /products/:id/reviews`, `GET /products/:id/related` |
| Cart | `GET /cart`, `POST /cart/items`, `PATCH /cart/items/:productId`, `DELETE /cart/items/:productId`, `DELETE /cart` |
| Coupons | `POST /coupons/validate` |
| Checkout | `POST /checkout` (returns `{ checkoutUrl, orderId }`), `GET /payments/methods` |
| Orders | `GET /orders`, `GET /orders/:id`, `POST /orders/:id/verify` |
| AI | `POST /ai/recommendations` (returns `{ answer, products[] }`; 503 → fallback) |
| Admin | `GET /admin/products`, `POST/PATCH /admin/products`, `GET /admin/orders`, `PATCH /admin/orders/:id/status` |

All responses use `{ success: true, data, meta }` / `{ success: false, error: { code, message, details }, requestId }`. `POST /checkout` sends a unique `Idempotency-Key` header.

## Design & viewports

Green/white mobile theme based on the reference design. Tested target viewports: 360×800, 390×844, 412×915 and 800×600 (centered 480px app shell). Tap targets are at least 44×44 px.

## Lighthouse proof (December 01, 2026)

Audited live at `https://dailygrocery.vercel.app` with the Chrome Mobile preset (360 × 800):

| Category | Score | Minimum |
| --- | --- | --- |
| Performance | **97** | ≥ 75 |
| Accessibility | **100** | ≥ 85 |
| Best Practices | **100** | ≥ 85 |
| SEO | **100** | ≥ 80 |
| PWA installability | **100% pass** | installable |

Core Web Vitals: FCP 1.8 s · LCP 1.8 s · TBT 100 ms · CLS 0.042 · Speed Index 3.3 s.

PWA installability was verified from the live manifest and service worker: HTTPS, valid `manifest.webmanifest`, 192/512 and maskable PNG icons, `display: standalone`, and an active service worker controlling `start_url`. Modern Lighthouse releases no longer include a separate PWA category.

Evidence: [`reports/Lighthouse-Mobile-Report.pdf`](reports/Lighthouse-Mobile-Report.pdf), [`reports/lighthouse-mobile.html`](reports/lighthouse-mobile.html), and [`reports/lighthouse-mobile.json`](reports/lighthouse-mobile.json).

`vercel.json` adds the SPA rewrite so deep links such as `/products/:id` and `/payment/success` return the app shell instead of a hosting 404.
