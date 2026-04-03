const express = require('express');
const router = express.Router();
const { pool } = require('../config/database');
const { verifyToken, verifyShopkeeper } = require('../middleware/auth');

// Get all customers for a shopkeeper
router.get('/', verifyToken, verifyShopkeeper, async (req, res) => {
    try {
        const shopkeeperId = req.user.id;

        const [customers] = await pool.query(
            'SELECT * FROM customers WHERE shopkeeper_id = ? ORDER BY created_at DESC',
            [shopkeeperId]
        );

        res.json({
            success: true,
            data: customers
        });
    } catch (error) {
        console.error('Get customers error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching customers'
        });
    }
});

// Get single customer
router.get('/:id', verifyToken, verifyShopkeeper, async (req, res) => {
    try {
        const shopkeeperId = req.user.id;
        const customerId = req.params.id;

        const [customers] = await pool.query(
            'SELECT * FROM customers WHERE id = ? AND shopkeeper_id = ?',
            [customerId, shopkeeperId]
        );

        if (customers.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Customer not found'
            });
        }

        res.json({
            success: true,
            data: customers[0]
        });
    } catch (error) {
        console.error('Get customer error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching customer'
        });
    }
});

// Add new customer
router.post('/', verifyToken, verifyShopkeeper, async (req, res) => {
    try {
        const shopkeeperId = req.user.id;
        const { name, email, phone, gstNumber, address } = req.body;

        // Validation
        if (!name) {
            return res.status(400).json({
                success: false,
                message: 'Customer name is required'
            });
        }

        const [result] = await pool.query(
            'INSERT INTO customers (shopkeeper_id, name, email, phone, gst_number, address) VALUES (?, ?, ?, ?, ?, ?)',
            [shopkeeperId, name, email || null, phone || null, gstNumber || null, address || null]
        );

        res.status(201).json({
            success: true,
            message: 'Customer added successfully',
            data: {
                id: result.insertId,
                name,
                email,
                phone,
                gstNumber,
                address
            }
        });
    } catch (error) {
        console.error('Add customer error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while adding customer'
        });
    }
});

// Update customer
router.put('/:id', verifyToken, verifyShopkeeper, async (req, res) => {
    try {
        const shopkeeperId = req.user.id;
        const customerId = req.params.id;
        const { name, email, phone, gstNumber, address } = req.body;

        // Check if customer exists and belongs to shopkeeper
        const [existing] = await pool.query(
            'SELECT * FROM customers WHERE id = ? AND shopkeeper_id = ?',
            [customerId, shopkeeperId]
        );

        if (existing.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Customer not found'
            });
        }

        await pool.query(
            'UPDATE customers SET name = ?, email = ?, phone = ?, gst_number = ?, address = ? WHERE id = ?',
            [name, email || null, phone || null, gstNumber || null, address || null, customerId]
        );

        res.json({
            success: true,
            message: 'Customer updated successfully'
        });
    } catch (error) {
        console.error('Update customer error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while updating customer'
        });
    }
});

// Delete customer
router.delete('/:id', verifyToken, verifyShopkeeper, async (req, res) => {
    try {
        const shopkeeperId = req.user.id;
        const customerId = req.params.id;

        const [result] = await pool.query(
            'DELETE FROM customers WHERE id = ? AND shopkeeper_id = ?',
            [customerId, shopkeeperId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Customer not found'
            });
        }

        res.json({
            success: true,
            message: 'Customer deleted successfully'
        });
    } catch (error) {
        console.error('Delete customer error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while deleting customer'
        });
    }
});

module.exports = router;

