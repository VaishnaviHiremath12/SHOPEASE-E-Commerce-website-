# Fixed: Checkout 'Size Required' Error

I updated the checkout process to:
1.  **Prevent Backend Crashes**: `deduct_stock` now validates `size`. If size is missing (from old cart items), it returns a specific **400 error** ("Size is required").
2.  **Display Error to User**: Frontend `CheckoutPage` now shows this error in the toast/alert.

**Action:**
To fix your cart, **remove the T-shirt item** from your cart and add it again (selecting "XS"). This ensures a size is associated with the item, allowing stock deduction to work.
