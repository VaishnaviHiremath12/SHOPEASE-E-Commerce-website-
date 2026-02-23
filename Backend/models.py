from datetime import datetime
from sqlalchemy import Column, Integer, String, ForeignKey, DateTime, Float
from database import Base

# =========================
# USER
# =========================
class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    first_name = Column(String, nullable=True)
    last_name = Column(String, nullable=True)
    email = Column(String, unique=True, index=True, nullable=False)
    password = Column(String, nullable=False)
    role = Column(String, default="user")
    is_verified = Column(Integer, default=0)
    phone_number = Column(String, nullable=True)


# =========================
# PRODUCT
# =========================
class Product(Base):
    __tablename__ = "products"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String)
    description = Column(String)
    price = Column(Integer)
    category = Column(String)
    subcategory = Column(String, nullable=True)
    image = Column(String)
    brand = Column(String)
    count_in_stock = Column(String, default='{}') # Stores JSON string e.g. '{"S": 10, "M": 5}'


# =========================
# CART (USER ISOLATED)
# =========================
class Cart(Base):
    __tablename__ = "cart"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), index=True, nullable=False)
    product_id = Column(Integer, ForeignKey("products.id"), nullable=False)
    quantity = Column(Integer, default=1)
    size = Column(String, nullable=True)


# =========================
# WISHLIST (USER ISOLATED)
# =========================
class Wishlist(Base):
    __tablename__ = "wishlist"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), index=True, nullable=False)
    product_id = Column(Integer, ForeignKey("products.id"), nullable=False)


# =========================
# ADDRESS (FIXED: USER_ID BASED)
# =========================
class Address(Base):
    __tablename__ = "addresses"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), index=True, nullable=False)

    full_name = Column(String)
    phone = Column(String)
    address_line = Column(String)
    city = Column(String)
    state = Column(String)
    pincode = Column(String)
    type = Column(String, default="Home") # Home, Work

    is_default = Column(Integer, default=0)


# =========================
# ORDERS
# =========================
class Order(Base):
    __tablename__ = "orders"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), index=True, nullable=False)
    user_specific_id = Column(Integer, default=1) # User-specific order sequence
    total_amount = Column(Float)
    created_at = Column(DateTime, default=datetime.utcnow)

    address_id = Column(Integer, ForeignKey("addresses.id"), nullable=True)
    status = Column(String, default="pending")  # pending, cancelled, shipped, delivered
    cancellation_reason = Column(String, nullable=True)


class OrderItem(Base):
    __tablename__ = "order_items"

    id = Column(Integer, primary_key=True, index=True)
    order_id = Column(Integer, ForeignKey("orders.id"), nullable=False)
    product_id = Column(Integer, ForeignKey("products.id"), nullable=False)
    quantity = Column(Integer)
    size = Column(String, nullable=True)


# =========================
# REVIEW
# =========================
class Review(Base):
    __tablename__ = "reviews"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), index=True, nullable=False)
    order_id = Column(Integer, ForeignKey("orders.id"))
    product_id = Column(Integer, ForeignKey("products.id"))
    rating = Column(Integer)
    comment = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)


# =========================
# OTP
# =========================
class EmailOTP(Base):
    __tablename__ = "email_otps"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, index=True)
    otp = Column(String)