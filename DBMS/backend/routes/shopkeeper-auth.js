const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/database');
const { validateGSTNumber, validateEmail } = require('../utils/helpers');

// Shopkeeper Signup
router.post('/signup', async (req, res) => {
    try {
        const { shopName, username, email, gstNumber, password } = req.body;

        // Validation
        if (!shopName || !username || !email || !gstNumber || !password) {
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
            'SELECT * FROM shopkeepers WHERE username = ? OR email = ? OR gst_number = ?',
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

        // Insert new shopkeeper
        const [result] = await pool.query(
            'INSERT INTO shopkeepers (shop_name, username, email, gst_number, password) VALUES (?, ?, ?, ?, ?)',
            [shopName, username, email, gstNumber, hashedPassword]
        );

        res.status(201).json({
            success: true,
            message: 'Shopkeeper registered successfully',
            data: {
                id: result.insertId,
                username,
                email,
                shopName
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

// Shopkeeper Login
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

        // Find shopkeeper
        const [shopkeepers] = await pool.query(
            'SELECT * FROM shopkeepers WHERE username = ?',
            [username]
        );

        if (shopkeepers.length === 0) {
            return res.status(401).json({
                success: false,
                message: 'Invalid username or password'
            });
        }

        const shopkeeper = shopkeepers[0];

        // Verify password
        const isPasswordValid = await bcrypt.compare(password, shopkeeper.password);

        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: 'Invalid username or password'
            });
        }

        // Generate JWT token
        const token = jwt.sign(
            {
                id: shopkeeper.id,
                username: shopkeeper.username,
                role: 'shopkeeper'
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
                    id: shopkeeper.id,
                    username: shopkeeper.username,
                    email: shopkeeper.email,
                    shopName: shopkeeper.shop_name,
                    gstNumber: shopkeeper.gst_number,
                    role: 'shopkeeper'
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

