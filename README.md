# GabuShop

Multi-category online shop (clothing, electronics, car and moto parts, kids, pets, home) built with Next.js.
Live at https://gabushop.vercel.app.

## What it does

- Storefront: catalog with filters, product pages, cart, mock checkout, order history.
- Personalization: the shopper's sizes, vehicles, kids and pets drive "fits you" badges, the
  "picked for you" row, the "only what fits me" filter and the parts finder.
- Georgian, Russian and English UI. Prices are in GEL; clicking a price switches to USD
  (rate from the National Bank of Georgia).
- Shopper accounts (email + password) at `/account`: the profile and orders follow the shopper across devices.
- Admin panel at `/admin`: dashboard, product editor, order management.

## Where data lives

- Catalog, orders and accounts: a private Vercel Blob store (`catalog.json`, `orders/<id>.json`, `users/<id>.json`).
  Passwords are stored as scrypt hashes.
  Without `BLOB_READ_WRITE_TOKEN` (local development) the app uses files under `.data/`.
- `data/products.json` is the seed catalog, used until the admin saves for the first time.
- Guests: profile, cart and order history stay in browser `localStorage`. Signed-in shoppers: the profile
  and orders are saved to the account; the cart stays in the browser.

## Environment variables

| Name | Purpose |
| --- | --- |
| `ADMIN_PASSWORD` | Password for `/admin`. The panel is disabled when it is not set. |
| `BLOB_READ_WRITE_TOKEN` | Set by Vercel when the Blob store is connected to the project. |
| `SESSION_SECRET` | Optional. Signs shopper session cookies; when missing, a key derived from the Blob token is used. In a production build without either, accounts are disabled. |

## Development

```bash
npm install
ADMIN_PASSWORD=choose-one npm run dev
```

`npm run lint` and `npm run build` should pass before pushing. Pushes to `main` deploy to production on Vercel.

## Not built yet

Product parser/import, real payments, password reset and email verification, real product photos,
automatic stock decrease on order.

The original design export is in `docs/design`.
