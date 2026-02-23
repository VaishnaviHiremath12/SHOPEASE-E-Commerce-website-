# Fixed: 'Footware' Typo in Admin Panel

**Issue:**
The sizes for footwear were incorrect (showing XS/S/M) because the Men's subcategory was misspelled as "Footware" (with an 'a'), while the code was checking for "Footwear" (standard spelling).

**Fix:**
1.  Updated `AddProduct.jsx` to list the Men's subcategory as **"Footwear"**.
2.  Updated logic to check for both "footwear" AND "footware" just in case.

Now, selecting Men -> Footwear will correctly show **6UK, 7UK...** sizes.
