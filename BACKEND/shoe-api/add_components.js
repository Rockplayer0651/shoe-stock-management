const mysql = require('mysql2/promise');

async function addSampleComponents() {
    const connection = await mysql.createConnection({
        host: 'localhost',
        port: 3306,
        user: 'root',
        password: 'Qaz@0651',
        database: 'shoe_stock_management'
    });

    try {
        console.log('Connected to database');

        // Sample components for each shoe
        const components = [
            // Premium Black Formal (ID: 2)
            { shoe_article_id: 2, component_name: 'Leather Upper', unit_of_measurement: 'sq_ft', quantity_required: 2.5, stock_level: 15, reorder_level: 10, supplier_name: 'Leather Co', cost_per_unit: 25.00 },
            { shoe_article_id: 2, component_name: 'Rubber Sole', unit_of_measurement: 'pairs', quantity_required: 1, stock_level: 8, reorder_level: 5, supplier_name: 'Sole Supplies', cost_per_unit: 15.00 },
            { shoe_article_id: 2, component_name: 'Laces', unit_of_measurement: 'pairs', quantity_required: 1, stock_level: 50, reorder_level: 20, supplier_name: 'Lace World', cost_per_unit: 2.00 },
            { shoe_article_id: 2, component_name: 'Insole', unit_of_measurement: 'pairs', quantity_required: 1, stock_level: 12, reorder_level: 8, supplier_name: 'Comfort Co', cost_per_unit: 8.00 },

            // Casual Running Sneaker (ID: 3)
            { shoe_article_id: 3, component_name: 'Mesh Upper', unit_of_measurement: 'sq_ft', quantity_required: 3.0, stock_level: 25, reorder_level: 15, supplier_name: 'Sport Materials', cost_per_unit: 12.00 },
            { shoe_article_id: 3, component_name: 'EVA Sole', unit_of_measurement: 'pairs', quantity_required: 1, stock_level: 20, reorder_level: 10, supplier_name: 'Sole Supplies', cost_per_unit: 18.00 },
            { shoe_article_id: 3, component_name: 'Athletic Laces', unit_of_measurement: 'pairs', quantity_required: 1, stock_level: 40, reorder_level: 15, supplier_name: 'Sport Laces', cost_per_unit: 3.00 },
            { shoe_article_id: 3, component_name: 'Gel Insole', unit_of_measurement: 'pairs', quantity_required: 1, stock_level: 18, reorder_level: 10, supplier_name: 'Comfort Co', cost_per_unit: 12.00 },

            // White Casual Sneaker (ID: 4)
            { shoe_article_id: 4, component_name: 'Canvas Upper', unit_of_measurement: 'sq_ft', quantity_required: 2.8, stock_level: 5, reorder_level: 12, supplier_name: 'Canvas Co', cost_per_unit: 10.00 },
            { shoe_article_id: 4, component_name: 'Vulcanized Sole', unit_of_measurement: 'pairs', quantity_required: 1, stock_level: 6, reorder_level: 8, supplier_name: 'Sole Supplies', cost_per_unit: 14.00 },
            { shoe_article_id: 4, component_name: 'Flat Laces', unit_of_measurement: 'pairs', quantity_required: 1, stock_level: 35, reorder_level: 20, supplier_name: 'Lace World', cost_per_unit: 2.50 },
            { shoe_article_id: 4, component_name: 'Foam Insole', unit_of_measurement: 'pairs', quantity_required: 1, stock_level: 4, reorder_level: 10, supplier_name: 'Comfort Co', cost_per_unit: 6.00 },

            // NAVY RUNNING SHOE (ID: 5)
            { shoe_article_id: 5, component_name: 'Navy Mesh', unit_of_measurement: 'sq_ft', quantity_required: 3.2, stock_level: 18, reorder_level: 15, supplier_name: 'Sport Materials', cost_per_unit: 14.00 },
            { shoe_article_id: 5, component_name: 'Running Sole', unit_of_measurement: 'pairs', quantity_required: 1, stock_level: 22, reorder_level: 12, supplier_name: 'Sole Supplies', cost_per_unit: 20.00 },
            { shoe_article_id: 5, component_name: 'Reflective Laces', unit_of_measurement: 'pairs', quantity_required: 1, stock_level: 28, reorder_level: 15, supplier_name: 'Sport Laces', cost_per_unit: 4.00 },
            { shoe_article_id: 5, component_name: 'Performance Insole', unit_of_measurement: 'pairs', quantity_required: 1, stock_level: 16, reorder_level: 10, supplier_name: 'Comfort Co', cost_per_unit: 15.00 }
        ];

        // Insert components
        for (const comp of components) {
            const [result] = await connection.execute(
                `INSERT INTO shoe_components 
                (shoe_article_id, component_name, unit_of_measurement, quantity_required, stock_level, reorder_level, supplier_name, cost_per_unit) 
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
                [comp.shoe_article_id, comp.component_name, comp.unit_of_measurement, comp.quantity_required, 
                 comp.stock_level, comp.reorder_level, comp.supplier_name, comp.cost_per_unit]
            );
            console.log(`Added component: ${comp.component_name} (ID: ${result.insertId})`);
        }

        // Add some sample inventory transactions
        const transactions = [
            { component_id: 1, transaction_type: 'add', quantity_changed: 50, reason: 'Initial stock', notes: 'Opening inventory' },
            { component_id: 2, transaction_type: 'add', quantity_changed: 30, reason: 'Initial stock', notes: 'Opening inventory' },
            { component_id: 9, transaction_type: 'remove', quantity_changed: 5, reason: 'Production', notes: 'Used for order ORD-001' },
            { component_id: 10, transaction_type: 'add', quantity_changed: 20, reason: 'New shipment', notes: 'Received from supplier' }
        ];

        for (const trans of transactions) {
            const [result] = await connection.execute(
                `INSERT INTO inventory_transactions 
                (component_id, transaction_type, quantity_changed, reason, notes) 
                VALUES (?, ?, ?, ?, ?)`,
                [trans.component_id, trans.transaction_type, trans.quantity_changed, trans.reason, trans.notes]
            );
            console.log(`Added transaction: ${trans.transaction_type} ${trans.quantity_changed} units (ID: ${result.insertId})`);
        }

        console.log('Sample components and transactions added successfully!');
        
    } catch (error) {
        console.error('Error:', error.message);
    } finally {
        await connection.end();
    }
}

addSampleComponents();
