CREATE DATABASE IF NOT EXISTS inventory_db;
USE inventory_db;

DROP TABLE IF EXISTS products;

CREATE TABLE products (
    item_id VARCHAR(50) PRIMARY KEY,
    item_name VARCHAR(255) NOT NULL,
    product_image VARCHAR(255),
    sell_price DECIMAL(10, 2) DEFAULT 0,
    costing_price DECIMAL(10, 2) DEFAULT 0,
    commission DECIMAL(10, 2) DEFAULT 0,
    packaging_price DECIMAL(10, 2) DEFAULT 0,
    other_expenses DECIMAL(10, 2) DEFAULT 0,
    profit DECIMAL(10, 2) AS (sell_price - (costing_price + commission + packaging_price + other_expenses)) STORED,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
