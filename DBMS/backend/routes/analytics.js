const express = require('express');
const router = express.Router();
const { pool } = require('../config/database');
const { verifyToken, verifyShopkeeper, verifySupplier } = require('../middleware/auth');

// ============ SHOPKEEPER ANALYTICS ============

// Get shopkeeper dashboard stats
router.get('/shopkeeper/dashboard', verifyToken, verifyShopkeeper, async (req, res) => {
    try {
        const shopkeeperId = req.user.id;

        // Total customers
        const [customerCount] = await pool.query(
            'SELECT COUNT(*) as count FROM customers WHERE shopkeeper_id = ?',
            [shopkeeperId]
        );

        // Total products
        const [productCount] = await pool.query(
            'SELECT COUNT(*) as count FROM products WHERE shopkeeper_id = ?',
            [shopkeeperId]
        );

        // Total bills
        const [billCount] = await pool.query(
            'SELECT COUNT(*) as count FROM bills WHERE shopkeeper_id = ?',
            [shopkeeperId]
        );

        // Total revenue
        const [revenue] = await pool.query(
            'SELECT COALESCE(SUM(total_amount), 0) as total FROM bills WHERE shopkeeper_id = ?',
            [shopkeeperId]
        );

        res.json({
            success: true,
            data: {
                totalCustomers: customerCount[0].count,
                totalProducts: productCount[0].count,
                totalBills: billCount[0].count,
                totalRevenue: revenue[0].total
            }
        });
    } catch (error) {
        console.error('Get shopkeeper dashboard error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching dashboard stats'
        });
    }
});

// Get shopkeeper sales analytics
router.get('/shopkeeper/sales', verifyToken, verifyShopkeeper, async (req, res) => {
    try {
        const shopkeeperId = req.user.id;
        const { fromDate, toDate } = req.query;

        let query = `
            SELECT 
                DATE(bill_date) as date,
                COUNT(*) as bill_count,
                SUM(subtotal) as subtotal,
                SUM(gst_amount) as gst_amount,
                SUM(discount_amount) as discount_amount,
                SUM(total_amount) as total_amount
            FROM bills 
            WHERE shopkeeper_id = ?
        `;

        const params = [shopkeeperId];

        if (fromDate && toDate) {
            query += ' AND bill_date BETWEEN ? AND ?';
            params.push(fromDate, toDate);
        }

        query += ' GROUP BY DATE(bill_date) ORDER BY date DESC';

        const [sales] = await pool.query(query, params);

        // Calculate totals
        const totals = sales.reduce((acc, row) => ({
            totalBills: acc.totalBills + row.bill_count,
            totalSubtotal: acc.totalSubtotal + parseFloat(row.subtotal),
            totalGst: acc.totalGst + parseFloat(row.gst_amount),
            totalDiscount: acc.totalDiscount + parseFloat(row.discount_amount),
            totalRevenue: acc.totalRevenue + parseFloat(row.total_amount)
        }), {
            totalBills: 0,
            totalSubtotal: 0,
            totalGst: 0,
            totalDiscount: 0,
            totalRevenue: 0
        });

        res.json({
            success: true,
            data: {
                sales,
                summary: totals
            }
        });
    } catch (error) {
        console.error('Get sales analytics error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching sales analytics'
        });
    }
});

// ============ SUPPLIER ANALYTICS ============

// Get supplier dashboard stats
router.get('/supplier/dashboard', verifyToken, verifySupplier, async (req, res) => {
    try {
        const supplierId = req.user.id;

        // Total products
        const [productCount] = await pool.query(
            'SELECT COUNT(*) as count FROM supplier_products WHERE supplier_id = ?',
            [supplierId]
        );

        // Total invoices
        const [invoiceCount] = await pool.query(
            'SELECT COUNT(*) as count FROM invoices WHERE supplier_id = ?',
            [supplierId]
        );

        // Total revenue
        const [revenue] = await pool.query(
            'SELECT COALESCE(SUM(total_amount), 0) as total FROM invoices WHERE supplier_id = ?',
            [supplierId]
        );

        // Total pending amount
        const [pending] = await pool.query(
            'SELECT COALESCE(SUM(total_amount - paid_amount), 0) as total FROM invoices WHERE supplier_id = ? AND status != "paid"',
            [supplierId]
        );

        // Total paid amount
        const [paid] = await pool.query(
            'SELECT COALESCE(SUM(paid_amount), 0) as total FROM invoices WHERE supplier_id = ?',
            [supplierId]
        );

        res.json({
            success: true,
            data: {
                totalProducts: productCount[0].count,
                totalInvoices: invoiceCount[0].count,
                totalRevenue: revenue[0].total,
                totalPending: pending[0].total,
                totalPaid: paid[0].total
            }
        });
    } catch (error) {
        console.error('Get supplier dashboard error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching dashboard stats'
        });
    }
});

module.exports = router;

