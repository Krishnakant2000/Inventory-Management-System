from fastapi import FastAPI, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import exc
import models, schemas, database

# Create the database tables on startup
models.Base.metadata.create_all(bind=database.engine)

app = FastAPI(title="Inventory & Order Management API")

# --- PRODUCT ENDPOINTS ---

@app.post("/products", response_model=schemas.ProductResponse, status_code=status.HTTP_201_CREATED)
def create_product(product: schemas.ProductCreate, db: Session = Depends(database.get_db)):
    db_product = models.Product(**product.model_dump())
    try:
        db.add(db_product)
        db.commit()
        db.refresh(db_product)
        return db_product
    except exc.IntegrityError:
        db.rollback()
        raise HTTPException(status_code=400, detail="Product with this SKU already exists.")

@app.get("/products", response_model=list[schemas.ProductResponse])
def get_products(db: Session = Depends(database.get_db)):
    return db.query(models.Product).all()

# --- CUSTOMER ENDPOINTS ---

@app.post("/customers", response_model=schemas.CustomerResponse, status_code=status.HTTP_201_CREATED)
def create_customer(customer: schemas.CustomerCreate, db: Session = Depends(database.get_db)):
    db_customer = models.Customer(**customer.model_dump())
    try:
        db.add(db_customer)
        db.commit()
        db.refresh(db_customer)
        return db_customer
    except exc.IntegrityError:
        db.rollback()
        raise HTTPException(status_code=400, detail="Customer with this email already exists.")

@app.get("/customers", response_model=list[schemas.CustomerResponse])
def get_customers(db: Session = Depends(database.get_db)):
    return db.query(models.Customer).all()

# --- ORDER ENDPOINTS (With Business Logic) ---

@app.post("/orders", response_model=schemas.OrderResponse, status_code=status.HTTP_201_CREATED)
def create_order(order: schemas.OrderCreate, db: Session = Depends(database.get_db)):
    # 1. Validate Customer
    customer = db.query(models.Customer).filter(models.Customer.id == order.customer_id).first()
    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")

    # 2. Validate Product & Inventory
    product = db.query(models.Product).filter(models.Product.id == order.product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    
    if order.quantity_ordered <= 0:
        raise HTTPException(status_code=400, detail="Order quantity must be greater than zero.")

    if product.quantity_in_stock < order.quantity_ordered:
        raise HTTPException(
            status_code=400, 
            detail=f"Insufficient inventory. Only {product.quantity_in_stock} remaining."
        )

    # 3. Calculate Total Amount
    total_amount = product.price * order.quantity_ordered

    # 4. Reduce Inventory
    product.quantity_in_stock -= order.quantity_ordered

    # 5. Create Order
    new_order = models.Order(
        customer_id=order.customer_id,
        product_id=order.product_id,
        quantity_ordered=order.quantity_ordered,
        total_amount=total_amount
    )
    
    db.add(new_order)
    db.commit()
    db.refresh(new_order)
    
    return new_order

@app.get("/orders", response_model=list[schemas.OrderResponse])
def get_orders(db: Session = Depends(database.get_db)):
    return db.query(models.Order).all()