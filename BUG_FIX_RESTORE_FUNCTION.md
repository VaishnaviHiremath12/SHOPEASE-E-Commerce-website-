# Fixed: NameError 'deduct_stock'

**Issue:**
The `deduct_stock` function was accidentally deleted during the previous refactor, causing a Python `NameError` during checkout.

**Fix:**
I restored the function definition and implementation in `crud.py`.

Checkout should now proceed without errors.
