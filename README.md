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

## Lighthouse

Run Chrome Lighthouse with the Mobile preset against the deployed URL. Targets: Performance ≥ 75, Accessibility ≥ 85, Best Practices ≥ 85, SEO ≥ 80, PWA installable 100%. Export the PDF report for your defense.
