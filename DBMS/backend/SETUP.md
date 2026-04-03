# Quick Setup Guide

## Step 1: Install Dependencies

```bash
cd DBMS/backend
npm install
```

## Step 2: Configure Database

1. Make sure MySQL is running on your system
2. The database `vyapar` should already exist (as mentioned by the user)
3. Run the schema file to create all tables:

**Option A: Using MySQL command line**
```bash
mysql -u root -p vyapar < database/schema.sql
```

**Option B: Using MySQL Workbench or phpMyAdmin**
- Open the `database/schema.sql` file
- Copy and paste the SQL into the query window
- Execute the queries

## Step 3: Configure Environment Variables

The `.env` file has been created with default values. Update if needed:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password_here
DB_NAME=vyapar
DB_PORT=3306
```

## Step 4: Start the Server

**Development mode (with auto-reload):**
```bash
npm run dev
```

**Production mode:**
```bash
npm start
```

The server will start on `http://localhost:5000`

## Step 5: Test the API

Visit `http://localhost:5000/api/health` to check if the server is running.

You should see:
```json
{
  "success": true,
  "message": "Server is running",
  "timestamp": "..."
}
```

## Step 6: Update Frontend to Use Backend API

You'll need to update your frontend JavaScript files to make API calls instead of using localStorage.

### Example: Shopkeeper Login

**Before (localStorage):**
```javascript
if (username === 'shop1' && password === '1234') {
    saveToLocalStorage('currentUser', {...});
}
```

**After (API call):**
```javascript
const response = await fetch('http://localhost:5000/api/shopkeeper/auth/login', {
    method: 'POST',
    headers: {
        'Content-Type': 'application/json'
    },
    body: JSON.stringify({ username, password })
});

const result = await response.json();

if (result.success) {
    localStorage.setItem('token', result.data.token);
    localStorage.setItem('currentUser', JSON.stringify(result.data.user));
    // Redirect to dashboard
}
```

## Common Issues

### Issue: Database connection failed
**Solution:** Check your MySQL credentials in `.env` file and ensure MySQL is running.

### Issue: Port 5000 already in use
**Solution:** Change the PORT in `.env` file to another port (e.g., 5001).

### Issue: CORS errors in frontend
**Solution:** The backend already has CORS enabled. Make sure you're making requests to the correct URL.

## API Testing

You can test the API using:
- **Postman** - Import the endpoints and test
- **Thunder Client** (VS Code extension)
- **curl** commands

### Example curl command:
```bash
# Shopkeeper Signup
curl -X POST http://localhost:5000/api/shopkeeper/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "shopName": "Test Shop",
    "username": "testshop",
    "email": "test@shop.com",
    "gstNumber": "27AAPFU0939F1ZV",
    "password": "password123"
  }'
```

## Next Steps

1. Install dependencies: `npm install`
2. Set up database tables using `database/schema.sql`
3. Update `.env` with your MySQL password
4. Start the server: `npm run dev`
5. Test the API endpoints
6. Update frontend to use the backend API

