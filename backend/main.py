from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy import exc
import models, schemas, database
from sqlalchemy import func

# Create the database tables on startup
models.Base.metadata.create_all(bind=database.engine)

app = FastAPI(title="Inventory & Order Management API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # to be replaced "*" with actual frontend URL (e.g., https://my-react-app.vercel.app)
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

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

@app.get("/products/{id}", response_model=schemas.ProductResponse)
def get_product(id: int, db: Session = Depends(database.get_db)):
    product = db.query(models.Product).filter(models.Product.id == id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return product

@app.put("/products/{id}", response_model=schemas.ProductResponse)
def update_product(id: int, product: schemas.ProductCreate, db: Session = Depends(database.get_db)):
    db_product = db.query(models.Product).filter(models.Product.id == id).first()
    if not db_product:
        raise HTTPException(status_code=404, detail="Product not found")
    
    for key, value in product.model_dump().items():
        setattr(db_product, key, value)
    
    try:
        db.commit()
        db.refresh(db_product)
        return db_product
    except exc.IntegrityError:
        db.rollback()
        raise HTTPException(status_code=400, detail="SKU must be unique.")

@app.delete("/products/{id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_product(id: int, db: Session = Depends(database.get_db)):
    db_product = db.query(models.Product).filter(models.Product.id == id).first()
    if not db_product:
        raise HTTPException(status_code=404, detail="Product not found")
    db.delete(db_product)
    db.commit()
    return None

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

@app.get("/customers/{id}", response_model=schemas.CustomerResponse)
def get_customer(id: int, db: Session = Depends(database.get_db)):
    customer = db.query(models.Customer).filter(models.Customer.id == id).first()
    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")
    return customer

@app.delete("/customers/{id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_customer(id: int, db: Session = Depends(database.get_db)):
    db_customer = db.query(models.Customer).filter(models.Customer.id == id).first()
    if not db_customer:
        raise HTTPException(status_code=404, detail="Customer not found")
    db.delete(db_customer)
    db.commit()
    return None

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

@app.get("/orders/{id}", response_model=schemas.OrderResponse)
def get_order(id: int, db: Session = Depends(database.get_db)):
    order = db.query(models.Order).filter(models.Order.id == id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    return order

@app.delete("/orders/{id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_order(id: int, db: Session = Depends(database.get_db)):
    db_order = db.query(models.Order).filter(models.Order.id == id).first()
    if not db_order:
        raise HTTPException(status_code=404, detail="Order not found")
    
    # Optional Business Logic: Return inventory to product when order is deleted
    product = db.query(models.Product).filter(models.Product.id == db_order.product_id).first()
    if product:
        product.quantity_in_stock += db_order.quantity_ordered

    db.delete(db_order)
    db.commit()
    return None

# --- DASHBOARD ENDPOINT ---
@app.get("/dashboard/summary")
def get_dashboard_summary(db: Session = Depends(database.get_db)):
    # Calculate totals
    total_products = db.query(func.count(models.Product.id)).scalar()
    total_customers = db.query(func.count(models.Customer.id)).scalar()
    total_orders = db.query(func.count(models.Order.id)).scalar()
    
    # Get products with low stock (let's define low stock as less than 5)
    low_stock_products = db.query(models.Product).filter(models.Product.quantity_in_stock < 5).all()
    
    return {
        "total_products": total_products,
        "total_customers": total_customers,
        "total_orders": total_orders,
        "low_stock_items": low_stock_products
    }