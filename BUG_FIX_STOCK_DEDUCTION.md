# Critical Bug Fix: Stock Deduction

There were duplicate `create_order` functions in `crud.py`. The active function was missing the `deduct_stock` call, causing orders to complete without updating inventory.

**Fix Applied:**
- Removed duplicate `create_order` function.
- Added `deduct_stock(db, item.product_id, item.size, item.quantity)` to the correct `create_order` function.

Stock should now deduct correctly upon purchase.
