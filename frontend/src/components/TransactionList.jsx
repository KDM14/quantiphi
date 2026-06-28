import React from 'react';
import { ShoppingBag, Plane, Briefcase, HelpCircle, Gift } from 'lucide-react';

const ICONS = {
  "Food & Dining": <ShoppingBag size={20} color="var(--cat-food)" />,
  "Travel": <Plane size={20} color="var(--cat-travel)" />,
  "Salary": <Briefcase size={20} color="var(--cat-salary)" />,
  "Miscellaneous": <HelpCircle size={20} color="var(--cat-misc)" />
};

export default function TransactionList({ transactions, onUpdateCategory }) {
  
  const handleCategoryChange = (id, e) => {
    onUpdateCategory(id, e.target.value);
  };
  
  return (
    <div className="transaction-list">
      {transactions.map(tx => (
        <div key={tx.id} style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <div className="glass-panel transaction-card">
            <div className="tx-left">
              <div className="tx-icon">
                {ICONS[tx.category] || ICONS["Miscellaneous"]}
              </div>
              <div className="tx-details">
                <h3>{tx.description}</h3>
                <p>{new Date(tx.date).toLocaleDateString()} • {new Date(tx.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
              </div>
            </div>
            
            <div className="tx-right">
              <div className={`tx-amount ${tx.amount > 0 ? 'positive' : 'negative'}`}>
                {tx.amount > 0 ? '+' : ''}{tx.amount > 0 ? '₹' : '-₹'}{Math.abs(tx.amount).toLocaleString()}
              </div>
              
              <select 
                className="category-select" 
                value={tx.category} 
                onChange={(e) => handleCategoryChange(tx.id, e)}
              >
                <option value="Food & Dining">Food & Dining</option>
                <option value="Travel">Travel</option>
                <option value="Salary">Salary</option>
                <option value="Miscellaneous">Miscellaneous</option>
              </select>
            </div>
          </div>
          
          {/* Vibe Check: Cashback Expected Savings Row */}
          {tx.expectedSavings > 0 && (
            <div className="expected-savings">
              <Gift size={16} />
              <span>Expected Savings: ₹{tx.expectedSavings.toFixed(2)} (Cashback/Rewards)</span>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
