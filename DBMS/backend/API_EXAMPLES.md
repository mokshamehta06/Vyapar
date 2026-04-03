# API Examples and Testing

## 1. Shopkeeper Authentication

### Signup
```javascript
POST http://localhost:5000/api/shopkeeper/auth/signup
Content-Type: application/json

{
  "shopName": "My Shop",
  "username": "shop1",
  "email": "shop1@example.com",
  "gstNumber": "27AAPFU0939F1ZV",
  "password": "password123"
}
```

### Login
```javascript
POST http://localhost:5000/api/shopkeeper/auth/login
Content-Type: application/json

{
  "username": "shop1",
  "password": "password123"
}

// Response:
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "username": "shop1",
      "email": "shop1@example.com",
      "shopName": "My Shop",
      "gstNumber": "27AAPFU0939F1ZV",
      "role": "shopkeeper"
    }
  }
}
```

## 2. Customer Management (Shopkeeper)

### Add Customer
```javascript
POST http://localhost:5000/api/customers
Authorization: Bearer YOUR_TOKEN_HERE
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "9876543210",
  "gstNumber": "27AABCU9603R1ZM",
  "address": "123 Main St, Mumbai"
}
```

### Get All Customers
```javascript
GET http://localhost:5000/api/customers
Authorization: Bearer YOUR_TOKEN_HERE
```

## 3. Product Management (Shopkeeper)

### Add Product
```javascript
POST http://localhost:5000/api/products/shopkeeper
Authorization: Bearer YOUR_TOKEN_HERE
Content-Type: application/json

{
  "name": "Product A",
  "price": 1000,
  "quantity": 50,
  "gstRate": 18
}
```

### Get All Products
```javascript
GET http://localhost:5000/api/products/shopkeeper
Authorization: Bearer YOUR_TOKEN_HERE
```

## 4. Bill Generation (Shopkeeper)

### Create Bill
```javascript
POST http://localhost:5000/api/bills
Authorization: Bearer YOUR_TOKEN_HERE
Content-Type: application/json

{
  "customerId": 1,
  "billDate": "2024-02-13",
  "discountPercent": 5,
  "items": [
    {
      "productId": 1,
      "productName": "Product A",
      "quantity": 2,
      "price": 1000,
      "gstRate": 18
    },
    {
      "productId": 2,
      "productName": "Product B",
      "quantity": 1,
      "price": 500,
      "gstRate": 12
    }
  ]
}
```

### Get All Bills
```javascript
GET http://localhost:5000/api/bills
Authorization: Bearer YOUR_TOKEN_HERE
```

### Get Single Bill
```javascript
GET http://localhost:5000/api/bills/1
Authorization: Bearer YOUR_TOKEN_HERE
```

## 5. Supplier Authentication

### Signup
```javascript
POST http://localhost:5000/api/supplier/auth/signup
Content-Type: application/json

{
  "companyName": "ABC Suppliers",
  "username": "supplier1",
  "email": "supplier1@example.com",
  "gstNumber": "27AAPFU0939F1ZV",
  "password": "password123"
}
```

### Login
```javascript
POST http://localhost:5000/api/supplier/auth/login
Content-Type: application/json

{
  "username": "supplier1",
  "password": "password123"
}
```

## 6. Invoice Management (Supplier)

### Get All Customers (Shopkeepers)
```javascript
GET http://localhost:5000/api/invoices/customers/all
Authorization: Bearer YOUR_SUPPLIER_TOKEN_HERE
```

### Create Invoice
```javascript
POST http://localhost:5000/api/invoices
Authorization: Bearer YOUR_SUPPLIER_TOKEN_HERE
Content-Type: application/json

{
  "customerId": 1,
  "invoiceDate": "2024-02-13",
  "dueDate": "2024-03-13",
  "discountPercent": 0,
  "notes": "Payment due in 30 days",
  "items": [
    {
      "productId": 1,
      "productName": "Wholesale Product A",
      "quantity": 100,
      "price": 500,
      "gstRate": 18
    }
  ]
}
```

### Get All Invoices
```javascript
GET http://localhost:5000/api/invoices
Authorization: Bearer YOUR_SUPPLIER_TOKEN_HERE
```

## 7. Payment Tracking (Supplier)

### Get Payment Tracking
```javascript
GET http://localhost:5000/api/payments/tracking
Authorization: Bearer YOUR_SUPPLIER_TOKEN_HERE
```

### Record Payment
```javascript
POST http://localhost:5000/api/payments
Authorization: Bearer YOUR_SUPPLIER_TOKEN_HERE
Content-Type: application/json

{
  "invoiceId": 1,
  "amount": 5000,
  "paymentDate": "2024-02-13",
  "paymentMethod": "bank_transfer",
  "referenceNumber": "TXN123456",
  "notes": "Partial payment received"
}
```

## 8. Analytics

### Shopkeeper Dashboard Stats
```javascript
GET http://localhost:5000/api/analytics/shopkeeper/dashboard
Authorization: Bearer YOUR_TOKEN_HERE
```

### Shopkeeper Sales Analytics
```javascript
GET http://localhost:5000/api/analytics/shopkeeper/sales?fromDate=2024-01-01&toDate=2024-02-13
Authorization: Bearer YOUR_TOKEN_HERE
```

### Supplier Dashboard Stats
```javascript
GET http://localhost:5000/api/analytics/supplier/dashboard
Authorization: Bearer YOUR_SUPPLIER_TOKEN_HERE
```

