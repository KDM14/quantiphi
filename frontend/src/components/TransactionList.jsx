import React, { useState } from 'react';

const EMOJIS = {
  "Food & Dining": "🍔",
  "Travel": "✈️",
  "Salary": "💰",
  "Shopping": "🛍️",
  "Utilities": "⚡",
  "Miscellaneous": "📦"
};

export default function TransactionList({ transactions, onUpdateCategory }) {
  const [customCategoryId, setCustomCategoryId] = useState(null);
  const [customText, setCustomText] = useState("");

  const handleCategoryChange = (id, e) => {
    if (e.target.value === "CUSTOM") {
      setCustomCategoryId(id);
      setCustomText("");
    } else {
      onUpdateCategory(id, e.target.value);
    }
  };

  const submitCustomCategory = (id) => {
    if (customText.trim()) {
      onUpdateCategory(id, customText.trim());
    }
    setCustomCategoryId(null);
  };

  if (!transactions || transactions.length === 0) {
    return (
      <div className="glass-panel empty-state">
        <p>No transactions yet.</p>
      </div>
    );
  }
  
  return (
    <div className="transaction-list animate-pop" style={{ animationDelay: '0.5s' }}>
      {transactions.map(tx => (
        <div key={tx.id} className="transaction-card-wrapper animate-pop">
          <div className="glass-panel transaction-card">
            <div className="tx-left">
              <div className="tx-icon">
                {EMOJIS[tx.category] || EMOJIS["Miscellaneous"]}
              </div>
              <div className="tx-details">
                <h3>{tx.description}</h3>
                <p>{new Date(tx.date).toLocaleDateString()} • {new Date(tx.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
              </div>
            </div>
            
            <div className="tx-right">
              <div className={`tx-amount ${tx.amount > 0 ? 'positive' : 'negative'}`}>
                {tx.amount > 0 ? '+' : '-'}{tx.amount > 0 ? '₹' : '₹'}{Math.abs(tx.amount).toLocaleString()}
              </div>
              
              {customCategoryId === tx.id ? (
                <div style={{display: 'flex', gap: '0.5rem'}}>
                  <input 
                    autoFocus
                    type="text" 
                    value={customText} 
                    onChange={e => setCustomText(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === 'Enter') submitCustomCategory(tx.id);
                      if (e.key === 'Escape') setCustomCategoryId(null);
                    }}
                    onBlur={() => setCustomCategoryId(null)}
                    className="category-select"
                    style={{padding: '0.25rem 0.5rem', marginBottom: 0, fontSize: '0.875rem', width: '120px'}}
                    placeholder="Type name..."
                  />
                </div>
              ) : (
                <select 
                  className="category-select" 
                  value={tx.category} 
                  onChange={(e) => handleCategoryChange(tx.id, e)}
                >
                  <option value="Food & Dining">🍔 Food & Dining</option>
                  <option value="Travel">✈️ Travel</option>
                  <option value="Shopping">🛍️ Shopping</option>
                  <option value="Utilities">⚡ Utilities</option>
                  <option value="Salary">💰 Salary</option>
                  <option value="Miscellaneous">📦 Miscellaneous</option>
                  {!["Food & Dining", "Travel", "Shopping", "Utilities", "Salary", "Miscellaneous"].includes(tx.category) && (
                    <option value={tx.category}>✨ {tx.category}</option>
                  )}
                  <option value="CUSTOM">➕ Add Custom Name...</option>
                </select>
              )}
            </div>
          </div>
          
          {/* Vibe Check: Cashback Expected Savings Row */}
          {tx.expectedSavings > 0 && (
            <div className="expected-savings animate-pop">
              <span>🎁 Expected Savings: ₹{tx.expectedSavings.toFixed(2)} (Cashback/Rewards)</span>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
