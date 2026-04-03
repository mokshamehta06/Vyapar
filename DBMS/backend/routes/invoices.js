const express = require('express');
const router = express.Router();
const { pool } = require('../config/database');
const { verifyToken, verifySupplier } = require('../middleware/auth');
const { generateNumber } = require('../utils/helpers');

// Get all invoices for supplier
router.get('/', verifyToken, verifySupplier, async (req, res) => {
    try {
        const supplierId = req.user.id;

        const [invoices] = await pool.query(
            `SELECT i.*, s.shop_name as customer_name, s.email as customer_email 
             FROM invoices i 
             JOIN shopkeepers s ON i.customer_id = s.id 
             WHERE i.supplier_id = ? 
             ORDER BY i.created_at DESC`,
            [supplierId]
        );

        res.json({
            success: true,
            data: invoices
        });
    } catch (error) {
        console.error('Get invoices error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching invoices'
        });
    }
});

// Get single invoice with items
router.get('/:id', verifyToken, verifySupplier, async (req, res) => {
    try {
        const supplierId = req.user.id;
        const invoiceId = req.params.id;

        // Get invoice details
        const [invoices] = await pool.query(
            `SELECT i.*, s.shop_name as customer_name, s.email as customer_email, 
                    s.username as customer_username, s.gst_number as customer_gst
             FROM invoices i 
             JOIN shopkeepers s ON i.customer_id = s.id 
             WHERE i.id = ? AND i.supplier_id = ?`,
            [invoiceId, supplierId]
        );

        if (invoices.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Invoice not found'
            });
        }

        // Get invoice items
        const [items] = await pool.query(
            'SELECT * FROM invoice_items WHERE invoice_id = ?',
            [invoiceId]
        );

        res.json({
            success: true,
            data: {
                ...invoices[0],
                items
            }
        });
    } catch (error) {
        console.error('Get invoice error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching invoice'
        });
    }
});

// Get all shopkeepers (customers for supplier)
router.get('/customers/all', verifyToken, verifySupplier, async (req, res) => {
    try {
        const [shopkeepers] = await pool.query(
            'SELECT id, shop_name as name, username, email, gst_number FROM shopkeepers ORDER BY shop_name'
        );

        res.json({
            success: true,
            data: shopkeepers
        });
    } catch (error) {
        console.error('Get customers error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching customers'
        });
    }
});

// Create new invoice
router.post('/', verifyToken, verifySupplier, async (req, res) => {
    const connection = await pool.getConnection();
    
    try {
        const supplierId = req.user.id;
        const { customerId, invoiceDate, dueDate, items, discountPercent, notes } = req.body;

        // Validation
        if (!customerId || !invoiceDate || !dueDate || !items || items.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Customer, dates, and items are required'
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

        // Generate invoice number
        const invoiceNumber = generateNumber('INV');

        // Insert invoice
        const [invoiceResult] = await connection.query(
            `INSERT INTO invoices (invoice_number, supplier_id, customer_id, invoice_date, due_date, 
                                  subtotal, gst_amount, discount_percent, discount_amount, total_amount, 
                                  paid_amount, status, notes) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 'pending', ?)`,
            [invoiceNumber, supplierId, customerId, invoiceDate, dueDate, subtotal, totalGst, 
             discountPercent || 0, discountAmount, totalAmount, notes || null]
        );

        const invoiceId = invoiceResult.insertId;

        // Insert invoice items
        for (const item of processedItems) {
            await connection.query(
                `INSERT INTO invoice_items (invoice_id, product_id, product_name, quantity, price, gst_rate, gst_amount, total) 
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
                [invoiceId, item.productId, item.productName, item.quantity, item.price, 
                 item.gstRate, item.gstAmount, item.total]
            );
        }

        await connection.commit();

        res.status(201).json({
            success: true,
            message: 'Invoice created successfully',
            data: {
                id: invoiceId,
                invoiceNumber,
                totalAmount
            }
        });
    } catch (error) {
        await connection.rollback();
        console.error('Create invoice error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while creating invoice'
        });
    } finally {
        connection.release();
    }
});

module.exports = router;

