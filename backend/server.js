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
    try {
        const { rawText, description, amount, category } = req.body;
        let newTx;
        
        if (rawText) {
            newTx = parseTransaction(rawText);
        } else if (description && amount !== undefined && category) {
            newTx = {
                description,
                amount: parseFloat(amount),
                category,
                expectedSavings: null
            };
        } else {
            return res.status(400).json({ error: "Provide rawText or explicit fields (description, amount, category)" });
        }

        const transaction = {
            id: Date.now().toString(),
            ...newTx,
            date: new Date().toISOString()
        };
        transactions.unshift(transaction);
        const metrics = calculateMetrics(transactions);
        res.status(201).json({ transactions, metrics });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// PATCH /api/transactions/:id endpoint that updates category and triggers full metric recalculation
app.patch('/api/transactions/:id', (req, res) => {
    const { id } = req.params;
    const { category } = req.body;
    
    const tx = transactions.find(t => t.id.toString() === id.toString());
    if (!tx) return res.status(404).json({ error: "Transaction not found" });
    
    tx.category = category;
    
    res.json({
        transaction: tx,
        transactions: transactions.sort((a, b) => new Date(b.date) - new Date(a.date)),
        metrics: getMetrics() // Triggers full metric recalculation
    });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
