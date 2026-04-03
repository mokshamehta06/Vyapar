const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/database');
const { validateGSTNumber, validateEmail } = require('../utils/helpers');

// Supplier Signup
router.post('/signup', async (req, res) => {
    try {
        const { companyName, username, email, gstNumber, password } = req.body;

        // Validation
        if (!companyName || !username || !email || !gstNumber || !password) {
            return res.status(400).json({
                success: false,
                message: 'All fields are required'
            });
        }

        if (!validateEmail(email)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid email format'
            });
        }

        if (!validateGSTNumber(gstNumber)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid GST number format'
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                success: false,
                message: 'Password must be at least 6 characters'
            });
        }

        // Check if user already exists
        const [existingUsers] = await pool.query(
            'SELECT * FROM suppliers WHERE username = ? OR email = ? OR gst_number = ?',
            [username, email, gstNumber]
        );

        if (existingUsers.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'Username, email, or GST number already exists'
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Insert new supplier
        const [result] = await pool.query(
            'INSERT INTO suppliers (company_name, username, email, gst_number, password) VALUES (?, ?, ?, ?, ?)',
            [companyName, username, email, gstNumber, hashedPassword]
        );

        res.status(201).json({
            success: true,
            message: 'Supplier registered successfully',
            data: {
                id: result.insertId,
                username,
                email,
                companyName
            }
        });
    } catch (error) {
        console.error('Signup error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error during signup'
        });
    }
});

// Supplier Login
router.post('/login', async (req, res) => {
    try {
        const { username, password } = req.body;

        // Validation
        if (!username || !password) {
            return res.status(400).json({
                success: false,
                message: 'Username and password are required'
            });
        }

        // Find supplier
        const [suppliers] = await pool.query(
            'SELECT * FROM suppliers WHERE username = ?',
            [username]
        );

        if (suppliers.length === 0) {
            return res.status(401).json({
                success: false,
                message: 'Invalid username or password'
            });
        }

        const supplier = suppliers[0];

        // Verify password
        const isPasswordValid = await bcrypt.compare(password, supplier.password);

        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: 'Invalid username or password'
            });
        }

        // Generate JWT token
        const token = jwt.sign(
            {
                id: supplier.id,
                username: supplier.username,
                role: 'supplier'
            },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRE || '7d' }
        );

        res.json({
            success: true,
            message: 'Login successful',
            data: {
                token,
                user: {
                    id: supplier.id,
                    username: supplier.username,
                    email: supplier.email,
                    companyName: supplier.company_name,
                    gstNumber: supplier.gst_number,
                    role: 'supplier'
                }
            }
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error during login'
        });
    }
});

module.exports = router;