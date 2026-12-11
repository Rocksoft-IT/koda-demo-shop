# koda-demo-shop

A small online shop (catalogue, search, cart, checkout, orders, accounts).
It is a demo repository for [KODA](https://rocksoft.pl/ai-powered-product-development/): issues in its Linear team are delegated to KODA, which opens the pull requests.

## Run

```bash
npm install
npm run dev     # http://localhost:3000
npm test
```

## Layout

- `src/catalog.ts` - products and stock
- `src/search.ts` - product search
- `src/cart.ts` - cart, shipping and discount codes
- `src/checkout.ts` - checkout and the payment provider client
- `src/orders.ts` - order history
- `src/auth.ts` - sign-in and password reset
- `src/server.ts` - the HTTP API and the static shop front in `public/`
- `public/checkout.html` - the checkout page (with `public/checkout-client.js`): shows an error and a Try again button when the payment fails
