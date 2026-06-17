# Inventory Management System

A complete Full Stack Inventory Management System built with Node.js, Express, MySQL, and Vanilla JavaScript.

## Features
- **Dashboard:** Real-time metrics for total products, cost, revenue, and profit.
- **Product Management:** Full CRUD operations with image uploads and automatic profit calculation.
- **Search & Filter:** Search by Item ID or Name, with sorting and pagination.
- **Excel Support:** Export all products to Excel and import products from an Excel template.
- **Modern UI:** Responsive light/dark theme with toast notifications and loading animations.
- **Security:** SQL injection protection, input validation, and environment variable support.

## Project Structure
- `backend/`: Node.js/Express server and REST APIs.
- `frontend/`: Vanilla HTML/CSS/JS frontend files.
- `database/`: MySQL schema and initialization scripts.
- `uploads/`: Folder for product images and temporary excel files.

## Prerequisites
- Node.js (v14+)
- MySQL Server

## Installation

1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   cd Calculator
   ```

2. **Database Setup:**
   - Ensure MySQL is running.
   - Update `backend/.env` with your MySQL credentials.
   - Run the initialization script:
     ```bash
     npm run init-db
     ```

3. **Install Dependencies:**
   ```bash
   cd backend
   npm install
   ```

4. **Run the Application:**
   ```bash
   npm start
   ```
   The server will start on `http://localhost:5000`. Open this URL in your browser to access the dashboard.

## API Endpoints
- `GET /api/products`: Get all products with pagination/search.
- `GET /api/products/:id`: Get a single product.
- `POST /api/products`: Create a new product.
- `PUT /api/products/:id`: Update a product.
- `DELETE /api/products/:id`: Delete a product.
- `GET /api/products/stats`: Get dashboard metrics.
- `GET /api/products/export`: Export products to Excel.
- `POST /api/products/import`: Import products from Excel.

## License
MIT
