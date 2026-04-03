// Generate unique bill/invoice number
const generateNumber = (prefix) => {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    return `${prefix}${timestamp}${random}`;
};

// Calculate GST amount
const calculateGST = (amount, gstRate) => {
    return (amount * gstRate) / 100;
};

// Calculate total with GST
const calculateTotalWithGST = (amount, gstRate) => {
    const gstAmount = calculateGST(amount, gstRate);
    return amount + gstAmount;
};

// Validate GST number format (basic validation)
const validateGSTNumber = (gstNumber) => {
    const gstRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
    return gstRegex.test(gstNumber);
};

// Validate email format
const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
};

module.exports = {
    generateNumber,
    calculateGST,
    calculateTotalWithGST,
    validateGSTNumber,
    validateEmail
};

