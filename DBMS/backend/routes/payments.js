const express = require('express');
const router = express.Router();
const { pool } = require('../config/database');
const { verifyToken, verifySupplier } = require('../middleware/auth');

// Get all payments for an invoice
router.get('/invoice/:invoiceId', verifyToken, verifySupplier, async (req, res) => {
    try {
        const supplierId = req.user.id;
        const invoiceId = req.params.invoiceId;

        // Verify invoice belongs to supplier
        const [invoices] = await pool.query(
            'SELECT * FROM invoices WHERE id = ? AND supplier_id = ?',
            [invoiceId, supplierId]
        );

        if (invoices.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Invoice not found'
            });
        }

        const [payments] = await pool.query(
            'SELECT * FROM payments WHERE invoice_id = ? ORDER BY payment_date DESC',
            [invoiceId]
        );

        res.json({
            success: true,
            data: payments
        });
    } catch (error) {
        console.error('Get payments error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching payments'
        });
    }
});

// Get payment tracking (all invoices with payment status)
router.get('/tracking', verifyToken, verifySupplier, async (req, res) => {
    try {
        const supplierId = req.user.id;

        const [invoices] = await pool.query(
            `SELECT i.id, i.invoice_number, i.invoice_date, i.due_date, i.total_amount, 
                    i.paid_amount, i.status, s.shop_name as customer_name
             FROM invoices i
             JOIN shopkeepers s ON i.customer_id = s.id
             WHERE i.supplier_id = ?
             ORDER BY i.invoice_date DESC`,
            [supplierId]
        );

        const trackingData = invoices.map(invoice => ({
            ...invoice,
            pending_amount: invoice.total_amount - invoice.paid_amount
        }));

        res.json({
            success: true,
            data: trackingData
        });
    } catch (error) {
        console.error('Get payment tracking error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching payment tracking'
        });
    }
});

// Add payment to invoice
router.post('/', verifyToken, verifySupplier, async (req, res) => {
    const connection = await pool.getConnection();
    
    try {
        const supplierId = req.user.id;
        const { invoiceId, amount, paymentDate, paymentMethod, referenceNumber, notes } = req.body;

        // Validation
        if (!invoiceId || !amount || !paymentDate) {
            return res.status(400).json({
                success: false,
                message: 'Invoice ID, amount, and payment date are required'
            });
        }

        await connection.beginTransaction();

        // Verify invoice belongs to supplier
        const [invoices] = await connection.query(
            'SELECT * FROM invoices WHERE id = ? AND supplier_id = ?',
            [invoiceId, supplierId]
        );

        if (invoices.length === 0) {
            await connection.rollback();
            return res.status(404).json({
                success: false,
                message: 'Invoice not found'
            });
        }

        const invoice = invoices[0];

        // Check if payment amount is valid
        const remainingAmount = invoice.total_amount - invoice.paid_amount;
        if (amount > remainingAmount) {
            await connection.rollback();
            return res.status(400).json({
                success: false,
                message: `Payment amount exceeds remaining balance of ${remainingAmount}`
            });
        }

        // Insert payment
        const [paymentResult] = await connection.query(
            `INSERT INTO payments (invoice_id, amount, payment_date, payment_method, reference_number, notes) 
             VALUES (?, ?, ?, ?, ?, ?)`,
            [invoiceId, amount, paymentDate, paymentMethod || 'cash', referenceNumber || null, notes || null]
        );

        // Update invoice paid amount
        const newPaidAmount = parseFloat(invoice.paid_amount) + parseFloat(amount);
        let newStatus = 'partial';
        
        if (newPaidAmount >= invoice.total_amount) {
            newStatus = 'paid';
        }

        await connection.query(
            'UPDATE invoices SET paid_amount = ?, status = ? WHERE id = ?',
            [newPaidAmount, newStatus, invoiceId]
        );

        await connection.commit();

        res.status(201).json({
            success: true,
            message: 'Payment recorded successfully',
            data: {
                id: paymentResult.insertId,
                invoiceId,
                amount,
                newPaidAmount,
                status: newStatus
            }
        });
    } catch (error) {
        await connection.rollback();
        console.error('Add payment error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while recording payment'
        });
    } finally {
        connection.release();
    }
});

module.exports = router;

