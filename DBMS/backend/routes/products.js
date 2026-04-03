const express = require('express');
const router = express.Router();
const { pool } = require('../config/database');
const { verifyToken, verifyShopkeeper, verifySupplier } = require('../middleware/auth');

// ============ SHOPKEEPER PRODUCT ROUTES ============

// Get all products for shopkeeper
router.get('/shopkeeper', verifyToken, verifyShopkeeper, async (req, res) => {
    try {
        const shopkeeperId = req.user.id;

        const [products] = await pool.query(
            'SELECT * FROM products WHERE shopkeeper_id = ? ORDER BY created_at DESC',
            [shopkeeperId]
        );

        res.json({
            success: true,
            data: products
        });
    } catch (error) {
        console.error('Get products error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching products'
        });
    }
});

// Add product for shopkeeper
router.post('/shopkeeper', verifyToken, verifyShopkeeper, async (req, res) => {
    try {
        const shopkeeperId = req.user.id;
        const { name, price, quantity, gstRate } = req.body;

        // Validation
        if (!name || price === undefined || price === null || quantity === undefined || quantity === null || gstRate === undefined || gstRate === null) {
            return res.status(400).json({
                success: false,
                message: 'All fields are required (name, price, quantity, gstRate)'
            });
        }

        const [result] = await pool.query(
            'INSERT INTO products (shopkeeper_id, name, price, quantity, gst_rate) VALUES (?, ?, ?, ?, ?)',
            [shopkeeperId, name, price, quantity, gstRate]
        );

        res.status(201).json({
            success: true,
            message: 'Product added successfully',
            data: {
                id: result.insertId,
                name,
                price,
                quantity,
                gstRate
            }
        });
    } catch (error) {
        console.error('Add product error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while adding product'
        });
    }
});

// Update product for shopkeeper
router.put('/shopkeeper/:id', verifyToken, verifyShopkeeper, async (req, res) => {
    try {
        const shopkeeperId = req.user.id;
        const productId = req.params.id;
        const { name, price, quantity, gstRate } = req.body;

        // Check if product exists
        const [existing] = await pool.query(
            'SELECT * FROM products WHERE id = ? AND shopkeeper_id = ?',
            [productId, shopkeeperId]
        );

        if (existing.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        await pool.query(
            'UPDATE products SET name = ?, price = ?, quantity = ?, gst_rate = ? WHERE id = ?',
            [name, price, quantity, gstRate, productId]
        );

        res.json({
            success: true,
            message: 'Product updated successfully'
        });
    } catch (error) {
        console.error('Update product error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while updating product'
        });
    }
});

// Delete product for shopkeeper
router.delete('/shopkeeper/:id', verifyToken, verifyShopkeeper, async (req, res) => {
    try {
        const shopkeeperId = req.user.id;
        const productId = req.params.id;

        const [result] = await pool.query(
            'DELETE FROM products WHERE id = ? AND shopkeeper_id = ?',
            [productId, shopkeeperId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        res.json({
            success: true,
            message: 'Product deleted successfully'
        });
    } catch (error) {
        console.error('Delete product error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while deleting product'
        });
    }
});

// ============ SUPPLIER PRODUCT ROUTES ============

// Get all products for supplier
router.get('/supplier', verifyToken, verifySupplier, async (req, res) => {
    try {
        const supplierId = req.user.id;

        const [products] = await pool.query(
            'SELECT * FROM supplier_products WHERE supplier_id = ? ORDER BY created_at DESC',
            [supplierId]
        );

        res.json({
            success: true,
            data: products
        });
    } catch (error) {
        console.error('Get supplier products error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching products'
        });
    }
});

// Add product for supplier
router.post('/supplier', verifyToken, verifySupplier, async (req, res) => {
    try {
        const supplierId = req.user.id;
        const { name, sku, price, gstRate } = req.body;

        // Validation
        if (!name || !price || !gstRate) {
            return res.status(400).json({
                success: false,
                message: 'Name, price, and GST rate are required'
            });
        }

        const [result] = await pool.query(
            'INSERT INTO supplier_products (supplier_id, name, sku, price, gst_rate) VALUES (?, ?, ?, ?, ?)',
            [supplierId, name, sku || null, price, gstRate]
        );

        res.status(201).json({
            success: true,
            message: 'Product added successfully',
            data: {
                id: result.insertId,
                name,
                sku,
                price,
                gstRate
            }
        });
    } catch (error) {
        console.error('Add supplier product error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while adding product'
        });
    }
});

// Delete product for supplier
router.delete('/supplier/:id', verifyToken, verifySupplier, async (req, res) => {
    try {
        const supplierId = req.user.id;
        const productId = req.params.id;

        const [result] = await pool.query(
            'DELETE FROM supplier_products WHERE id = ? AND supplier_id = ?',
            [productId, supplierId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        res.json({
            success: true,
            message: 'Product deleted successfully'
        });
    } catch (error) {
        console.error('Delete supplier product error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while deleting product'
        });
    }
});

module.exports = router;

