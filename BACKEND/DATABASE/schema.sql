CREATE DATABASE IF NOT EXISTS shoe_stock_management;
USE shoe_stock_management;

CREATE TABLE shoe_articles (
    shoe_article_id INT AUTO_INCREMENT PRIMARY KEY,
    shoe_name VARCHAR(100) NOT NULL,
    shoe_type VARCHAR(50) NOT NULL,
    description TEXT,
    created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE shoe_components (
    component_id INT AUTO_INCREMENT PRIMARY KEY,
    shoe_article_id INT NOT NULL,
    component_name VARCHAR(100) NOT NULL,
    unit_of_measurement VARCHAR(20) NOT NULL,
    quantity_required DECIMAL(10, 2) NOT NULL,
    stock_level DECIMAL(10, 2) NOT NULL DEFAULT 0,
    reorder_level DECIMAL(10, 2) DEFAULT 0,
    supplier_name VARCHAR(100),
    cost_per_unit DECIMAL(10, 2),
    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (shoe_article_id) REFERENCES shoe_articles(shoe_article_id) ON DELETE CASCADE
);

CREATE TABLE orders (
    order_id INT AUTO_INCREMENT PRIMARY KEY,
    order_no VARCHAR(50) UNIQUE NOT NULL,
    shoe_article_id INT NOT NULL,
    target_pairs INT NOT NULL,
    completed_pairs INT DEFAULT 0,
    pending_pairs INT GENERATED ALWAYS AS (target_pairs - completed_pairs) STORED,
    status VARCHAR(20) DEFAULT 'pending',
    order_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completion_date TIMESTAMP NULL,
    FOREIGN KEY (shoe_article_id) REFERENCES shoe_articles(shoe_article_id)
);

CREATE TABLE production_log (
    production_id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    shoe_article_id INT NOT NULL,
    pairs_produced INT NOT NULL,
    production_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    notes TEXT,
    FOREIGN KEY (order_id) REFERENCES orders(order_id),
    FOREIGN KEY (shoe_article_id) REFERENCES shoe_articles(shoe_article_id)
);

CREATE TABLE inventory_transactions (
    transaction_id INT AUTO_INCREMENT PRIMARY KEY,
    component_id INT NOT NULL,
    transaction_type VARCHAR(20),
    quantity_changed DECIMAL(10, 2) NOT NULL,
    reason VARCHAR(100),
    order_id INT,
    transaction_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    notes TEXT,
    FOREIGN KEY (component_id) REFERENCES shoe_components(component_id),
    FOREIGN KEY (order_id) REFERENCES orders(order_id)
);

SELECT * FROM shoe_articles;
SELECT * FROM shoe_components;
SELECT * FROM orders;
SELECT * FROM production_log;
SELECT * FROM inventory_transactions;

SHOW TABLES;