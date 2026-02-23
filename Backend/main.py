from fastapi import FastAPI, Depends, HTTPException, Request
from fastapi.responses import Response
from sqlalchemy.orm import Session
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from typing import List

import auth
import models
import schemas
import crud
from database import SessionLocal, engine
import os
import shutil
import shutil
from fastapi import File, UploadFile
import json

app = FastAPI()

# =========================
# STATIC FILES
# =========================
app.mount("/images", StaticFiles(directory="images"), name="images")

# Ensure images directory exists
if not os.path.exists("images"):
    os.makedirs("images")

# =========================
# IMAGE UPLOAD
# =========================
@app.post("/upload-image", dependencies=[Depends(auth.admin_required)])
async def upload_image(file: UploadFile = File(...)):
    file_location = f"images/{file.filename}"
    with open(file_location, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    return {"url": f"/images/{file.filename}"}

# =========================
# CORS (FIXED)
# =========================
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins for dev
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)



# =========================
# DATABASE
# =========================
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# =========================
# BASIC
# =========================
@app.get("/")
def home():
    return {"message": "E-commerce backend is running"}

# =========================
# AUTH
# =========================
@app.post("/send-otp")
def send_otp(data: schemas.OTPRequest, db: Session = Depends(get_db)):
    otp = auth.generate_otp()
    crud.save_otp(db, data.email, otp)
    auth.send_otp_email(data.email, otp)
    return {"message": "OTP sent successfully"}

@app.post("/reset-password")
def reset_password(data: schemas.ResetPasswordRequest, db: Session = Depends(get_db)):
    if data.new_password != data.confirm_password:
        raise HTTPException(status_code=400, detail="Passwords do not match")

    if not crud.verify_otp(db, data.email, data.otp):
        raise HTTPException(status_code=400, detail="Invalid OTP")

    user = crud.get_user_by_email(db, data.email)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    user.password = auth.hash_password(data.new_password)
    db.commit()

    return {"message": "Password reset successfully"}

@app.post("/register", response_model=schemas.UserResponse)
def register(user: schemas.RegisterUser, db: Session = Depends(get_db)):
    if user.password != user.confirm_password:
        raise HTTPException(status_code=400, detail="Passwords do not match")

    if crud.get_user_by_email(db, user.email):
        raise HTTPException(status_code=400, detail="Email already registered")

    if not user.otp:
        raise HTTPException(status_code=400, detail="OTP is required")

    if not crud.verify_otp(db, user.email, user.otp):
        raise HTTPException(status_code=400, detail="Invalid OTP")

    new_user = models.User(
        first_name=user.first_name,
        last_name=user.last_name,
        email=user.email,
        password=auth.hash_password(user.password),
        role=user.role,
        is_verified=1,
        phone_number=user.phone_number,
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return new_user

@app.get("/user/me", response_model=schemas.UserResponse)
def get_me(
    db: Session = Depends(get_db),
    user=Depends(auth.get_current_user),
):
    db_user = crud.get_user_by_email(db, user["sub"]) # sub is email
    if not db_user:
        raise HTTPException(status_code=404, detail="User not found")
    return db_user


@app.put("/user/me", response_model=schemas.UserResponse)
def update_profile(
    user: schemas.UserUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(auth.get_current_user),
):
    db_user = crud.update_user_profile(db, current_user["id"], user)
    if not db_user:
        raise HTTPException(status_code=404, detail="User not found")
    return db_user

@app.post("/login")
def login(user: schemas.UserCreate, db: Session = Depends(get_db)):
    db_user = crud.get_user_by_email(db, user.email)

    if not db_user or not auth.verify_password(user.password, db_user.password):
        raise HTTPException(status_code=401, detail="Invalid credentials")

    token = auth.create_access_token(
        data={
            "sub": db_user.email,
            "role": db_user.role,
            "id": db_user.id,
        }
    )

    return {"access_token": token, "token_type": "bearer"}

# =========================
# PRODUCTS
# =========================
@app.post("/products", dependencies=[Depends(auth.admin_required)])
def create_product(product: schemas.ProductCreate, db: Session = Depends(get_db)):
    return crud.create_product(db, product)

@app.get("/products")
def read_products(db: Session = Depends(get_db)):
    return crud.get_products(db)

@app.get("/products/category/{category}")
def get_products_by_category(category: str, db: Session = Depends(get_db)):
    return db.query(models.Product).filter(
        models.Product.category == category.lower()
    ).all()


@app.get("/products/category/{category}/{subcategory}")
def get_products_by_subcategory(category: str, subcategory: str, db: Session = Depends(get_db)):
    return db.query(models.Product).filter(
        models.Product.category == category.lower(),
        models.Product.subcategory == subcategory.lower()
    ).all()

@app.put("/products/{product_id}", dependencies=[Depends(auth.admin_required)])
def update_product(product_id: int, product: schemas.ProductCreate, db: Session = Depends(get_db)):
    db_product = db.query(models.Product).filter(models.Product.id == product_id).first()
    if not db_product:
        raise HTTPException(status_code=404, detail="Product not found")

    db_product.name = product.name
    db_product.description = product.description
    db_product.price = product.price
    db_product.category = product.category.value
    db_product.subcategory = product.subcategory
    db_product.image = product.image
    db_product.brand = product.brand
    db_product.count_in_stock = product.count_in_stock

    db.commit()
    db.refresh(db_product)
    return db_product

@app.delete("/products/{product_id}", dependencies=[Depends(auth.admin_required)])
def delete_product(product_id: int, db: Session = Depends(get_db)):
    product = db.query(models.Product).filter(models.Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    # 1. Check for orders (Cannot delete if ordered)
    order_items = db.query(models.OrderItem).filter(models.OrderItem.product_id == product_id).first()
    if order_items:
        raise HTTPException(status_code=400, detail="Cannot delete product. It has existing orders.")

    # 2. Cleanup other dependencies (Safe to delete)
    db.query(models.Cart).filter(models.Cart.product_id == product_id).delete()
    db.query(models.Wishlist).filter(models.Wishlist.product_id == product_id).delete()
    db.query(models.Review).filter(models.Review.product_id == product_id).delete()

    # 3. Delete Product
    db.delete(product)
    db.commit()
    return {"message": "Product deleted"}

# =========================
# WISHLIST
# =========================
@app.post("/wishlist")
def add_to_wishlist(
    wishlist: schemas.WishlistCreate,
    db: Session = Depends(get_db),
    user=Depends(auth.get_current_user),
):
    return crud.add_to_wishlist(db, user["id"], wishlist.product_id)

@app.get("/wishlist")
def get_wishlist(
    db: Session = Depends(get_db),
    user=Depends(auth.get_current_user),
):
    return crud.get_wishlist(db, user["id"])

@app.delete("/wishlist/{product_id}")
def delete_wishlist(
    product_id: int,
    db: Session = Depends(get_db),
    user=Depends(auth.get_current_user),
):
    crud.remove_from_wishlist(db, user["id"], product_id)
    return {"message": "Removed from wishlist"}

# =========================
# CART
# =========================
@app.post("/cart")
def add_to_cart(
    cart: schemas.CartCreate,
    db: Session = Depends(get_db),
    user=Depends(auth.get_current_user),
):
    return crud.add_to_cart(
        db=db,
        user_id=user["id"],
        product_id=cart.product_id,
        quantity=cart.quantity,
        size=cart.size,
    )

@app.get("/cart")
def get_cart(
    db: Session = Depends(get_db),
    user=Depends(auth.get_current_user),
):
    return crud.get_cart(db, user["id"])


@app.put("/cart/{product_id}")
def update_cart(
    product_id: int,
    quantity: int,
    size: str = None, # ✅ Added size
    db: Session = Depends(get_db),
    user=Depends(auth.get_current_user),
):
    return crud.update_cart_quantity(db, user["id"], product_id, quantity, size)

@app.delete("/cart/{product_id}")
def remove_from_cart(
    product_id: int,
    db: Session = Depends(get_db),
    user=Depends(auth.get_current_user),
):
    crud.remove_from_cart(db, user["id"], product_id)
    return {"message": "Removed from cart"}

@app.delete("/cart")
def clear_cart(
    db: Session = Depends(get_db),
    user=Depends(auth.get_current_user),
):
    crud.clear_cart(db, user["id"])
    return {"message": "Cart cleared"}

# =========================
# ORDERS
# =========================
@app.post("/orders")
def place_order(
    order: schemas.OrderCreate,
    db: Session = Depends(get_db),
    user=Depends(auth.get_current_user),
):
    if not order.items or len(order.items) == 0:
        raise HTTPException(status_code=400, detail="Cart is empty")

    return crud.create_order(
        db=db,
        user_id=user["id"],
        address_id=order.address_id,
        items=order.items,
    )

@app.get("/orders", response_model=List[schemas.OrderResponse])
def get_orders(
    db: Session = Depends(get_db),
    user=Depends(auth.get_current_user),
):
    return crud.get_orders(db, user["id"])

@app.post("/orders/{order_id}/cancel")
def cancel_order(
    order_id: int,
    request: schemas.CancelOrderRequest,
    db: Session = Depends(get_db),
    user=Depends(auth.get_current_user),
):
    order = db.query(models.Order).filter(models.Order.id == order_id, models.Order.user_id == user["id"]).first()
    
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    if order.status == "cancelled":
        raise HTTPException(status_code=400, detail="Order is already cancelled")

    # Assuming 'delivered' or 'shipped' orders cannot be cancelled
    if order.status in ["shipped", "delivered"]:
        raise HTTPException(status_code=400, detail="Order cannot be cancelled at this stage")

    order.status = "cancelled"
    order.cancellation_reason = request.reason
    
    # Restock Logic
    try:
        order_items = db.query(models.OrderItem).filter(models.OrderItem.order_id == order.id).all()
        for item in order_items:
            product = db.query(models.Product).filter(models.Product.id == item.product_id).first()
            if product:
                try:
                    stock_map = json.loads(product.count_in_stock)
                    if not isinstance(stock_map, dict):
                        stock_map = {}
                except:
                    stock_map = {}
                
                size = item.size
                if size:
                    # Case-insensitive key matching
                    target_key = size
                    for key in stock_map.keys():
                        if key.lower() == size.lower():
                            target_key = key
                            break
                    
                    try:
                        current_stock = int(stock_map.get(target_key, 0))
                        stock_map[target_key] = current_stock + item.quantity
                        product.count_in_stock = json.dumps(stock_map)
                        db.add(product)
                    except Exception as e:
                        print(f"Error updating stock key {target_key}: {e}")
    except Exception as e:
        print(f"Error restocking: {e}")

    db.commit()
    
    return {"message": "Order cancelled successfully"}

# =========================
# ADDRESS
# =========================
@app.post("/address")
def create_address(
    address: schemas.AddressCreate,
    db: Session = Depends(get_db),
    user=Depends(auth.get_current_user),
):
    if address.is_default == 1:
        db.query(models.Address).filter(
            models.Address.user_id == user["id"]
        ).update({"is_default": 0})

    new_address = models.Address(user_id=user["id"], **address.dict())
    db.add(new_address)
    db.commit()
    return {"message": "Address created"}

@app.get("/addresses")
def get_addresses(
    db: Session = Depends(get_db),
    user=Depends(auth.get_current_user),
):
    return db.query(models.Address).filter(
        models.Address.user_id == user["id"]
    ).all()

@app.put("/address/{address_id}")
def update_address(
    address_id: int,
    address: schemas.AddressCreate,
    db: Session = Depends(get_db),
    user=Depends(auth.get_current_user),
):
    addr = db.query(models.Address).filter(
        models.Address.id == address_id,
        models.Address.user_id == user["id"]
    ).first()

    if not addr:
        raise HTTPException(status_code=404, detail="Address not found")

    for k, v in address.dict().items():
        setattr(addr, k, v)

    db.commit()
    return {"message": "Address updated"}

@app.delete("/address/{address_id}")
def delete_address(
    address_id: int,
    db: Session = Depends(get_db),
    user=Depends(auth.get_current_user),
):
    addr = db.query(models.Address).filter(
        models.Address.id == address_id,
        models.Address.user_id == user["id"]
    ).first()

    if not addr:
        raise HTTPException(status_code=404, detail="Address not found")

    # 🔹 Hardening: Null out address references in orders before deleting
    db.query(models.Order).filter(models.Order.address_id == address_id).update({"address_id": None})

    db.delete(addr)
    db.commit()
    return {"message": "Address deleted"}

# =========================
# REVIEWS
# =========================
@app.post("/reviews")
def create_review(
    review: schemas.ReviewCreate,
    db: Session = Depends(get_db),
    user=Depends(auth.get_current_user),
):
    return crud.add_review(
        db,
        user["id"],
        review.order_id,
        review.product_id,
        review.rating,
        review.comment,
    )

@app.put("/reviews/{review_id}")
def update_review(
    review_id: int,
    review: schemas.ReviewCreate,
    db: Session = Depends(get_db),
    user=Depends(auth.get_current_user),
):
    updated = crud.update_review(
        db, review_id, user["id"], review.rating, review.comment
    )
    if not updated:
        raise HTTPException(status_code=404, detail="Review not found")
    return updated

@app.get("/reviews")
def get_reviews(db: Session = Depends(get_db)):
    return db.query(models.Review).all()