# Deli Web

The customer store and the admin dashboard for Deli, a Baghdad tool shop, built on top of the [Deli API](https://github.com/Taco5k/Deli-API).

> Unofficial portfolio demo. Deli is a real tool brand; this project is not affiliated with or endorsed by it, and all products, prices, customers and orders are made up.

## Live demo

- Store: https://deli.taco5k.site
- Admin: https://deli-admin.taco5k.site
- API docs: https://deli-api.taco5k.site/swagger (basic auth `demo` / `demo`)

| App | Role | Email | Password |
| --- | --- | --- | --- |
| Store | Customer | customer@example.com | demo1234 |
| Admin | Super admin | admin@example.com | 12345678 |
| Admin | Stock manager | stock@example.com | demo1234 |

The logins are also printed on each sign-in page.

## Screenshots

| Store | Admin |
| --- | --- |
| ![Store home](docs/screenshots/store-home.png) | ![Admin overview](docs/screenshots/admin-overview.png) |
| ![Product page](docs/screenshots/store-product.png) | ![Orders](docs/screenshots/admin-orders.png) |
| ![Catalogue](docs/screenshots/store-catalogue.png) | <img src="docs/screenshots/store-mobile-ar.png" alt="Store on mobile, in Arabic" width="260"> |

## Features

**Store** (`store/`, Nuxt)
- Home, catalogue with category, sale and price filters kept in the URL, product page with specs and reviews, trade kits
- Sign in, register, cart, checkout with saved addresses, delivery price by governorate, coupons and cash on delivery
- Order history with a status track
- English and Arabic with a right-to-left layout
- Server-rendered public pages for SEO; cart, checkout and account pages render in the browser only

**Admin** (`admin/`, Vue + Vite)
- Overview with orders per day, orders by status, best sellers and low stock
- Orders: filter by status, search, accept with a driver, reject or cancel
- Products: create and edit, specs, images, stock per warehouse, start and end a sale
- Categories, coupons and customers
- Two roles: a super admin sees everything, a stock manager works on one warehouse

**Seed** (`seed/`)
- One command fills a fresh database: 16 products, 2 kits, 30 customers with Iraqi names, 5 drivers and 244 orders over the last 150 days in IQD

## Architecture

```mermaid
flowchart LR
  C[Customer browser] --> S[Store<br>Nuxt SSR]
  A[Staff browser] --> D[Admin<br>Vue SPA on nginx]
  S -- REST + JWT --> API[Deli API<br>ASP.NET Core 8]
  D -- REST + JWT --> API
  API --> DB[(PostgreSQL)]
  Seed[seed script] -- REST --> API
  Seed -- backdates timestamps --> DB
```

Both front ends talk to the same REST API. The store and the admin are separate apps, because they have different users, different rendering needs and are deployed to different subdomains.

## Tech stack

- Store: Nuxt 4, Vue 3, TypeScript
- Admin: Vue 3, Vite, Vue Router, TypeScript, hand-drawn SVG charts
- Seed: Node 22 running TypeScript directly, `pg`
- Tooling: ESLint, vue-tsc, GitHub Actions, Docker

## Key decisions and trade-offs

- **Nuxt for the store, a plain Vue SPA for the admin.** Product pages need to be indexed, so the store renders on the server. The admin sits behind a login, so it is a static build served by nginx.
- **No UI kit.** The look is a "workshop catalogue": Deli red, square corners, REF codes in a mono font, and flat SVG drawings of each tool instead of stock photos. It keeps the bundle small and avoids the template look.
- **Charts without a chart library.** The admin needs one bar chart and a few bars per status, so they are small SVG components with a hidden data table for screen readers.
- **Filters live in the URL.** A filtered catalogue can be shared and the back button works.
- **The seed goes through the real API.** Orders are placed and moved through statuses with real API calls, so stock, totals and wallets stay consistent. Only the timestamps are moved into the past with SQL, because the API always stamps "now".
- **The API address is a runtime setting in the store and a build setting in the admin.** Nuxt reads `NUXT_PUBLIC_API_BASE` when it starts. Vite bakes `VITE_API_URL` into the bundle, so the admin image is built per environment.

## Quick start

You need Docker, Node 22 and a running Deli API with its database (see the [Deli API](https://github.com/Taco5k/Deli-API) README).

```bash
cp .env.example .env        # point API_URL at the API
docker compose up --build   # store on :3000, admin on :5173
```

Fill the database with demo data (once, on an empty database):

```bash
cd seed && npm ci && npm run seed
```

The seed reads `API_URL` and `DATABASE_URL` and defaults to a local API on port 5152 and a local PostgreSQL.

To work on one app with hot reload, run `npm install` and `npm run dev` inside `store/` or `admin/`.

## Tests

CI runs lint, type checks and a production build for both apps, then builds both Docker images. The business rules and their tests live in the API repo. The front end has no automated UI tests yet.

```bash
npm run lint && npm run typecheck && npm run build
```

## Where this came from

The Deli API was a team project from my time as a junior developer; its README says which parts are mine. This front end is new: it was built with AI assistance in 2026, from my requirements and review, to give the API a working shop and dashboard to show.

## What I would improve next

- End-to-end tests for the order flow with Playwright
- Product photos upload in the admin (the API supports it, the demo shows drawings)
- A driver app for the "on the way" and "delivered" steps, which the API only allows for drivers
- Arabic in the admin dashboard
