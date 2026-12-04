# Toyota Parts & Service

A frontend-only Toyota parts catalogue, showroom point of sale, and customer shop for a demo business in Pakistan. Product inventory, POS sales, online demo orders, wishlists, customer profiles, staff settings, and categories share browser state and persist in local storage.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Demo accounts

| Role | Email | Password |
| --- | --- | --- |
| Administrator | `admin@toyotaparts.pk` | `admin123` |
| Cashier | `cashier@toyotaparts.pk` | `cashier123` |
| Customer | `customer@example.com` | `customer123` |

You can also create a customer demo account from the sign-in page. Demo account passwords and app data are stored locally in the browser; this is **not secure authentication**.

## What’s included

- Admin overview, sales charts, product inventory CRUD, product categories, customer order lookup, demo staff access, discount limits, transaction history, and reports.
- Cashier POS with product search, category filters, quantity controls, stock validation, discount and tax inputs, Cash/Card/Bank Transfer demo methods, change calculation, printable receipts, and synchronized inventory.
- Customer shop with vehicle/model-year/variant fitment filtering, product details, wishlist, saved profile, order history, and demo checkout.
- Responsive layouts for admin, POS, and customer screens.
- Toyota-only mock catalogue for Corolla, Yaris, Hilux, Fortuner, Land Cruiser, Prius, and Vitz. Fitment is displayed only when explicitly listed in the product data.

## Checks

Run the app checks with:

```bash
npm run lint
npx tsc --noEmit
npm run build
```

## Demo limitations

This project has no backend, database, production authentication, real authorization, payment processing, barcode scanner, delivery service, or live accounting. Checkout only creates demo orders; all data belongs to the current browser. Product and vehicle illustrations are bundled with the app and work offline. Do not use the mock part numbers or fitment details as a source of real-world purchasing advice.
