# Checkout Error Fix

The checkout error was caused by one of two issues:
1.  **Duplicate `create_order` function**: I removed the incorrect duplicate function that was missing stock deduction logic.
2.  **Missing `size` in Cart Items**: If items were added to the cart *before* size logic was implemented, they have `size=null`. This caused the backend to crash when attempting to update stock for a "null" size.

**Fix Applied:**
- Validated `size` in `deduct_stock`. If size is missing, it now returns a clear **400 Bad Request error: "Size is required for product..."** instead of crashing with a 500 error.
- Updated `CheckoutPage.jsx` to display the specific error message from the backend, so you know exactly why an order fails (e.g., "Out of stock" or "Size required").

**Action Required:**
If you see "Size is required" error:
1.  Go to **Cart**.
2.  Remove old items.
3.  Add fresh items (with size selected).
4.  Checkout again.
