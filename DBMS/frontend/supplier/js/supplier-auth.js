// Supplier Authentication JavaScript

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    // Check if already logged in
    if (isAuthenticated() && window.location.pathname.includes('supplier-login.html')) {
        const userRole = localStorage.getItem('userRole');
        if (userRole === 'supplier') {
            window.location.href = 'supplier-dashboard.html';
        }
    }
});

// Handle Login
async function handleLogin(event) {
    event.preventDefault();

    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value.trim();

    if (!username || !password) {
        showAlert('Please fill all fields', 'error');
        return;
    }

    try {
        const result = await apiCall(API_ENDPOINTS.SUPPLIER_LOGIN, {
            method: 'POST',
            body: JSON.stringify({ username, password })
        });

        if (result.success) {
            // Save token and user info
            localStorage.setItem('token', result.data.token);
            localStorage.setItem('currentUser', JSON.stringify(result.data.user));
            localStorage.setItem('userRole', 'supplier');

            showAlert('Login successful!', 'success');
            setTimeout(() => {
                window.location.href = 'supplier-dashboard.html';
            }, 1000);
        }
    } catch (error) {
        showAlert(error.message || 'Login failed. Please check your credentials.', 'error');
    }
}

// Handle Signup
async function handleSignup(event) {
    event.preventDefault();

    const companyName = document.getElementById('companyName').value.trim();
    const username = document.getElementById('signupUsername').value.trim();
    const email = document.getElementById('signupEmail').value.trim();
    const gstNumber = document.getElementById('gstNumber').value.trim();
    const password = document.getElementById('signupPassword').value;
    const confirmPassword = document.getElementById('signupConfirmPassword').value;

    // Validation
    if (!companyName || !username || !email || !gstNumber || !password || !confirmPassword) {
        showAlert('Please fill all fields', 'error');
        return;
    }

    if (!validateEmail(email)) {
        showAlert('Please enter a valid email', 'error');
        return;
    }

    if (password.length < 6) {
        showAlert('Password must be at least 6 characters', 'error');
        return;
    }

    if (password !== confirmPassword) {
        showAlert('Passwords do not match', 'error');
        return;
    }

    if (!validateGST(gstNumber)) {
        showAlert('Please enter a valid GST number', 'error');
        return;
    }

    try {
        const result = await apiCall(API_ENDPOINTS.SUPPLIER_SIGNUP, {
            method: 'POST',
            body: JSON.stringify({
                companyName,
                username,
                email,
                gstNumber,
                password
            })
        });

        if (result.success) {
            showAlert('Account created successfully! You can now login.', 'success');
            setTimeout(() => {
                goToLogin();
            }, 1500);
        }
    } catch (error) {
        showAlert(error.message || 'Signup failed. Please try again.', 'error');
    }
}

// Toggle between login and signup
function goToSignup() {
    document.getElementById('loginForm').style.display = 'none';
    document.getElementById('signupForm').style.display = 'block';
}

function goToLogin() {
    document.getElementById('signupForm').style.display = 'none';
    document.getElementById('loginForm').style.display = 'block';
}

// Validation helpers
function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

function validateGST(gst) {
    const re = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
    return re.test(gst);
}

// Alert helper
function showAlert(message, type) {
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type}`;
    alertDiv.textContent = message;
    alertDiv.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 20px;
        background: ${type === 'success' ? '#4CAF50' : '#f44336'};
        color: white;
        border-radius: 4px;
        z-index: 10000;
        animation: slideIn 0.3s ease-out;
    `;

    document.body.appendChild(alertDiv);

    setTimeout(() => {
        alertDiv.remove();
    }, 3000);
}
