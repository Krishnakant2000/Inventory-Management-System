from sqlalchemy import Column, Integer, String, Float, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from database import Base

class Product(Base):
    __tablename__ = "products"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True, nullable=False)
    # Business Rule: Product SKU/code must be unique
    sku = Column(String, unique=True, index=True, nullable=False)
    price = Column(Float, nullable=False)
    # Business Rule: Quantity cannot be negative (handled via backend logic, tracked here)
    quantity_in_stock = Column(Integer, nullable=False, default=0)

    # Relationship to Orders
    orders = relationship("Order", back_populates="product")

class Customer(Base):
    __tablename__ = "customers"

    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String, nullable=False)
    # Business Rule: Customer email must be unique
    email = Column(String, unique=True, index=True, nullable=False)
    phone_number = Column(String)

    # Relationship to Orders
    orders = relationship("Order", back_populates="customer")

class Order(Base):
    __tablename__ = "orders"

    id = Column(Integer, primary_key=True, index=True)
    customer_id = Column(Integer, ForeignKey("customers.id"), nullable=False)
    product_id = Column(Integer, ForeignKey("products.id"), nullable=False)
    quantity_ordered = Column(Integer, nullable=False)
    total_amount = Column(Float, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Relationships
    customer = relationship("Customer", back_populates="orders")
    product = relationship("Product", back_populates="orders")