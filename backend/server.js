import express from 'express';
import cors from 'cors';

const app = express();
// Use dynamic port or default to 5000 locally
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// 🔐 Static Admin Credentials
const ADMIN_USERNAME = "admin";
const ADMIN_PASSWORD = "password123";
const AUTH_TOKEN = "mock-admin-session-token"; 

// 📦 Live Catalog Dataset
let catalog = [
    { id: 1, name: "Developer Mech Keyboard", price: 4500 },
    { id: 2, name: "Wireless Ergonomic Mouse", price: 2200 }
];

// Middleware protection guard
const requireAdmin = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    if (authHeader === AUTH_TOKEN) {
        next();
    } else {
        res.status(401).json({ success: false, error: "Unauthorized access. Admin login required." });
    }
};

// 1. PUBLIC ENDPOINT: Get Catalog Items
app.get('/api/catalog', (req, res) => {
    res.json(catalog);
});

// 2. ADMIN ENDPOINT: Verify Session Login
app.post('/api/admin/login', (req, res) => {
    const { username, password } = req.body;
    
    if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
        res.json({ success: true, token: AUTH_TOKEN, message: "Welcome back, Admin!" });
    } else {
        res.status(401).json({ success: false, error: "Invalid username or password." });
    }
});

// 3. PROTECTED ADMIN ENDPOINT: Add Item
app.post('/api/catalog', requireAdmin, (req, res) => {
    const { name, price } = req.body;
    
    if (!name || !price) {
        return res.status(400).json({ success: false, error: "Missing product name or price." });
    }

    const newItem = {
        id: catalog.length + 1,
        name: name,
        price: parseFloat(price)
    };

    catalog.push(newItem);
    res.status(201).json({ success: true, updatedCatalog: catalog });
});

// Only start the local listener if we aren't running in a serverless function environment
if (process.env.NODE_ENV !== 'production') {
    app.listen(PORT, () => {
        console.log(`🚀 Server running on port ${PORT}`);
    });
}

// ⚠️ REQUIRED FOR VERCEL SERVERLESS DEPLOYMENTS:
export default app;
