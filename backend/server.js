const express = require('express');
const cors = require('cors');
const { parseTransaction, calculateMetrics } = require('./utils');

const app = express();
app.use(cors());
app.use(express.json());

// In-memory data store with some initial seeded data
let transactions = [
    {
        id: 1,
        rawText: "Paid Rs. 250 to Zomato",
        description: "Paid Rs. 250 to Zomato",
        amount: -250,
        category: "Food & Dining",
        expectedSavings: null,
        date: new Date(Date.now() - 3600000).toISOString()
    },
    {
        id: 2,
        rawText: "Received Rs. 150000 from Salary Payroll",
        description: "Received Rs. 150000 from Salary Payroll",
        amount: 150000,
        category: "Salary",
        expectedSavings: null,
        date: new Date(Date.now() - 86400000).toISOString()
    },
    {
        id: 3,
        rawText: "Paid Rs. 850 to Uber for ride",
        description: "Paid Rs. 850 to Uber for ride",
        amount: -850,
        category: "Travel",
        expectedSavings: null,
        date: new Date(Date.now() - 7200000).toISOString()
    }
];

// Helper to get fresh metrics
const getMetrics = () => calculateMetrics(transactions);

app.get('/api/dashboard', (req, res) => {
    res.json({
        transactions: transactions.sort((a, b) => new Date(b.date) - new Date(a.date)),
        metrics: getMetrics()
    });
});

app.post('/api/transactions', (req, res) => {
    const { rawText } = req.body;
    if (!rawText) return res.status(400).json({ error: "rawText required" });
    
    const parsed = parseTransaction(rawText);
    const newTx = {
        id: Date.now(),
        rawText,
        ...parsed,
        date: new Date().toISOString()
    };
    
    transactions.push(newTx);
    
    res.json({
        transaction: newTx,
        transactions: transactions.sort((a, b) => new Date(b.date) - new Date(a.date)),
        metrics: getMetrics()
    });
});

app.patch('/api/transactions/:id', (req, res) => {
    const { id } = req.params;
    const { category } = req.body;
    
    const tx = transactions.find(t => t.id === parseInt(id));
    if (!tx) return res.status(404).json({ error: "Not found" });
    
    tx.category = category;
    
    res.json({
        transaction: tx,
        transactions: transactions.sort((a, b) => new Date(b.date) - new Date(a.date)),
        metrics: getMetrics()
    });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
