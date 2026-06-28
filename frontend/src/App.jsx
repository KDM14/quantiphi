import React, { useState, useEffect } from 'react';
import axios from 'axios';
import AnalyticsBlock from './components/AnalyticsBlock';
import TransactionList from './components/TransactionList';

const API_BASE = 'http://localhost:3001/api';

const DEMO_SMS = [
  "Paid Rs. 350 to Swiggy",
  "Received Rs. 150000 from Salary Payroll",
  "Paid Rs. 899 to Netflix for subscription",
  "Paid Rs. 1200 to Amazon and got a cashback of Rs. 60"
];

function App() {
  const [transactions, setTransactions] = useState([]);
  const [metrics, setMetrics] = useState(null);
  const [rawText, setRawText] = useState('');
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Explicit Form State
  const [desc, setDesc] = useState('');
  const [amt, setAmt] = useState('');
  const [cat, setCat] = useState('Food & Dining');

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

  const handleManualSubmit = async (e) => {
    e.preventDefault();
    if (!rawText.trim()) return;
    await postTransaction({ rawText });
    setRawText('');
  };

  const handleExplicitSubmit = async (e) => {
    e.preventDefault();
    if (!desc.trim() || !amt.trim()) return;
    await postTransaction({ description: desc, amount: amt, category: cat });
    setDesc('');
    setAmt('');
  };

  const postTransaction = async (payload) => {
    try {
      const res = await axios.post(`${API_BASE}/transactions`, payload);
      setTransactions(res.data.transactions);
      setMetrics(res.data.metrics);
    } catch (err) {
      console.error("Failed to add transaction", err);
    }
  };

  const simulateSync = async () => {
    setSyncing(true);
    for (const sms of DEMO_SMS) {
      await new Promise(resolve => setTimeout(resolve, 1000));
      await postTransaction({ rawText: sms });
    }
    setSyncing(false);
  };

  const exportCSV = () => {
    if (transactions.length === 0) return;
    const headers = "Date,Description,Amount,Category,Expected Savings\n";
    const rows = transactions.map(t => 
      `${new Date(t.date).toLocaleDateString()},"${t.description}",${t.amount},${t.category},${t.expectedSavings || 0}`
    ).join("\n");
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'vibepay-transactions.csv';
    a.click();
  };

  const handleUpdateCategory = async (id, newCategory) => {
    try {
      setTransactions(prev => prev.map(t => t.id === id ? { ...t, category: newCategory } : t));
      const res = await axios.patch(`${API_BASE}/transactions/${id}`, { category: newCategory });
      setTransactions(res.data.transactions);
      setMetrics(res.data.metrics);
    } catch (err) {
      console.error("Failed to update category", err);
      fetchDashboard();
    }
  };

  const circumference = 2 * Math.PI * 60; // r=60
  const vibeScore = metrics?.vibeScore || 0;
  const strokeDashoffset = circumference - (vibeScore / 100) * circumference;

  const filteredTransactions = transactions.filter(tx => 
    tx.description.toLowerCase().includes(searchQuery.toLowerCase()) || 
    tx.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="app-container">
      
      <div className="app-header">
        <h1 className="app-title">VibePay</h1>
        <div className="app-subtitle">Smart Money Manager</div>
      </div>

      {metrics && (
        <div className="top-dashboard">
          {/* Circular Vibe Score Gauge */}
          <div className="glass-panel vibe-card animate-pop">
            <div className="gauge-container">
              <svg className="gauge-svg" viewBox="0 0 140 140">
                <defs>
                  <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#3b82f6" />
                    <stop offset="100%" stopColor="#d946ef" />
                  </linearGradient>
                </defs>
                <circle className="gauge-bg" cx="70" cy="70" r="60" />
                <circle 
                  className="gauge-progress" 
                  cx="70" cy="70" r="60" 
                  strokeDasharray={circumference}
                  style={{ strokeDashoffset }}
                />
              </svg>
              <div className="gauge-center">
                <div className="gauge-score">{vibeScore}</div>
              </div>
            </div>
            <div className="vibe-status">{metrics.vibeStatus}</div>
          </div>

          {/* Details & Insights */}
          <div className="glass-panel summary-details animate-pop" style={{ animationDelay: '0.1s' }}>
            <div className="summary-item">
              <span className="label">Total In</span>
              <span className="value positive">₹{metrics.totalReceived.toLocaleString()}</span>
            </div>
            <div className="summary-item">
              <span className="label">Total Out</span>
              <span className="value negative">₹{metrics.totalSpent.toLocaleString()}</span>
            </div>
            <div className="summary-item">
              <span className="label">Net Balance</span>
              <span className={`value ${metrics.netBalance >= 0 ? 'positive' : 'negative'}`}>
                ₹{metrics.netBalance.toLocaleString()}
              </span>
            </div>
          </div>
        </div>
      )}

      {metrics?.aiInsight && (
        <div className="glass-panel ai-insight animate-pop" style={{ animationDelay: '0.2s' }}>
          <span className="ai-icon">✨</span>
          <p style={{ margin: 0, fontWeight: 500 }}>{metrics.aiInsight}</p>
        </div>
      )}

      {/* Detailed Pay & Advice Summary */}
      {metrics?.detailedSummary && (
        <div className="glass-panel ai-insight animate-pop" style={{ animationDelay: '0.25s', flexDirection: 'column', alignItems: 'flex-start' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
            <span className="ai-icon" style={{animation: 'none'}}>🤖</span>
            <h3 style={{ margin: 0, color: 'var(--accent-color)' }}>AI Pay & Advice Summary</h3>
          </div>
          <p style={{ margin: 0, color: 'var(--text-primary)', lineHeight: '1.6', fontSize: '1.05rem' }}>
            {metrics.detailedSummary}
          </p>
        </div>
      )}

      <div className="controls-row animate-pop" style={{ animationDelay: '0.3s' }}>
        <button 
          className="simulate-btn" 
          onClick={simulateSync}
          disabled={syncing}
        >
          {syncing ? '🔄 Syncing...' : '📱 Simulate Live SMS'}
        </button>
        
        <button 
          className="export-btn"
          onClick={exportCSV}
        >
          📥 Export CSV
        </button>

        <form onSubmit={handleManualSubmit} className="glass-panel add-transaction-form" style={{flex: 1}}>
          <input 
            type="text" 
            placeholder="AI text parse (e.g. Paid Rs 100)" 
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
          />
          <button type="submit">Parse</button>
        </form>
      </div>

      <div className="glass-panel animate-pop" style={{ padding: '1.5rem', animationDelay: '0.35s' }}>
        <h3 style={{marginTop: 0}}>Explicit Add Form (Guaranteed Storage)</h3>
        <form onSubmit={handleExplicitSubmit} className="explicit-form">
          <div className="form-row">
            <input type="text" placeholder="Description (e.g. Amazon)" value={desc} onChange={e => setDesc(e.target.value)} required />
            <input type="number" placeholder="Amount (e.g. 1500)" value={amt} onChange={e => setAmt(e.target.value)} required />
            <select value={cat} onChange={e => setCat(e.target.value)}>
              <option value="Food & Dining">Food & Dining</option>
              <option value="Travel">Travel</option>
              <option value="Shopping">Shopping</option>
              <option value="Utilities">Utilities</option>
              <option value="Salary">Salary</option>
              <option value="Miscellaneous">Miscellaneous</option>
            </select>
            <button type="submit">Save</button>
          </div>
        </form>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', marginTop: '2rem' }}>Loading Dashboard...</div>
      ) : (
        <>
          <input 
            type="text" 
            className="search-input animate-pop" 
            style={{ animationDelay: '0.4s' }}
            placeholder="🔍 Search transactions by name or category..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <AnalyticsBlock metrics={metrics} />
          <TransactionList 
            transactions={filteredTransactions} 
            onUpdateCategory={handleUpdateCategory} 
          />
          
          <h2 style={{ marginTop: '3rem' }}>Kanban Board View (Mixed Layout)</h2>
          <div className="kanban-board">
            {[...new Set(filteredTransactions.map(t => t.category))].map(category => {
              const categoryTxs = filteredTransactions.filter(t => t.category === category);
              const categoryTotal = categoryTxs.reduce((sum, t) => sum + t.amount, 0);
              
              return (
                <div key={category} className="kanban-column glass-panel" style={{ padding: '1rem', border: '1px solid rgba(255,255,255,0.05)' }}>
                  <div className="kanban-column-header">
                    <span>{category}</span>
                    <span className={categoryTotal > 0 ? 'positive' : 'negative'}>
                      {categoryTotal > 0 ? '+' : ''}₹{Math.abs(categoryTotal).toLocaleString()}
                    </span>
                  </div>
                  <div style={{ marginTop: '1rem' }}>
                    <TransactionList 
                      transactions={categoryTxs} 
                      onUpdateCategory={handleUpdateCategory} 
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

export default App;
