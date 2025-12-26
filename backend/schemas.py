from pydantic import BaseModel, ConfigDict
from typing import List, Optional
from datetime import datetime

class ProductBase(BaseModel):
    title: str
    description: str
    price: float
    discountPercentage: Optional[float] = 0
    rating: Optional[float] = 0
    stock: int
    brand: Optional[str] = None
    category: str
    thumbnail: str
    images: List[str]

class Product(ProductBase):
    id: int
    model_config = ConfigDict(from_attributes=True)

class ProductList(BaseModel):
    products: List[Product]
    total: int
    skip: int
    limit: int
    model_config = ConfigDict(from_attributes=True)

class OrderItemBase(BaseModel):
    product_id: int
    product_title: str
    quantity: int
    price: float

class OrderBase(BaseModel):
    customer_name: str
    customer_email: str
    customer_phone: str
    customer_address: str
    items: List[OrderItemBase]
    total_amount: float

class Order(OrderBase):
    id: int
    status: str
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)
