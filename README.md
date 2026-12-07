# BooksNow storefront

A front-end-only Next.js storefront for BooksNow. The local catalog contains the 500 products from the supplied scrape, their full product records, and all 936 associated product images. It does not connect to Shopify or process orders.

The shopping bag and wishlist persist product IDs in browser local storage. Account, checkout, payment, order and policy routes are front-end previews only; they do not transmit customer details or process authentication, orders, refunds or payments. Connect a backend and payment provider before enabling transactions.

## Run locally

```sh
npm install
npm run dev
```

Open http://localhost:3000. `npm run build` creates the production build.

`node scripts/prepare-catalog.mjs` regenerates the product index, full product records, product detail files, and local image gallery from the supplied scrape files in the parent workspace ..
