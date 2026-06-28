import React, { useState, useEffect } from 'react';
import axios from 'axios';
import AnalyticsBlock from './components/AnalyticsBlock';
import TransactionList from './components/TransactionList';

const API_BASE = 'http://localhost:3001/api';

function App() {
  const [transactions, setTransactions] = useState([]);
  const [metrics, setMetrics] = useState(null);
  const [rawText, setRawText] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const res = await axios.get(`${API_BASE}/dashboard`);
      setTransactions(res.data.transactions);
      setMetrics(res.data.metrics);
      setLoading(false);
    } catch (err) {
      console.error("Failed to fetch dashboard", err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!rawText.trim()) return;
    
    try {
      const res = await axios.post(`${API_BASE}/transactions`, { rawText });
      setTransactions(res.data.transactions);
      setMetrics(res.data.metrics);
      setRawText('');
    } catch (err) {
      console.error("Failed to add transaction", err);
    }
  };

  const handleUpdateCategory = async (id, newCategory) => {
    try {
      // Optimistic update
      setTransactions(prev => prev.map(t => t.id === id ? { ...t, category: newCategory } : t));
      
      const res = await axios.patch(`${API_BASE}/transactions/${id}`, { category: newCategory });
      setTransactions(res.data.transactions);
      setMetrics(res.data.metrics);
    } catch (err) {
      console.error("Failed to update category", err);
      // Revert in real app
      fetchDashboard();
    }
  };

  return (
    <div className="app-container">
      <form onSubmit={handleSubmit} className="glass-panel add-transaction-form">
        <input 
          type="text" 
          placeholder="Paste SMS/Alert (e.g. 'Paid Rs. 500 to Uber', 'Got cashback Rs. 50')" 
          value={rawText}
          onChange={(e) => setRawText(e.target.value)}
        />
        <button type="submit">Add Alert</button>
      </form>

      {loading ? (
        <div style={{ textAlign: 'center', marginTop: '2rem' }}>Loading Dashboard...</div>
      ) : (
        <>
          <AnalyticsBlock metrics={metrics} />
          <TransactionList transactions={transactions} onUpdateCategory={handleUpdateCategory} />
        </>
      )}
    </div>
  );
}

export default App;
