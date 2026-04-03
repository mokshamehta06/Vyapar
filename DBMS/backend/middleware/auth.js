const jwt = require('jsonwebtoken');

// Verify JWT token
const verifyToken = (req, res, next) => {
    const token = req.headers['authorization']?.split(' ')[1]; // Bearer TOKEN

    if (!token) {
        return res.status(401).json({
            success: false,
            message: 'Access denied. No token provided.'
        });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        next();
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: 'Invalid token.'
        });
    }
};

// Verify shopkeeper role
const verifyShopkeeper = (req, res, next) => {
    if (req.user.role !== 'shopkeeper') {
        return res.status(403).json({
            success: false,
            message: 'Access denied. Shopkeeper role required.'
        });
    }
    next();
};

// Verify supplier role
const verifySupplier = (req, res, next) => {
    if (req.user.role !== 'supplier') {
        return res.status(403).json({
            success: false,
            message: 'Access denied. Supplier role required.'
        });
    }
    next();
};

module.exports = {
    verifyToken,
    verifyShopkeeper,
    verifySupplier
};

