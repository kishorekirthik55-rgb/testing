import express from 'express';
import cors from 'cors';

const app = express();
const PORT = 5000;

// Middleware
app.use(cors()); // Allows your frontend to communicate with this server
app.use(express.json()); // Parses incoming JSON requests

// Sample data
let sampleData = [
    { id: 1, message: "Hello from the backend!" },
    { id: 2, message: "Separate folders are the way to go." }
];

// 1. GET Route - Send data to frontend
app.get('/api/data', (req, res) => {
    res.json(sampleData);
});

// 2. POST Route - Receive data from frontend
app.post('/api/data', (req, res) => {
    const newAlert = {
        id: sampleData.length + 1,
        message: req.body.message || "Default message"
    };
    
    sampleData.push(newAlert);
    res.status(201).json({ success: true, updatedData: sampleData });
});

app.listen(PORT, () => {
    console.log(`🚀 Backend server running on http://localhost:${PORT}`);
});