const express = require('express');
const router = express.Router();
const { pool } = require('../config/database');
const { verifyToken, verifyShopkeeper } = require('../middleware/auth');
const { generateNumber } = require('../utils/helpers');

// Get all bills for shopkeeper
router.get('/', verifyToken, verifyShopkeeper, async (req, res) => {
    try {
        const shopkeeperId = req.user.id;

        const [bills] = await pool.query(
            `SELECT b.*, c.name as customer_name, c.email as customer_email 
             FROM bills b 
             JOIN customers c ON b.customer_id = c.id 
             WHERE b.shopkeeper_id = ? 
             ORDER BY b.created_at DESC`,
            [shopkeeperId]
        );

        res.json({
            success: true,
            data: bills
        });
    } catch (error) {
        console.error('Get bills error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching bills'
        });
    }
});

// Get single bill with items
router.get('/:id', verifyToken, verifyShopkeeper, async (req, res) => {
    try {
        const shopkeeperId = req.user.id;
        const billId = req.params.id;

        // Get bill details
        const [bills] = await pool.query(
            `SELECT b.*, c.name as customer_name, c.email as customer_email, 
                    c.phone as customer_phone, c.gst_number as customer_gst, c.address as customer_address
             FROM bills b 
             JOIN customers c ON b.customer_id = c.id 
             WHERE b.id = ? AND b.shopkeeper_id = ?`,
            [billId, shopkeeperId]
        );

        if (bills.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Bill not found'
            });
        }

        // Get bill items
        const [items] = await pool.query(
            'SELECT * FROM bill_items WHERE bill_id = ?',
            [billId]
        );

        res.json({
            success: true,
            data: {
                ...bills[0],
                items
            }
        });
    } catch (error) {
        console.error('Get bill error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching bill'
        });
    }
});

// Create new bill
router.post('/', verifyToken, verifyShopkeeper, async (req, res) => {
    const connection = await pool.getConnection();
    
    try {
        const shopkeeperId = req.user.id;
        const { customerId, billDate, items, discountPercent } = req.body;

        // Validation
        if (!customerId || !billDate || !items || items.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Customer, date, and items are required'
            });
        }

        await connection.beginTransaction();

        // Calculate totals
        let subtotal = 0;
        let totalGst = 0;

        const processedItems = [];

        for (const item of items) {
            const itemSubtotal = item.price * item.quantity;
            const itemGst = (itemSubtotal * item.gstRate) / 100;
            const itemTotal = itemSubtotal + itemGst;

            subtotal += itemSubtotal;
            totalGst += itemGst;

            processedItems.push({
                ...item,
                gstAmount: itemGst,
                total: itemTotal
            });
        }

        const discountAmount = (subtotal * (discountPercent || 0)) / 100;
        const totalAmount = subtotal + totalGst - discountAmount;

        // Generate bill number
        const billNumber = generateNumber('BILL');

        // Insert bill
        const [billResult] = await connection.query(
            `INSERT INTO bills (bill_number, shopkeeper_id, customer_id, bill_date, subtotal, 
                               gst_amount, discount_percent, discount_amount, total_amount) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [billNumber, shopkeeperId, customerId, billDate, subtotal, totalGst, 
             discountPercent || 0, discountAmount, totalAmount]
        );

        const billId = billResult.insertId;

        // Insert bill items and update inventory
        for (const item of processedItems) {
            await connection.query(
                `INSERT INTO bill_items (bill_id, product_id, product_name, quantity, price, gst_rate, gst_amount, total) 
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
                [billId, item.productId, item.productName, item.quantity, item.price, 
                 item.gstRate, item.gstAmount, item.total]
            );

            // Update product quantity
            await connection.query(
                'UPDATE products SET quantity = quantity - ? WHERE id = ? AND shopkeeper_id = ?',
                [item.quantity, item.productId, shopkeeperId]
            );
        }

        await connection.commit();

        // Get customer details for response
        const [customers] = await connection.query(
            'SELECT name FROM customers WHERE id = ?',
            [customerId]
        );

        res.status(201).json({
            success: true,
            message: 'Bill created successfully',
            data: {
                id: billId,
                bill_number: billNumber,
                customer_name: customers[0]?.name || 'Unknown',
                bill_date: billDate,
                subtotal: subtotal,
                gst_amount: totalGst,
                discount_percent: discountPercent || 0,
                discount_amount: discountAmount,
                total_amount: totalAmount,
                items: processedItems.map(item => ({
                    product_id: item.productId,
                    product_name: item.productName,
                    quantity: item.quantity,
                    price: item.price,
                    gst_rate: item.gstRate,
                    gst_amount: item.gstAmount,
                    total: item.total
                }))
            }
        });
    } catch (error) {
        await connection.rollback();
        console.error('Create bill error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while creating bill'
        });
    } finally {
        connection.release();
    }
});

module.exports = router;

