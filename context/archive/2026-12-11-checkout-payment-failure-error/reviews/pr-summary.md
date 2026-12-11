<!-- preview-link -->

**What this delivers:** When a payment fails at checkout (the payment service is slow, down, or declines the card), the customer now sees one clear message that the payment did not go through and no order was placed, instead of the "thank you" page. They get a "Try again" button, their cart stays as it was, and they can retry straight away. Successful payments work as before.

**Your decision is needed on:**
- The shop had no checkout page, so we added a small one (cart id, customer id, payment token, Pay button) to show this behaviour. Tell us if it should be replaced by your real checkout page.
- We set a 10 second wait for the payment service before treating it as failed. Tell us if another limit suits you better.

## QA brief (for the preview check)
- **Applies to browser QA:** yes
- **Preview URL / entry route:** filled by CI; /checkout.html
- **Log in as:** none, public page
- **Test data / state needed:** a cart with at least one item; the payment service stopped or unreachable
- **Steps and expected result:**
  1. Open the checkout page, fill in the cart, customer and payment token, press Pay while the payment service is unreachable -> one message "The payment did not go through and no order was placed." and a "Try again" button appear; no success message
  2. Press "Try again" -> the form is available again at once, with no extra warning
  3. Submit again -> the same error appears again, or the order succeeds once the payment service works
- **Also check (regression):** a successful payment still shows the success message and creates the order; the product list at the shop front page still loads
- **Out of scope / not verified:** separate messages for declined cards, support links, warnings about double charges

**Status:** Ready to merge once you have checked the preview.
