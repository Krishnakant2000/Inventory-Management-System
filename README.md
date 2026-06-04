# Inventory & Order Management System

A full-stack, containerized application designed to manage products, customers, and orders. This system features automated inventory tracking, robust relational business logic, and a responsive React dashboard, all orchestrated via Docker and deployed to the cloud.

## Live Demo & Links
* **Frontend Application:** https://inventory-management-system-puce-six.vercel.app/
* **Backend API (Base URL):** https://inventory-management-system-tjfp.onrender.com
* **API Documentation (Swagger UI):** https://inventory-management-system-tjfp.onrender.com/docs
* **Docker Hub Image:** https://hub.docker.com/r/kkdeveloper1/inventory-backend/

---

## Architecture & Tech Stack

This project is structured as a monorepo, separating the client interface from the backend API, while utilizing Docker Compose for seamless local orchestration.

**Frontend**
* **Framework:** React.js (via Vite for lightning-fast builds)
* **Routing:** React Router DOM
* **HTTP Client:** Axios
* **Styling:** Custom CSS (Modern, responsive, zero-dependency footprint)
* **Deployment:** Vercel

**Backend**
* **Framework:** FastAPI (Python)
* **ORM:** SQLAlchemy (with `psycopg` driver)
* **Data Validation:** Pydantic
* **Deployment:** Render

**Database & DevOps**
* **Database:** PostgreSQL 15
* **Containerization:** Docker & Docker Compose
* **Version Control:** Git & GitHub

---

## Core Features & Business Logic

* **Comprehensive Dashboard:** Real-time aggregation of total products, customers, and orders, alongside automated Low Stock Alerts (items < 5 stock).
* **Inventory Automation:** Creating an order automatically validates stock availability, calculates total costs dynamically, and decrements the product's inventory in a single database transaction.
* **Strict Data Integrity:** Enforced unique constraints for Product SKUs and Customer Emails at the database level.
* **Full CRUD Capabilities:** Complete management interfaces for Products and Customers, with cascading logic or safe-delete restrictions for linked Orders.
* **Interactive API Docs:** Auto-generated OpenAPI/Swagger documentation provided out-of-the-box via FastAPI.

---

## 📁 Repository Structure

```
/
├── backend/
│   ├── main.py            # FastAPI application and route definitions
│   ├── database.py        # SQLAlchemy engine and session management
│   ├── models.py          # PostgreSQL table schemas
│   ├── schemas.py         # Pydantic data validation models
│   ├── requirements.txt   # Python dependencies
│   └── Dockerfile         # Python environment configuration
├── frontend/
│   ├── src/               # React components (Dashboard, Products, Orders, Customers)
│   ├── package.json       # Node dependencies
│   └── Dockerfile         # Multi-stage Nginx build for the React app
├── docker-compose.yml     # Multi-container orchestration
└── .gitignore
```
---

## Local Development Setup
To run this application locally, you must have Docker installed on your machine.

**1. Clone the repository**
```
git clone https://github.com/Krishnakant2000/Inventory-Management-System.git
cd Inventory-Management-System
```

**2. Configure Environment Variables**
Create a .env file in the root directory (same level as docker-compose.yml) and add the following default credentials:

```
DB_USER=admin
DB_PASSWORD=admin123
DB_NAME=inventory_db
```

**3. Spin up the containers**
Use Docker Compose to build the images and start the network:

```
docker-compose up --build
```

**4. Access the Application**
Once the terminal logs indicate that the Uvicorn server and React app have started, you can access the services at:
```
Frontend UI: http://localhost:5173 if running Node locally

Backend API: http://localhost:8000

Swagger Documentation: http://localhost:8000/docs
```

**Shutting Down**
To gracefully stop the containers and free up your ports, run:

```
docker-compose down
```