from pydantic import BaseModel, EmailStr
from enum import Enum
from datetime import datetime
from typing import List, Optional

# =========================
# ENUMS
# =========================

class RoleEnum(str, Enum):
    user = "user"
    admin = "admin"


class CategoryEnum(str, Enum):
    men = "men"
    women = "women"


# =========================
# PRODUCT SCHEMAS
# =========================

class ProductCreate(BaseModel):
    name: str
    description: str
    price: int
    category: CategoryEnum
    subcategory: Optional[str] = None
    image: str
    brand: Optional[str] = None
    count_in_stock: Optional[str] = "{}" # JSON string


class ProductResponse(BaseModel):
    id: int
    name: str
    description: str
    price: int
    category: CategoryEnum
    subcategory: Optional[str] = None
    image: str
    brand: Optional[str] = None
    count_in_stock: str

    class Config:
        from_attributes = True


# =========================
# ADDRESS
# =========================

class AddressBase(BaseModel):
    full_name: str
    phone: str
    address_line: str
    city: str
    state: str
    pincode: str
    type: str = "Home"
    is_default: int = 0


class AddressCreate(AddressBase):
    pass


class AddressResponse(AddressBase):
    id: int

    class Config:
        from_attributes = True


# =========================
# AUTH
# =========================

class OTPRequest(BaseModel):
    email: EmailStr


class RegisterUser(BaseModel):
    first_name: str
    last_name: str
    email: EmailStr
    password: str
    confirm_password: str
    otp: Optional[str] = None
    role: RoleEnum = RoleEnum.user  # ✅ DEFAULT USER
    phone_number: Optional[str] = None


class ResetPasswordRequest(BaseModel):
    email: EmailStr
    otp: str
    new_password: str
    confirm_password: str


class UserCreate(BaseModel):
    email: EmailStr
    password: str


class UserUpdate(BaseModel):
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    phone_number: Optional[str] = None


class UserResponse(BaseModel):
    id: int
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    email: EmailStr
    role: RoleEnum
    is_verified: int
    phone_number: Optional[str] = None

    class Config:
        from_attributes = True


# =========================
# CART
# =========================

class CartCreate(BaseModel):
    product_id: int
    quantity: int = 1
    size: Optional[str] = None


# =========================
# WISHLIST
# =========================

class WishlistCreate(BaseModel):
    product_id: int


# =========================
# ORDER CREATE (✅ FIXED)
# =========================

class OrderItemCreate(BaseModel):
    product_id: int
    quantity: int
    size: Optional[str] = None


class OrderCreate(BaseModel):
    address_id: int
    items: Optional[List[OrderItemCreate]] = None


# =========================
# ORDER RESPONSE
# =========================

class OrderItemResponse(BaseModel):
    product_id: int
    product_name: str
    quantity: int
    size: Optional[str] = None


class OrderResponse(BaseModel):
    id: int
    user_specific_id: int
    total_amount: float
    created_at: datetime
    status: Optional[str] = "pending"
    cancellation_reason: Optional[str] = None
    address_id: Optional[int] = None
    address: Optional[AddressResponse] = None
    items: List[OrderItemResponse]

class CancelOrderRequest(BaseModel):
    reason: str

    class Config:
        from_attributes = True




# =========================
# REVIEWS
# =========================

class ReviewCreate(BaseModel):
    order_id: int
    product_id: int
    rating: int
    comment: Optional[str] = None


class ReviewResponse(BaseModel):
    id: int
    product_id: int
    rating: int
    comment: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True