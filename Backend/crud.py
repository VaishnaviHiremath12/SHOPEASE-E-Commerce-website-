from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import datetime
from fastapi import HTTPException

import models
import schemas

# =========================
# USER
# =========================

def get_user_by_email(db: Session, email: str):
    return db.query(models.User).filter(models.User.email == email).first()


def update_user_profile(db: Session, user_id: int, user_data: schemas.UserUpdate):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        return None
    
    if user_data.first_name is not None:
        user.first_name = user_data.first_name
    if user_data.last_name is not None:
        user.last_name = user_data.last_name
    if user_data.phone_number is not None:
        user.phone_number = user_data.phone_number
        
    db.commit()
    db.refresh(user)
    return user


# =========================
# OTP
# =========================

def save_otp(db: Session, email: str, otp: str):
    db.query(models.EmailOTP).filter(
        models.EmailOTP.email == email
    ).delete()
    db.add(models.EmailOTP(email=email, otp=otp))
    db.commit()


def verify_otp(db: Session, email: str, otp: str):
    record = db.query(models.EmailOTP).filter(
        models.EmailOTP.email == email,
        models.EmailOTP.otp == otp
    ).first()

    if record:
        db.delete(record)
        db.commit()
        return True
    return False


# =========================
# PRODUCTS
# =========================

def create_product(db: Session, product: schemas.ProductCreate):
    db_product = models.Product(
        name=product.name,
        description=product.description,
        price=product.price,
        category=product.category.value,
        subcategory=product.subcategory,
        image=product.image,
        brand=product.brand,
        count_in_stock=product.count_in_stock,
    )
    db.add(db_product)
    db.commit()
    db.refresh(db_product)
    return db_product


def get_products(db: Session):
    return db.query(models.Product).all()


# =========================
# WISHLIST
# =========================

def get_wishlist(db: Session, user_id: int):
    wishlist_items = db.query(models.Wishlist).filter(
        models.Wishlist.user_id == user_id
    ).all()

    result = []

    for item in wishlist_items:
        product = db.query(models.Product).filter(
            models.Product.id == item.product_id
        ).first()

        if not product:
            continue

        result.append({
            "id": item.id,  # wishlist row id
            "product": {
                "id": product.id,
                "name": product.name,
                "price": product.price,
                "category": product.category,
                "image": product.image
            }
        })

    return result


def add_to_wishlist(db: Session, user_id: int, product_id: int):
    # Check if already exists
    exists = db.query(models.Wishlist).filter(
        models.Wishlist.user_id == user_id,
        models.Wishlist.product_id == product_id
    ).first()

    if exists:
        return exists

    db_item = models.Wishlist(user_id=user_id, product_id=product_id)
    db.add(db_item)
    db.commit()
    db.refresh(db_item)
    return db_item


def remove_from_wishlist(db: Session, user_id: int, product_id: int):
    db.query(models.Wishlist).filter(
        models.Wishlist.user_id == user_id,
        models.Wishlist.product_id == product_id
    ).delete()
    db.commit()


# =========================
# CART
# =========================

def get_cart(db: Session, user_id: int):
    cart_items = db.query(models.Cart).filter(
        models.Cart.user_id == user_id
    ).all()

    result = []

    for item in cart_items:
        product = db.query(models.Product).filter(
            models.Product.id == item.product_id
        ).first()

        if not product:
            continue

        result.append({
            "id": product.id,  # ✅ use product id for frontend consistency
            "quantity": item.quantity,
            "size": item.size,
            "product": {
                "id": product.id,
                "name": product.name,
                "price": product.price,
                "category": product.category,
                "image": product.image
            }
        })

    return result


import json

# ... (imports)

# =========================
# HELPER: STOCK
# =========================
def check_stock_availability(db: Session, product_id: int, size: str, requested_qty: int):
    product = db.query(models.Product).filter(models.Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    
    try:
        stock_map = json.loads(product.count_in_stock)
    except:
        stock_map = {}

    available = int(stock_map.get(size, 0))
    if requested_qty > available:
        return False, available
    return True, available


def deduct_stock(db: Session, product_id: int, size: str, quantity: int):
    # Use with_for_update if possible, or just standard query
    product = db.query(models.Product).filter(models.Product.id == product_id).first()
    
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    if not size:
        raise HTTPException(status_code=400, detail=f"Size is required for product {product.name}")

    try:
        stock_map = json.loads(product.count_in_stock)
        if not isinstance(stock_map, dict):
             stock_map = {}
    except:
        stock_map = {}
        
    current_stock = int(stock_map.get(size, 0))
    
    if current_stock < quantity:
         raise HTTPException(status_code=400, detail=f"Out of stock for {product.name} ({size})")
    
    stock_map[size] = current_stock - quantity
    product.count_in_stock = json.dumps(stock_map)
    db.add(product) 
    db.flush()





# =========================
# CART
# =========================

def add_to_cart(db: Session, user_id: int, product_id: int, quantity: int = 1, size: str = None):
    # 1. Check Stock
    if size:
        # Check existing cart quantity for this item
        existing_item = db.query(models.Cart).filter(
            models.Cart.user_id == user_id,
            models.Cart.product_id == product_id,
            models.Cart.size == size
        ).first()
        
        current_cart_qty = existing_item.quantity if existing_item else 0
        total_requested = current_cart_qty + quantity
        
        is_available, available_qty = check_stock_availability(db, product_id, size, total_requested)
        if not is_available:
             raise HTTPException(status_code=400, detail=f"Only {available_qty} items left in stock for size {size}")

    # 2. Add/Update Cart
    db_item = db.query(models.Cart).filter(
        models.Cart.user_id == user_id,
        models.Cart.product_id == product_id,
        models.Cart.size == size
    ).first()

    if db_item:
        db_item.quantity += quantity
    else:
        db_item = models.Cart(
            user_id=user_id,
            product_id=product_id,
            quantity=quantity,
            size=size
        )
        db.add(db_item)
    
    db.commit()
    db.refresh(db_item)
    return db_item


# ... (get_cart, update_cart_quantity, remove_from_cart, clear_cart are unchanged)

# =========================
# ORDERS
# =========================




def update_cart_quantity(db: Session, user_id: int, product_id: int, quantity: int, size: str = None):
    # Check Stock
    if size:
        is_available, available_qty = check_stock_availability(db, product_id, size, quantity)
        if not is_available:
             raise HTTPException(status_code=400, detail=f"Only {available_qty} items left in stock for size {size}")

    query = db.query(models.Cart).filter(
        models.Cart.user_id == user_id,
        models.Cart.product_id == product_id
    )
    
    if size:
        query = query.filter(models.Cart.size == size)

    db_items = query.all()

    for item in db_items:
        # If size wasn't passed but item has size, we might be incorrectly updating.
        # But assuming frontend passes size now.
        if size and item.size != size:
            continue
        item.quantity = quantity
    
    db.commit()
    return db_items


def remove_from_cart(db: Session, user_id: int, product_id: int):
    db.query(models.Cart).filter(
        models.Cart.user_id == user_id,
        models.Cart.product_id == product_id
    ).delete()
    db.commit()


def clear_cart(db: Session, user_id: int):
    db.query(models.Cart).filter(
        models.Cart.user_id == user_id
    ).delete()
    db.commit()


# =========================
# ORDERS (FIXED – MINIMAL CHANGE)
# =========================

def create_order(
    db: Session,
    user_id: int,
    address_id: int,
    items=None   # ✅ added
):
    # 🔹 If frontend sends items, use them
    if items is not None:
        if not items:
            raise HTTPException(status_code=400, detail="Cart is empty")

        total_amount = 0

        # Calculate User Specific ID
        max_id = db.query(func.max(models.Order.user_specific_id)).filter(models.Order.user_id == user_id).scalar()
        new_uid = (max_id or 0) + 1

        order = models.Order(
            user_id=user_id,
            user_specific_id=new_uid,
            total_amount=0,
            address_id=address_id,
            created_at=datetime.utcnow()
        )

        db.add(order)
        db.commit()
        db.refresh(order)

        for item in items:
            # 1. Deduct Stock (ADDED)
            deduct_stock(db, item.product_id, item.size, item.quantity)

            product = db.query(models.Product).filter(
                models.Product.id == item.product_id
            ).first()

            if not product:
                raise HTTPException(status_code=404, detail="Product not found")

            total_amount += product.price * item.quantity

            order_item = models.OrderItem(
                order_id=order.id,
                product_id=item.product_id,
                quantity=item.quantity,
                size=item.size
            )
            db.add(order_item)

        order.total_amount = total_amount
        db.commit()

        # ✅ Clear cart after successful order (even if items provided)
        clear_cart(db, user_id)
        
        return order

    # 🔹 Existing DB cart logic (UNCHANGED)
    cart_items = db.query(models.Cart).filter(
        models.Cart.user_id == user_id
    ).all()

    if not cart_items:
        raise HTTPException(status_code=400, detail="Cart is empty")

    total_amount = 0

    for item in cart_items:
        product = db.query(models.Product).filter(
            models.Product.id == item.product_id
        ).first()

        if not product:
            raise HTTPException(status_code=404, detail="Product not found")

        total_amount += product.price * item.quantity

    # Calculate User Specific ID
    max_id = db.query(func.max(models.Order.user_specific_id)).filter(models.Order.user_id == user_id).scalar()
    new_uid = (max_id or 0) + 1

    order = models.Order(
        user_id=user_id,
        user_specific_id=new_uid,
        total_amount=total_amount,
        address_id=address_id,
        created_at=datetime.utcnow()
    )

    db.add(order)
    db.commit()
    db.refresh(order)

    for item in cart_items:
        order_item = models.OrderItem(
            order_id=order.id,
            product_id=item.product_id,
            quantity=item.quantity,
            size=item.size
        )
        db.add(order_item)

    clear_cart(db, user_id)
    db.commit()

    return order


# =========================
# GET ORDERS
# =========================

def get_orders(db: Session, user_id: int):
    orders = db.query(models.Order).filter(
        models.Order.user_id == user_id
    ).order_by(models.Order.created_at.desc()).all()

    result = []

    for order in orders:
        address = None
        if order.address_id:
            addr = db.query(models.Address).filter(
                models.Address.id == order.address_id
            ).first()

            if addr:
                address = addr

        items = db.query(
            models.OrderItem,
            models.Product
        ).join(
            models.Product,
            models.OrderItem.product_id == models.Product.id
        ).filter(
            models.OrderItem.order_id == order.id
        ).all()

        result.append({
            "id": order.id,
            "user_specific_id": order.user_specific_id,
            "total_amount": order.total_amount,
            "created_at": order.created_at,
            "status": order.status,
            "cancellation_reason": order.cancellation_reason,
            "address_id": order.address_id,
            "address": address,
            "items": [
                {
                    "product_id": product.id,
                    "product_name": product.name,
                    "quantity": item.quantity,
                    "size": item.size
                }
                for item, product in items
            ]
        })

    return result


# =========================
# REVIEWS
# =========================

def add_review(
    db: Session,
    user_id: int,
    order_id: int,
    product_id: int,
    rating: int,
    comment
):
    review = models.Review(
        user_id=user_id,
        order_id=order_id,
        product_id=product_id,
        rating=rating,
        comment=comment
    )
    db.add(review)
    db.commit()
    db.refresh(review)
    return review


def update_review(
    db: Session,
    review_id: int,
    user_id: int,
    rating: int,
    comment
):
    review = db.query(models.Review).filter(
        models.Review.id == review_id,
        models.Review.user_id == user_id
    ).first()

    if not review:
        return None

    review.rating = rating
    review.comment = comment
    db.commit()
    db.refresh(review)
    return review