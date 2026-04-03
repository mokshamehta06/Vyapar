// API Configuration
const API_BASE_URL = 'http://localhost:5000/api';

const API_ENDPOINTS = {
    // Shopkeeper Auth
    SHOPKEEPER_SIGNUP: `${API_BASE_URL}/shopkeeper/auth/signup`,
    SHOPKEEPER_LOGIN: `${API_BASE_URL}/shopkeeper/auth/login`,
    
    // Supplier Auth
    SUPPLIER_SIGNUP: `${API_BASE_URL}/supplier/auth/signup`,
    SUPPLIER_LOGIN: `${API_BASE_URL}/supplier/auth/login`,
    
    // Customers
    CUSTOMERS: `${API_BASE_URL}/customers`,
    CUSTOMER_BY_ID: (id) => `${API_BASE_URL}/customers/${id}`,
    
    // Products
    SHOPKEEPER_PRODUCTS: `${API_BASE_URL}/products/shopkeeper`,
    SHOPKEEPER_PRODUCT_BY_ID: (id) => `${API_BASE_URL}/products/shopkeeper/${id}`,
    SUPPLIER_PRODUCTS: `${API_BASE_URL}/products/supplier`,
    SUPPLIER_PRODUCT_BY_ID: (id) => `${API_BASE_URL}/products/supplier/${id}`,
    
    // Bills
    BILLS: `${API_BASE_URL}/bills`,
    BILL_BY_ID: (id) => `${API_BASE_URL}/bills/${id}`,
    
    // Invoices
    INVOICES: `${API_BASE_URL}/invoices`,
    INVOICE_BY_ID: (id) => `${API_BASE_URL}/invoices/${id}`,
    INVOICE_CUSTOMERS: `${API_BASE_URL}/invoices/customers/all`,
    
    // Payments
    PAYMENTS: `${API_BASE_URL}/payments`,
    PAYMENT_BY_INVOICE: (invoiceId) => `${API_BASE_URL}/payments/invoice/${invoiceId}`,
    PAYMENT_TRACKING: `${API_BASE_URL}/payments/tracking`,
    
    // Analytics
    SHOPKEEPER_DASHBOARD: `${API_BASE_URL}/analytics/shopkeeper/dashboard`,
    SHOPKEEPER_SALES: `${API_BASE_URL}/analytics/shopkeeper/sales`,
    SUPPLIER_DASHBOARD: `${API_BASE_URL}/analytics/supplier/dashboard`,
};

// Helper function to get auth token
function getAuthToken() {
    return localStorage.getItem('token');
}

// Helper function to make authenticated API calls
async function apiCall(url, options = {}) {
    const token = getAuthToken();
    
    const headers = {
        'Content-Type': 'application/json',
        ...options.headers
    };
    
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }
    
    try {
        const response = await fetch(url, {
            ...options,
            headers
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || 'API request failed');
        }
        
        return data;
    } catch (error) {
        console.error('API Error:', error);
        throw error;
    }
}

// Check if user is authenticated
function isAuthenticated() {
    return !!getAuthToken();
}

// Logout helper
function logoutUser() {
    localStorage.removeItem('token');
    localStorage.removeItem('currentUser');
    localStorage.removeItem('userRole');
}

