<!-- preview-link -->

**What this delivers:** Customers who apply a discount code such as WELCOME10 and then choose a shipping method now keep the discount in their total. The total is always the items, minus the discount, plus shipping, whichever step comes first.

**Good to know:** Orders already placed at the wrong price are not corrected by this change, and neither are refunds. Adding more items after a code is applied does not recalculate the discount; that is separate behaviour and would need its own request.

## QA brief (for the preview check)
- **Applies to browser QA:** yes
- **Preview URL / entry route:** filled by CI; shop home page and cart
- **Log in as:** none, public page
- **Test data / state needed:** none
- **Steps and expected result:**
  1. Add a Linen Shirt to the cart -> the cart shows the shirt at 49.00
  2. Apply the code WELCOME10 -> the cart shows a discount of 4.90 and a total of 44.10
  3. Choose standard shipping -> the discount stays listed and the total is 53.10 (44.10 plus 9.00 shipping)
  4. Start a new cart, choose standard shipping first, then apply WELCOME10 -> the total is again 53.10
- **Also check (regression):** choosing express shipping with the code applied gives a total of 63.10; a cart without a code still shows items plus shipping
- **Out of scope / not verified:** adding more items after the code is applied

**Status:** Ready to merge once you have checked the preview.
