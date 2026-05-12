USE shoe_stock_management;


INSERT INTO shoe_articles (shoe_name, shoe_type, description) 
VALUES ('Classic Formal Black', 'formal', 'Premium leather formal shoe');

SELECT * FROM shoe_articles;

INSERT INTO shoe_components (shoe_article_id, component_name, unit_of_measurement, quantity_required, stock_level, reorder_level)
VALUES 
(1, 'Leather', 'sqft', 2.5, 100, 20),
(1, 'Toe Cap', 'pcs', 1, 50, 10),
(1, 'Vamp', 'pcs', 1, 50, 10),
(1, 'Heel', 'pcs', 1, 50, 10),
(1, 'Laces', 'pcs', 2, 200, 50);

SELECT * FROM shoe_components;

INSERT INTO orders (order_no, shoe_article_id, target_pairs, status)
VALUES ('ORD-001', 1, 100, 'in-progress');

SELECT * FROM orders;

INSERT INTO production_log (order_id, shoe_article_id, pairs_produced, notes)
VALUES (1, 1, 25, 'First batch completed');

SELECT * FROM production_log;

