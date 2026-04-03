// Shopkeeper Dashboard JavaScript
let billItems = [];
let customers = [];
let inventory = [];
let bills = [];

// Initialize dashboard
document.addEventListener('DOMContentLoaded', function() {
    checkAuth();
    loadDashboardData();
    initializeDateInputs();
    loadCustomers();
    loadInventory();
    loadBills();
});

// Load dashboard statistics
async function loadDashboardData() {
    try {
        const result = await apiCall(API_ENDPOINTS.SHOPKEEPER_DASHBOARD);
        if (result.success) {
            const stats = result.data;
            // Update dashboard stats if you have elements for them
            console.log('Dashboard stats:', stats);
        }
    } catch (error) {
        console.error('Failed to load dashboard data:', error);
    }
}

function checkAuth() {
    const currentUser = getFromLocalStorage('currentUser');
    if (!currentUser || currentUser.role !== 'shopkeeper') {
        window.location.href = 'shoplogin.html';
        return;
    }
    document.getElementById('shopkeeperUsername').textContent = currentUser.username;
}

function loadDashboardData() {
    customers = getFromLocalStorage('shopkeeper_customers') || [];
    inventory = getFromLocalStorage('shopkeeper_inventory') || [];
    bills = getFromLocalStorage('shopkeeper_bills') || [];
}

function initializeDateInputs() {
    const today = new Date().toISOString().split('T')[0];
    const billDate = document.getElementById('billDate');
    const reportFromDate = document.getElementById('reportFromDate');
    const reportToDate = document.getElementById('reportToDate');
    
    if (billDate) billDate.value = today;
    if (reportFromDate) reportFromDate.value = today;
    if (reportToDate) reportToDate.value = today;
}

function showTab(tabName, event) {
    if (event) event.preventDefault();
    
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
    });
    
    const tab = document.getElementById(tabName);
    if (tab) tab.classList.add('active');
    
    event.target.classList.add('active');
}

// Customer Management
async function handleAddCustomer(event) {
    event.preventDefault();

    const customerData = {
        name: document.getElementById('customerName').value,
        email: document.getElementById('customerEmail').value,
        phone: document.getElementById('customerPhone').value,
        gstNumber: document.getElementById('customerGST').value,
        address: document.getElementById('customerAddress').value
    };

    try {
        const result = await apiCall(API_ENDPOINTS.CUSTOMERS, {
            method: 'POST',
            body: JSON.stringify(customerData)
        });

        if (result.success) {
            document.getElementById('customerForm').reset();
            showAlert('Customer added successfully!', 'success');
            loadCustomers();
        }
    } catch (error) {
        showAlert(error.message || 'Failed to add customer', 'error');
    }
}

async function loadCustomers() {
    try {
        const result = await apiCall(API_ENDPOINTS.CUSTOMERS);

        if (result.success) {
            customers = result.data;

            const select = document.getElementById('customerSelect');
            const tbody = document.getElementById('customersTableBody');

            if (select) {
                select.innerHTML = '<option value="">Select Customer</option>';
                customers.forEach(customer => {
                    const option = document.createElement('option');
                    option.value = customer.id;
                    option.textContent = customer.name;
                    select.appendChild(option);
                });
            }

            if (tbody) {
                tbody.innerHTML = '';
                customers.forEach(customer => {
                    const row = document.createElement('tr');
                    row.innerHTML = `
                        <td>${customer.name}</td>
                        <td>${customer.email || 'N/A'}</td>
                        <td>${customer.phone || 'N/A'}</td>
                        <td>${customer.gst_number || 'N/A'}</td>
                        <td><button class="btn-secondary" onclick="deleteCustomer(${customer.id})">Delete</button></td>
                    `;
                    tbody.appendChild(row);
                });
            }
        }
    } catch (error) {
        console.error('Failed to load customers:', error);
    }
}

async function deleteCustomer(customerId) {
    if (confirm('Are you sure you want to delete this customer?')) {
        try {
            const result = await apiCall(API_ENDPOINTS.CUSTOMER_BY_ID(customerId), {
                method: 'DELETE'
            });

            if (result.success) {
                showAlert('Customer deleted successfully', 'success');
                loadCustomers();
            }
        } catch (error) {
            showAlert(error.message || 'Failed to delete customer', 'error');
        }
    }
}

// Inventory Management
async function handleAddInventory(event) {
    event.preventDefault();

    const name = document.getElementById('productName').value.trim();
    const price = parseFloat(document.getElementById('productPrice').value);
    const quantity = parseInt(document.getElementById('productQuantity').value);
    const gstRate = parseFloat(document.getElementById('productGST').value);

    // Validation
    if (!name) {
        showAlert('Product name is required', 'error');
        return;
    }

    if (isNaN(price) || price < 0) {
        showAlert('Please enter a valid price', 'error');
        return;
    }

    if (isNaN(quantity) || quantity < 0) {
        showAlert('Please enter a valid quantity', 'error');
        return;
    }

    if (isNaN(gstRate) || gstRate < 0 || gstRate > 100) {
        showAlert('Please enter a valid GST rate (0-100)', 'error');
        return;
    }

    const productData = {
        name,
        price,
        quantity,
        gstRate
    };

    try {
        const result = await apiCall(API_ENDPOINTS.SHOPKEEPER_PRODUCTS, {
            method: 'POST',
            body: JSON.stringify(productData)
        });

        if (result.success) {
            document.getElementById('inventoryForm').reset();
            showAlert('Product added successfully!', 'success');
            loadInventory();
        }
    } catch (error) {
        showAlert(error.message || 'Failed to add product', 'error');
    }
}

async function loadInventory() {
    try {
        const result = await apiCall(API_ENDPOINTS.SHOPKEEPER_PRODUCTS);

        if (result.success) {
            inventory = result.data;

            const tbody = document.getElementById('inventoryTableBody');
            if (!tbody) return;

            tbody.innerHTML = '';
            inventory.forEach(product => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${product.name}</td>
                    <td>${formatCurrency(product.price)}</td>
                    <td>${product.quantity}</td>
                    <td>${product.gst_rate}%</td>
                    <td><button class="btn-secondary" onclick="deleteProduct(${product.id})">Delete</button></td>
                `;
                tbody.appendChild(row);
            });
        }
    } catch (error) {
        console.error('Failed to load inventory:', error);
    }
}

async function deleteProduct(productId) {
    if (confirm('Are you sure you want to delete this product?')) {
        try {
            const result = await apiCall(API_ENDPOINTS.SHOPKEEPER_PRODUCT_BY_ID(productId), {
                method: 'DELETE'
            });

            if (result.success) {
                showAlert('Product deleted successfully', 'success');
                loadInventory();
            }
        } catch (error) {
            showAlert(error.message || 'Failed to delete product', 'error');
        }
    }
}

// Bill Generation
function addBillItem() {
    const itemsDiv = document.getElementById('billItems');

    if (!itemsDiv) {
        console.error('billItems div not found');
        return;
    }

    if (!inventory || inventory.length === 0) {
        showAlert('Please add products to inventory first', 'error');
        return;
    }

    const itemId = Date.now(); // Use timestamp as unique ID

    // Create the item div
    const itemDiv = document.createElement('div');
    itemDiv.id = `item-${itemId}`;
    itemDiv.className = 'bill-item';
    itemDiv.style.cssText = 'display: flex; gap: 10px; margin-bottom: 10px; align-items: center; padding: 10px; background: #f9f9f9; border-radius: 4px;';

    // Create product select
    const productSelect = document.createElement('select');
    productSelect.className = 'item-product';
    productSelect.style.cssText = 'flex: 2; padding: 8px;';
    productSelect.onchange = () => updateBillItem(itemId);

    const defaultOption = document.createElement('option');
    defaultOption.value = '';
    defaultOption.textContent = 'Select Product';
    productSelect.appendChild(defaultOption);

    inventory.forEach(p => {
        const option = document.createElement('option');
        option.value = p.id;
        option.setAttribute('data-price', p.price);
        option.setAttribute('data-gst', p.gst_rate || p.gst || 0);
        option.textContent = p.name;
        productSelect.appendChild(option);
    });

    // Create quantity input
    const qtyInput = document.createElement('input');
    qtyInput.type = 'number';
    qtyInput.className = 'item-quantity';
    qtyInput.placeholder = 'Qty';
    qtyInput.value = '1';
    qtyInput.min = '1';
    qtyInput.style.cssText = 'width: 80px; padding: 8px;';
    qtyInput.onchange = () => updateBillItem(itemId);

    // Create price input
    const priceInput = document.createElement('input');
    priceInput.type = 'number';
    priceInput.className = 'item-price';
    priceInput.placeholder = 'Price';
    priceInput.step = '0.01';
    priceInput.min = '0';
    priceInput.style.cssText = 'width: 100px; padding: 8px;';

    // Create GST input
    const gstInput = document.createElement('input');
    gstInput.type = 'number';
    gstInput.className = 'item-gst';
    gstInput.placeholder = 'GST %';
    gstInput.step = '0.01';
    gstInput.min = '0';
    gstInput.max = '100';
    gstInput.style.cssText = 'width: 80px; padding: 8px;';

    // Create remove button
    const removeBtn = document.createElement('button');
    removeBtn.className = 'btn-secondary';
    removeBtn.textContent = 'Remove';
    removeBtn.onclick = () => removeBillItem(itemId);

    // Append all elements
    itemDiv.appendChild(productSelect);
    itemDiv.appendChild(qtyInput);
    itemDiv.appendChild(priceInput);
    itemDiv.appendChild(gstInput);
    itemDiv.appendChild(removeBtn);

    itemsDiv.appendChild(itemDiv);
}

function updateBillItem(itemId) {
    const itemDiv = document.getElementById(`item-${itemId}`);
    if (!itemDiv) return;

    const select = itemDiv.querySelector('.item-product');
    const priceInput = itemDiv.querySelector('.item-price');
    const gstInput = itemDiv.querySelector('.item-gst');

    const selectedOption = select.options[select.selectedIndex];

    if (selectedOption && selectedOption.value) {
        const price = selectedOption.getAttribute('data-price');
        const gst = selectedOption.getAttribute('data-gst');

        if (price) priceInput.value = parseFloat(price).toFixed(2);
        if (gst) gstInput.value = parseFloat(gst).toFixed(2);
    } else {
        priceInput.value = '';
        gstInput.value = '';
    }
}

function removeBillItem(itemId) {
    const item = document.getElementById(`item-${itemId}`);
    if (item) item.remove();
}

async function generateBill() {
    console.log('Generate Bill clicked');

    const customerId = document.getElementById('customerSelect').value;
    const billDate = document.getElementById('billDate').value;
    const discountPercent = parseFloat(document.getElementById('discountPercent').value) || 0;

    console.log('Customer ID:', customerId);
    console.log('Bill Date:', billDate);
    console.log('Discount:', discountPercent);

    if (!customerId) {
        showAlert('Please select a customer', 'error');
        return;
    }

    if (!billDate) {
        showAlert('Please select a date', 'error');
        return;
    }

    // Collect all bill items from the form
    const billItemDivs = document.querySelectorAll('.bill-item');
    console.log('Found bill items:', billItemDivs.length);

    const items = [];

    for (let itemDiv of billItemDivs) {
        const productSelect = itemDiv.querySelector('.item-product');
        const quantityInput = itemDiv.querySelector('.item-quantity');
        const priceInput = itemDiv.querySelector('.item-price');
        const gstInput = itemDiv.querySelector('.item-gst');

        const productId = productSelect.value;
        const quantity = parseInt(quantityInput.value);
        const price = parseFloat(priceInput.value);
        const gstRate = parseFloat(gstInput.value);

        console.log('Item:', { productId, quantity, price, gstRate });

        if (!productId) {
            showAlert('Please select a product for all items', 'error');
            return;
        }

        if (!quantity || quantity <= 0) {
            showAlert('Please enter valid quantity for all items', 'error');
            return;
        }

        if (isNaN(price) || price < 0) {
            showAlert('Please enter valid price for all items', 'error');
            return;
        }

        if (isNaN(gstRate) || gstRate < 0) {
            showAlert('Please enter valid GST rate for all items', 'error');
            return;
        }

        const product = inventory.find(p => p.id == productId);

        items.push({
            productId: parseInt(productId),
            productName: product ? product.name : 'Unknown',
            quantity: quantity,
            price: price,
            gstRate: gstRate
        });
    }

    if (items.length === 0) {
        showAlert('Please add at least one item to the bill', 'error');
        return;
    }

    // Prepare bill data for API
    const billData = {
        customerId: parseInt(customerId),
        billDate: billDate,
        items: items,
        discountPercent: discountPercent
    };

    console.log('Sending bill data:', billData);

    try {
        const result = await apiCall(API_ENDPOINTS.BILLS, {
            method: 'POST',
            body: JSON.stringify(billData)
        });

        console.log('Bill API response:', result);

        if (result.success) {
            showAlert('Bill generated successfully!', 'success');

            // Clear the form
            document.getElementById('billItems').innerHTML = '';
            document.getElementById('discountPercent').value = '0';

            // Display preview
            displayBillPreview(result.data);

            // Reload inventory to reflect updated quantities
            loadInventory();
        }
    } catch (error) {
        console.error('Bill generation error:', error);
        showAlert(error.message || 'Failed to generate bill', 'error');
    }
}

function displayBillPreview(bill) {
    const preview = document.getElementById('billPreview');
    let totalAmount = 0;
    let totalGST = 0;

    // Handle both API response format and local format
    const billNumber = bill.bill_number || bill.billNumber || bill.id;
    const customerName = bill.customer_name || bill.customerName || 'N/A';
    const billDate = bill.bill_date || bill.date;
    const discountPercent = bill.discount_percent || bill.discount || 0;
    const items = bill.items || [];

    let html = `
        <div style="border: 2px solid #333; padding: 20px; margin-top: 20px; background: white;">
            <h4 style="text-align: center; margin-bottom: 20px;">Bill Preview</h4>
            <p><strong>Bill Number:</strong> ${billNumber}</p>
            <p><strong>Customer:</strong> ${customerName}</p>
            <p><strong>Date:</strong> ${formatDate(billDate)}</p>
            <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
                <thead>
                    <tr style="background: #f0f0f0;">
                        <th style="border: 1px solid #ddd; padding: 8px;">Item</th>
                        <th style="border: 1px solid #ddd; padding: 8px;">Qty</th>
                        <th style="border: 1px solid #ddd; padding: 8px;">Price</th>
                        <th style="border: 1px solid #ddd; padding: 8px;">GST %</th>
                        <th style="border: 1px solid #ddd; padding: 8px;">GST Amount</th>
                        <th style="border: 1px solid #ddd; padding: 8px;">Total</th>
                    </tr>
                </thead>
                <tbody>
    `;

    items.forEach(item => {
        const itemPrice = parseFloat(item.price);
        const itemQty = parseInt(item.quantity);
        const itemGstRate = parseFloat(item.gst_rate || item.gstRate || 0);
        const itemName = item.product_name || item.productName || item.name || 'Unknown';

        const subtotal = itemPrice * itemQty;
        const gstAmount = calculateGST(subtotal, itemGstRate);
        const itemTotal = subtotal + gstAmount;

        totalAmount += subtotal;
        totalGST += gstAmount;

        html += `
            <tr>
                <td style="border: 1px solid #ddd; padding: 8px;">${itemName}</td>
                <td style="border: 1px solid #ddd; padding: 8px; text-align: center;">${itemQty}</td>
                <td style="border: 1px solid #ddd; padding: 8px; text-align: right;">${formatCurrency(itemPrice)}</td>
                <td style="border: 1px solid #ddd; padding: 8px; text-align: center;">${itemGstRate}%</td>
                <td style="border: 1px solid #ddd; padding: 8px; text-align: right;">${formatCurrency(gstAmount)}</td>
                <td style="border: 1px solid #ddd; padding: 8px; text-align: right;">${formatCurrency(itemTotal)}</td>
            </tr>
        `;
    });

    const discount = (totalAmount * discountPercent) / 100;
    const finalTotal = totalAmount + totalGST - discount;

    html += `
                </tbody>
            </table>
            <div style="text-align: right; margin-top: 20px;">
                <p><strong>Subtotal:</strong> ${formatCurrency(totalAmount)}</p>
                <p><strong>GST Total:</strong> ${formatCurrency(totalGST)}</p>
                <p><strong>Discount (${discountPercent}%):</strong> ${formatCurrency(discount)}</p>
                <p style="font-size: 1.2em; color: #2c5f2d;"><strong>Grand Total:</strong> ${formatCurrency(finalTotal)}</p>
            </div>
            <div style="margin-top: 20px; text-align: center; gap: 10px; display: flex; justify-content: center;">
                <button class="btn-primary" onclick="downloadBillPDF()">📄 Download PDF</button>
                <button class="btn-secondary" onclick="window.print()">🖨️ Print Bill</button>
            </div>
        </div>
    `;

    preview.innerHTML = html;

    // Store bill data globally for PDF generation
    window.currentBillData = {
        billNumber,
        customerName,
        billDate,
        items,
        totalAmount,
        totalGST,
        discountPercent,
        discount,
        finalTotal
    };
}

function loadBills() {
    const tbody = document.getElementById('purchaseTableBody');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    bills.forEach(bill => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${bill.id}</td>
            <td>${bill.customerName}</td>
            <td>${formatDate(bill.date)}</td>
            <td>${formatCurrency(0)}</td>
            <td>${formatCurrency(0)}</td>
            <td>${formatCurrency(0)}</td>
            <td><button class="btn-secondary" onclick="viewBill('${bill.id}')">View</button></td>
        `;
        tbody.appendChild(row);
    });
}

function generateSalesReport() {
    showAlert('Report generated', 'success');
}

function exportSalesReport() {
    showAlert('Report exported', 'success');
}

function handleProfileUpdate(event) {
    event.preventDefault();
    showAlert('Profile updated successfully!', 'success');
}

// Utility functions
function getFromLocalStorage(key) {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : null;
}

function saveToLocalStorage(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

function showAlert(message, type = 'success') {
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type}`;
    alertDiv.textContent = message;
    
    const container = document.querySelector('.alerts-container');
    if (container) {
        container.appendChild(alertDiv);
        setTimeout(() => alertDiv.remove(), 3000);
    }
}

function formatCurrency(value) {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR'
    }).format(value);
}

// PDF-specific currency formatter without spaces
function formatCurrencyPDF(value) {
    const formatted = parseFloat(value).toFixed(2);
    return 'Rs. ' + formatted;
}

function formatDate(date) {
    const d = new Date(date);
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const year = d.getFullYear();
    return `${day}/${month}/${year}`;
}

function generateId() {
    return 'ID_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

function calculateGST(amount, gstRate) {
    return (amount * gstRate) / 100;
}

function logout() {
    localStorage.removeItem('currentUser');
    localStorage.removeItem('userRole');
    window.location.href = 'shoplogin.html';
}

// PDF Generation Function
function downloadBillPDF() {
    if (!window.currentBillData) {
        showAlert('No bill data available. Please generate a bill first.', 'error');
        return;
    }

    const bill = window.currentBillData;
    const { jsPDF } = window.jspdf;

    // Create PDF with better quality settings
    const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
        compress: false,
        precision: 16
    });

    // Get current user info
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    const shopName = currentUser.shop_name || currentUser.shopName || 'Shop Name';

    // Set up the document with better spacing
    let yPos = 25;

    // Add border around entire document
    doc.setLineWidth(0.5);
    doc.rect(10, 10, 190, 277);

    // Header - Shop Name
    doc.setFontSize(24);
    doc.setFont('helvetica', 'bold');
    doc.text(shopName.toUpperCase(), 105, yPos, { align: 'center' });
    yPos += 12;

    // Bill Title
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.text('TAX INVOICE', 105, yPos, { align: 'center' });
    yPos += 15;

    // Horizontal line
    doc.setLineWidth(0.3);
    doc.line(15, yPos, 195, yPos);
    yPos += 8;

    // Bill Details
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text('Bill Number:', 20, yPos);
    doc.setFont('helvetica', 'normal');
    doc.text(bill.billNumber, 50, yPos);

    doc.setFont('helvetica', 'bold');
    doc.text('Date:', 140, yPos);
    doc.setFont('helvetica', 'normal');
    doc.text(formatDate(bill.billDate), 155, yPos);
    yPos += 8;

    doc.setFont('helvetica', 'bold');
    doc.text('Customer:', 20, yPos);
    doc.setFont('helvetica', 'normal');
    doc.text(bill.customerName, 50, yPos);
    yPos += 12;

    // Horizontal line
    doc.line(15, yPos, 195, yPos);
    yPos += 8;

    // Table Header
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.setFillColor(220, 220, 220);
    doc.rect(15, yPos - 6, 180, 10, 'F');

    // Draw header borders
    doc.setLineWidth(0.2);
    doc.rect(15, yPos - 6, 180, 10);

    doc.text('Item', 18, yPos);
    doc.text('Qty', 95, yPos, { align: 'center' });
    doc.text('Price', 115, yPos, { align: 'right' });
    doc.text('GST%', 135, yPos, { align: 'right' });
    doc.text('GST Amt', 160, yPos, { align: 'right' });
    doc.text('Total', 188, yPos, { align: 'right' });
    yPos += 10;

    // Table Items - Draw items with proper text positioning
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');

    bill.items.forEach((item) => {
        const itemPrice = parseFloat(item.price);
        const itemQty = parseInt(item.quantity);
        const itemGstRate = parseFloat(item.gst_rate || item.gstRate || 0);
        const itemName = item.product_name || item.productName || item.name || 'Unknown';

        const subtotal = itemPrice * itemQty;
        const gstAmount = calculateGST(subtotal, itemGstRate);
        const itemTotal = subtotal + gstAmount;

        // Check if we need a new page
        if (yPos > 260) {
            doc.addPage();
            yPos = 25;
        }

        const rowHeight = 9;

        // Truncate long item names
        const displayName = itemName.length > 30 ? itemName.substring(0, 27) + '...' : itemName;

        // Draw row border with light gray color
        doc.setDrawColor(180, 180, 180);
        doc.setLineWidth(0.1);
        doc.rect(15, yPos - 5, 180, rowHeight);

        // Reset to black for text
        doc.setDrawColor(0, 0, 0);
        doc.setTextColor(0, 0, 0);

        // Draw text with proper vertical centering (text baseline is at yPos)
        const textY = yPos;

        doc.setFont('helvetica', 'normal');
        doc.text(displayName, 18, textY);
        doc.text(itemQty.toString(), 95, textY, { align: 'center' });
        doc.text(formatCurrencyPDF(itemPrice), 115, textY, { align: 'right' });
        doc.text(itemGstRate.toFixed(1) + '%', 135, textY, { align: 'right' });
        doc.text(formatCurrencyPDF(gstAmount), 160, textY, { align: 'right' });

        doc.setFont('helvetica', 'bold');
        doc.text(formatCurrencyPDF(itemTotal), 188, textY, { align: 'right' });

        yPos += rowHeight;
    });

    // Draw line before totals
    yPos += 3;
    doc.setLineWidth(0.5);
    doc.line(15, yPos, 195, yPos);
    yPos += 10;

    // Totals Section - Right aligned box
    const totalsX = 120;
    const valuesX = 188;

    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');
    doc.text('Subtotal:', totalsX, yPos);
    doc.text(formatCurrencyPDF(bill.totalAmount), valuesX, yPos, { align: 'right' });
    yPos += 7;

    doc.text('GST Total:', totalsX, yPos);
    doc.text(formatCurrencyPDF(bill.totalGST), valuesX, yPos, { align: 'right' });
    yPos += 7;

    if (bill.discountPercent > 0) {
        doc.text(`Discount (${bill.discountPercent}%):`, totalsX, yPos);
        doc.setTextColor(200, 0, 0);
        doc.text('-' + formatCurrencyPDF(bill.discount), valuesX, yPos, { align: 'right' });
        doc.setTextColor(0, 0, 0);
        yPos += 7;
    }

    // Draw line before grand total
    doc.setLineWidth(0.3);
    doc.line(totalsX, yPos, 195, yPos);
    yPos += 8;

    // Grand Total - Highlighted
    doc.setFontSize(13);
    doc.setFont('helvetica', 'bold');

    // Draw background box FIRST
    doc.setFillColor(245, 245, 245);
    doc.setDrawColor(100, 100, 100);
    doc.setLineWidth(0.3);
    doc.rect(totalsX - 3, yPos - 6, 78, 9, 'FD');

    // Reset colors and draw text ON TOP
    doc.setDrawColor(0, 0, 0);
    doc.setTextColor(0, 0, 0);
    doc.setFont('helvetica', 'bold');
    doc.text('GRAND TOTAL:', totalsX, yPos);

    doc.setTextColor(0, 120, 0);
    doc.setFont('helvetica', 'bold');
    doc.text(formatCurrencyPDF(bill.finalTotal), valuesX, yPos, { align: 'right' });
    doc.setTextColor(0, 0, 0);

    // Footer
    yPos += 20;
    doc.setLineWidth(0.3);
    doc.line(15, yPos, 195, yPos);
    yPos += 8;

    doc.setFontSize(10);
    doc.setFont('helvetica', 'italic');
    doc.text('Thank you for your business!', 105, yPos, { align: 'center' });
    yPos += 5;
    doc.setFontSize(8);
    doc.text('This is a computer generated invoice', 105, yPos, { align: 'center' });

    // Save the PDF
    const fileName = `Bill_${bill.billNumber}_${new Date().getTime()}.pdf`;
    doc.save(fileName);

    showAlert('PDF downloaded successfully!', 'success');
}
