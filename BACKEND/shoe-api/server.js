const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
require('dotenv').config();
const mysql = require('mysql2/promise');

const app = express();

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// MySQL Connection Pool
const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'Qaz@0651',
    database: process.env.DB_NAME || 'shoe_stock_management',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Test Database Connection
pool.getConnection()
    .then(conn => {
        console.log('✅ Database connected successfully');
        conn.release();
    })
    .catch(err => {
        console.error('❌ Database connection failed:', err.message);
    });

// ==================== SHOE ARTICLES ROUTES ====================

// GET all shoes
app.get('/api/shoes', async (req, res) => {
    try {
        const conn = await pool.getConnection();
        const [rows] = await conn.query('SELECT * FROM shoe_articles');
        conn.release();
        res.json({ success: true, data: rows, message: 'Shoes retrieved successfully' });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// GET single shoe with components
app.get('/api/shoes/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const conn = await pool.getConnection();
        
        const [shoe] = await conn.query('SELECT * FROM shoe_articles WHERE shoe_article_id = ?', [id]);
        const [components] = await conn.query('SELECT * FROM shoe_components WHERE shoe_article_id = ?', [id]);
        
        conn.release();
        
        if (shoe.length === 0) {
            return res.status(404).json({ success: false, error: 'Shoe not found' });
        }
        
        res.json({ 
            success: true, 
            data: { ...shoe[0], components }, 
            message: 'Shoe details retrieved successfully' 
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// ✅ CORRECT: POST create new shoe
app.post('/api/shoes', async (req, res) => {
    try {
        const { shoe_name, shoe_type, description } = req.body;
        
        if (!shoe_name || !shoe_type) {
            return res.status(400).json({ success: false, error: 'shoe_name and shoe_type are required' });
        }
        
        const conn = await pool.getConnection();
        const [result] = await conn.query(
            'INSERT INTO shoe_articles (shoe_name, shoe_type, description) VALUES (?, ?, ?)',
            [shoe_name, shoe_type, description || null]
        );
        conn.release();
        
        res.status(201).json({ 
            success: true, 
            data: { shoe_article_id: result.insertId, shoe_name, shoe_type },
            message: 'Shoe created successfully' 
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// PUT update shoe
app.put('/api/shoes/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { shoe_name, shoe_type, description } = req.body;
        
        const conn = await pool.getConnection();
        await conn.query(
            'UPDATE shoe_articles SET shoe_name = ?, shoe_type = ?, description = ? WHERE shoe_article_id = ?',
            [shoe_name, shoe_type, description, id]
        );
        conn.release();
        
        res.json({ success: true, message: 'Shoe updated successfully' });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// ==================== SHOE COMPONENTS ROUTES ====================

// GET components of a shoe
app.get('/api/shoes/:id/components', async (req, res) => {
    try {
        const { id } = req.params;
        const conn = await pool.getConnection();
        const [components] = await conn.query(
            'SELECT * FROM shoe_components WHERE shoe_article_id = ?',
            [id]
        );
        conn.release();
        
        res.json({ success: true, data: components, message: 'Components retrieved successfully' });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// POST add component to shoe
app.post('/api/components', async (req, res) => {
    try {
        const { shoe_article_id, component_name, unit_of_measurement, quantity_required, stock_level, reorder_level, supplier_name, cost_per_unit } = req.body;
        
        if (!shoe_article_id || !component_name) {
            return res.status(400).json({ success: false, error: 'Required fields missing' });
        }
        
        const conn = await pool.getConnection();
        const [result] = await conn.query(
            'INSERT INTO shoe_components (shoe_article_id, component_name, unit_of_measurement, quantity_required, stock_level, reorder_level, supplier_name, cost_per_unit) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [shoe_article_id, component_name, unit_of_measurement || null, quantity_required || 1, stock_level || 0, reorder_level || 0, supplier_name || null, cost_per_unit || null]
        );
        conn.release();
        
        res.status(201).json({ 
            success: true, 
            data: { component_id: result.insertId },
            message: 'Component added successfully' 
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// PUT update component stock
app.put('/api/components/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { stock_level } = req.body;
        
        if (stock_level === undefined) {
            return res.status(400).json({ success: false, error: 'stock_level is required' });
        }
        
        const conn = await pool.getConnection();
        await conn.query(
            'UPDATE shoe_components SET stock_level = ? WHERE component_id = ?',
            [stock_level, id]
        );
        conn.release();
        
        res.json({ success: true, message: 'Component stock updated successfully' });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// DELETE component
app.delete('/api/components/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const conn = await pool.getConnection();
        await conn.query('DELETE FROM shoe_components WHERE component_id = ?', [id]);
        conn.release();
        
        res.json({ success: true, message: 'Component deleted successfully' });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// ==================== ORDERS ROUTES ====================

// GET all orders with production data
app.get('/api/orders', async (req, res) => {
    try {
        const conn = await pool.getConnection();
        const [orders] = await conn.query(`
            SELECT 
                o.order_id,
                o.order_no,
                o.shoe_article_id,
                s.shoe_name,
                s.shoe_type,
                o.target_pairs,
                COALESCE(SUM(p.pairs_produced), 0) as completed_pairs,
                o.status,
                o.order_date
            FROM orders o
            LEFT JOIN shoe_articles s ON o.shoe_article_id = s.shoe_article_id
            LEFT JOIN production_log p ON o.order_id = p.order_id
            GROUP BY o.order_id, s.shoe_name, s.shoe_type, o.order_no, o.shoe_article_id, o.target_pairs, o.status, o.order_date
            ORDER BY o.order_date DESC
        `);
        conn.release();
        
        res.json({ success: true, data: orders, message: 'Orders retrieved successfully' });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// GET single order
app.get('/api/orders/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const conn = await pool.getConnection();
        const [orders] = await conn.query(`
            SELECT o.*, s.shoe_name, s.shoe_type 
            FROM orders o
            LEFT JOIN shoe_articles s ON o.shoe_article_id = s.shoe_article_id
            WHERE o.order_id = ?
        `, [id]);
        conn.release();
        
        if (orders.length === 0) {
            return res.status(404).json({ success: false, error: 'Order not found' });
        }
        
        res.json({ success: true, data: orders[0], message: 'Order retrieved successfully' });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// POST create new order
app.post('/api/orders', async (req, res) => {
    try {
        const { order_no, shoe_article_id, target_pairs } = req.body;
        
        if (!order_no || !shoe_article_id || !target_pairs) {
            return res.status(400).json({ success: false, error: 'Required fields missing' });
        }
        
        const conn = await pool.getConnection();
        const [result] = await conn.query(
            'INSERT INTO orders (order_no, shoe_article_id, target_pairs, status) VALUES (?, ?, ?, ?)',
            [order_no, shoe_article_id, target_pairs, 'pending']
        );
        conn.release();
        
        res.status(201).json({ 
            success: true, 
            data: { order_id: result.insertId, order_no, shoe_article_id, target_pairs },
            message: 'Order created successfully' 
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// PUT update order
app.put('/api/orders/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        
        const conn = await pool.getConnection();
        await conn.query(
            'UPDATE orders SET status = ? WHERE order_id = ?',
            [status, id]
        );
        conn.release();
        
        res.json({ success: true, message: 'Order updated successfully' });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// ==================== PRODUCTION ROUTES ====================

// GET all production logs
app.get('/api/production', async (req, res) => {
    try {
        const conn = await pool.getConnection();
        const [logs] = await conn.query(`
            SELECT p.*, o.order_no, s.shoe_name 
            FROM production_log p
            JOIN orders o ON p.order_id = o.order_id
            JOIN shoe_articles s ON p.shoe_article_id = s.shoe_article_id
            ORDER BY p.production_date DESC
        `);
        conn.release();
        
        res.json({ success: true, data: logs, message: 'Production logs retrieved successfully' });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// ✅ CORRECT: POST log production WITH AUTO-STATUS UPDATE
app.post('/api/production', async (req, res) => {
    try {
        const { order_id, shoe_article_id, pairs_produced, notes } = req.body;

        console.log('Logging production:', { order_id, shoe_article_id, pairs_produced });

        const conn = await pool.getConnection();

        // Insert production log
        const [result] = await conn.query(
            'INSERT INTO production_log (order_id, shoe_article_id, pairs_produced, production_date, notes) VALUES (?, ?, ?, NOW(), ?)',
            [order_id, shoe_article_id, pairs_produced, notes || '']
        );

        // ✅ GET order target pairs
        const [orderData] = await conn.query(
            'SELECT target_pairs FROM orders WHERE order_id = ?',
            [order_id]
        );

        if (orderData && orderData.length > 0) {
            // ✅ GET total pairs produced so far
            const [prodSum] = await conn.query(
                'SELECT SUM(pairs_produced) as total FROM production_log WHERE order_id = ?',
                [order_id]
            );

            const completedPairs = prodSum[0].total || 0;
            const targetPairs = orderData[0].target_pairs;

            console.log(`Order ${order_id}: ${completedPairs}/${targetPairs} pairs completed`);

            // ✅ UPDATE STATUS BASED ON PROGRESS
            if (completedPairs >= targetPairs) {
                console.log(`✅ ORDER ${order_id}: 100% COMPLETE - Setting status to COMPLETED`);
                await conn.query(
                    'UPDATE orders SET status = ? WHERE order_id = ?',
                    ['completed', order_id]
                );
            } else if (completedPairs > 0) {
                console.log(`⚠️ ORDER ${order_id}: PARTIAL - Setting status to IN-PROGRESS`);
                await conn.query(
                    'UPDATE orders SET status = ? WHERE order_id = ?',
                    ['in-progress', order_id]
                );
            }
        }

        conn.release();

        res.json({
            success: true,
            message: 'Production logged successfully and order status updated'
        });

    } catch (error) {
        console.error('Error logging production:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// GET production history of an order
app.get('/api/orders/:id/production', async (req, res) => {
    try {
        const { id } = req.params;
        const conn = await pool.getConnection();
        const [logs] = await conn.query(
            'SELECT * FROM production_log WHERE order_id = ? ORDER BY logged_date DESC',
            [id]
        );
        conn.release();
        
        res.json({ success: true, data: logs, message: 'Production history retrieved successfully' });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// ==================== INVENTORY ROUTES ====================

// GET all inventory transactions
app.get('/api/inventory/transactions', async (req, res) => {
    try {
        const conn = await pool.getConnection();
        const [transactions] = await conn.query(`
            SELECT it.*, sc.component_name
            FROM inventory_transactions it
            JOIN shoe_components sc ON it.component_id = sc.component_id
            ORDER BY it.transaction_date DESC
        `);
        conn.release();
        
        res.json({ success: true, data: transactions, message: 'Inventory transactions retrieved successfully' });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// POST add inventory transaction
app.post('/api/inventory/transactions', async (req, res) => {
    try {
        const { component_id, transaction_type, quantity_changed, reason, notes } = req.body;
        
        if (!component_id || !transaction_type || !quantity_changed) {
            return res.status(400).json({ success: false, error: 'Required fields missing' });
        }
        
        const conn = await pool.getConnection();
        const [result] = await conn.query(
            'INSERT INTO inventory_transactions (component_id, transaction_type, quantity_changed, reason, notes) VALUES (?, ?, ?, ?, ?)',
            [component_id, transaction_type, quantity_changed, reason || null, notes || null]
        );
        
        // Update component stock level
        if (transaction_type === 'add') {
            await conn.query(
                'UPDATE shoe_components SET stock_level = stock_level + ? WHERE component_id = ?',
                [quantity_changed, component_id]
            );
        } else if (transaction_type === 'remove') {
            await conn.query(
                'UPDATE shoe_components SET stock_level = stock_level - ? WHERE component_id = ?',
                [quantity_changed, component_id]
            );
        }
        
        conn.release();
        
        res.status(201).json({ 
            success: true, 
            data: { transaction_id: result.insertId },
            message: 'Inventory transaction recorded successfully' 
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// ==================== DASHBOARD ROUTES ====================

// GET dashboard summary
app.get('/api/dashboard/summary', async (req, res) => {
    try {
        const conn = await pool.getConnection();
        
        const [summary] = await conn.query(`
            SELECT 
                COUNT(DISTINCT o.order_id) as totalOrders,
                SUM(CASE WHEN o.status = 'completed' THEN 1 ELSE 0 END) as completedOrders,
                SUM(o.target_pairs) as totalPairsToMake,
                COALESCE(SUM(CASE WHEN o.status = 'completed' THEN o.target_pairs ELSE 0 END), 0) as totalPairsCompleted,
                SUM(CASE WHEN o.status = 'pending' THEN o.target_pairs ELSE 0 END) as pendingPairs
            FROM orders o
        `);
        
        conn.release();
        
        res.json({ 
            success: true, 
            data: summary[0],
            message: 'Dashboard summary retrieved successfully' 
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// GET low stock items
app.get('/api/dashboard/low-stock', async (req, res) => {
    try {
        const conn = await pool.getConnection();
        const [lowStock] = await conn.query(`
            SELECT sc.*, s.shoe_name 
            FROM shoe_components sc
            JOIN shoe_articles s ON sc.shoe_article_id = s.shoe_article_id
            WHERE sc.stock_level <= sc.reorder_level
            ORDER BY sc.stock_level ASC
        `);
        conn.release();
        
        res.json({ success: true, data: lowStock, message: 'Low stock items retrieved successfully' });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// ==================== ERROR HANDLING ====================

// 404 handler
app.use((req, res) => {
    res.status(404).json({ success: false, error: 'Route not found' });
});

// Error handler
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ success: false, error: 'Internal server error', message: err.message });
});

// ==================== START SERVER ====================

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`✅ Database connected and ready`);
    console.log(`📚 API Endpoints Available`);
});