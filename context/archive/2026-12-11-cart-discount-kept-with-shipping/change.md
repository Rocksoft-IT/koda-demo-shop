---
change_id: cart-discount-kept-with-shipping
title: Cart total keeps the discount once shipping is selected
status: archived
created: 2026-12-11
updated: 2026-12-11
archived_at: 2026-12-11T14:48:19Z
---

## Notes

https://github.com/Rocksoft-IT/koda-demo-shop/issues/1

Customers who apply WELCOME10 and then pick a shipping method are charged the full price.

Steps:

1. Add a Linen Shirt to the cart
2. Apply WELCOME10
3. Choose standard shipping

Expected: subtotal - 10% + shipping. Actual: the discount disappears from the total, but the cart still shows the code as applied.

Three support tickets this week, one refund already issued.

---
Opened by Koda from [RS-148](https://linear.app/rocksoft-cockpit/issue/RS-148/cart-total-drops-the-discount-once-shipping-is-selected) in Linear, at the request of Oskar Czyz.

<!-- linear-agent-session:d91d8b89-d795-4de9-b92c-bcc8076284bd -->
<!-- rs-feature:meta
requested-by: oskar.czyz@rocksoft.pl
-->
