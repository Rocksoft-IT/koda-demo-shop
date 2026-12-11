---
change_id: checkout-payment-failure-error
title: Show an error and keep the cart when checkout payment fails
status: archived
created: 2026-12-11
updated: 2026-12-11
archived_at: 2026-12-11T15:16:52Z
---

## Notes

https://github.com/Rocksoft-IT/koda-demo-shop/issues/4

## Summary
When a payment fails at checkout (provider timeout, provider down, or declined card), checkout currently answers `200 {ok: true}` and the customer sees the success page, even though no order was created and nothing was charged. A failed payment must instead return an error, the checkout page must show it, and the cart must stay as it was so the customer can retry.

## Scope
**In scope**
- Every failed payment (timeout, provider down, declined card) returns an error response, not a success.
- The storefront does not show the success page after a failed payment.
- The checkout page shows one error for all failures: the payment did not go through and no order was placed.
- The error comes with a button to try again.
- The cart is left unchanged after a failure.
- After a timeout the customer can retry right away, with no extra warning and no block.

**Out of scope**
- A separate message for declined cards.
- A separate "service temporarily unavailable" message.
- A support contact link or an attempt reference.
- A warning on timeouts to check the bank or email before retrying.
- Blocking a retry until the earlier attempt is confirmed.
- Any change to the successful checkout flow.

## Acceptance criteria
- **Given** the payment provider times out or is down, **When** the customer submits checkout, **Then** checkout returns an error (not `200 {ok: true}`), no order is created, and the checkout page shows that the payment did not go through and no order was placed, with a try-again button.
- **Given** the customer's card is declined, **When** they submit checkout, **Then** they see the same error and try-again button, and no order is created.
- **Given** a payment has failed, **When** the error is shown, **Then** the cart contains the same items and quantities as before the attempt.
- **Given** a payment has failed, **When** the customer presses the try-again button, **Then** they can submit checkout again immediately.
- **Given** a payment has failed, **When** the customer is on the checkout page, **Then** the success page is never shown.
- **Given** the payment succeeds, **When** the customer submits checkout, **Then** the order is created and the success page is shown as it is today.

## Open questions
- If the provider charged the card but did not answer in time, an immediate retry with no warning could charge the customer twice. The author chose to accept this for now. Consequence: double charges after timeouts are possible and will need manual handling until this is revisited.
- The exact wording of the error message was not specified. Consequence: the builder will use the meaning agreed above (payment did not go through, no order placed) and may need a copy review.
- Whether a timeout that actually produced a charge should be detected or reconciled was not discussed. Consequence: such orders stay missing, and customers may still contact support.

---
Opened by Koda from [RS-150](https://linear.app/rocksoft-cockpit/issue/RS-150/checkout-shows-success-when-the-payment-provider-times-out) in Linear, at the request of Oskar Czyz.

<!-- linear-agent-session:97d97c49-3827-49d1-a8df-5cefd9fbb0ed -->
<!-- rs-feature:meta
requested-by: oskar.czyz@rocksoft.pl
-->
