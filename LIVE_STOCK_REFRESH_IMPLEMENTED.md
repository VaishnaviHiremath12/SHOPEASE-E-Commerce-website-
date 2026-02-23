# Live Stock Refresh

User reported outdated stock display after checkout (e.g., showing 2 left after buying 2).

**Change Implemented:**
- **CheckoutPage.jsx**: Now accepts `refreshProducts` prop and calls it immediately after a successful order.
- **App.jsx**: Passed `fetchProducts` to `CheckoutPage`.

**Result:**
When you buy items and return to the product page, the stock count will now be **0** (or correctly reduced), and the "Add to Cart" button will be disabled/Out of Stock.
