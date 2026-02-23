# Safe Product Deletion

**Improvement**:
- **Backend (`main.py`)**: Before deleting a product, the backend now checks if any **Orders** reference it.
  - If Orders exist: Deletion is blocked with a 400 error: "Cannot delete product. It has existing orders."
  - If no Orders: It safely cleans up references in **Cart**, **Wishlist**, and **Reviews** before deleting the product.
- **Frontend (`AdminDashboard.jsx`)**: Enhanced error handling to display the specific backend error message (e.g. "Cannot delete...") instead of a generic "Failed to delete" or "Failed to fetch".

This prevents backend crashes and gives clear feedback if you try to delete a product that has been sold.
