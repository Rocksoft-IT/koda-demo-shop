---
change_id: block-sold-out-cart-additions
title: Block sold-out and over-stock quantities from being added to the cart
status: archived
created: 2026-12-11
updated: 2026-12-11
archived_at: 2026-12-11T15:13:32Z
---

## Notes

https://github.com/Rocksoft-IT/koda-demo-shop/issues/3

## Summary
Adding a product to a cart through `POST /api/carts/:id/lines` currently succeeds even when the product is sold out or the requested quantity is above stock (for example the Café Crème Mug, which shows "Sold out" on its product page). This has led to orders for stock that does not exist, and two orders this week had to be cancelled by hand. Adding to the cart must be rejected when stock is 0, and the quantity of a product in a cart must never exceed the stock available.

## Scope
### In scope
- Rejecting an add-to-cart request when the product's stock is 0.
- Rejecting an add-to-cart request when the requested quantity is above the available stock.
- Taking into account units of the same product already in the cart: the total in the cart after the request must not exceed stock.
- A clear error message that says how many units are left (or how many more can be added), with nothing added to the cart.

### Out of scope
- Checkout behaviour, including any checkout or payment error handling. Checkout stays exactly as it is.
- Automatically reducing the requested quantity to what is left. Requests are rejected, not adjusted.
- Changes to how "Sold out" is shown on the product page.

## Acceptance criteria
- Given a product with 3 in stock and an empty cart, When a shopper adds 2, Then the line is added with quantity 2.
- Given a product with 0 in stock, When a shopper tries to add it, Then the request is rejected, the message says none are left, and the cart is unchanged.
- Given a product with 3 in stock, When a shopper requests 5, Then rejected, message says 3 are left, nothing added.
- Given a product with 3 in stock and a cart already holding 2, When the shopper adds 2 more, Then rejected because total (4) would exceed stock, message says only 1 more can be added, cart still holds 2.
- Given a product with 3 in stock and a cart already holding 2, When the shopper adds 1 more, Then line updated to total 3.
- Given any rejected case, When the shopper goes to checkout, Then checkout behaves exactly as before.

## Open questions
- Exact wording of error messages not specified: use clear wording that includes the number of units left.
- Carts that already contain sold-out/over-stock lines from before this change: left as they are, checkout unchanged.
- Concurrent adds of the last units: behaviour not defined.
