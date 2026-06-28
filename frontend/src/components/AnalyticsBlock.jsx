import React, { useEffect, useState } from 'react';

const COLORS = {
  "Food & Dining": "var(--cat-food)",
  "Travel": "var(--cat-travel)",
  "Salary": "var(--cat-salary)",
  "Shopping": "var(--cat-shopping)",
  "Utilities": "var(--cat-utilities)",
  "Miscellaneous": "var(--cat-misc)"
};

export default function AnalyticsBlock({ metrics }) {
  const [animate, setAnimate] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setAnimate(true), 50);
    return () => clearTimeout(timer);
  }, [metrics]);

  if (!metrics) return null;
  
  const { categories, totalSpent } = metrics;
  const spendCategories = Object.entries(categories).filter(([key]) => key !== 'Salary');
  
  const BUDGET = 50000;
  const budgetPercentage = Math.min(totalSpent > 0 ? (totalSpent / BUDGET) * 100 : 0, 100);
  
  return (
    <div className="glass-panel analytics-container animate-pop" style={{ animationDelay: '0.4s' }}>
      <div className="analytics-header">
        <h2>Spend Breakdown</h2>
        <div className="total-spent">
          Total: <span>₹{totalSpent.toLocaleString()}</span>
        </div>
      </div>

      <div className="progress-track" style={{ marginBottom: '1.5rem', paddingBottom: '1.5rem', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
        <div className="track-header" style={{ color: 'var(--text-primary)', fontWeight: 'bold' }}>
          <span>Monthly Budget (₹50,000)</span>
          <span style={{ color: budgetPercentage >= 100 ? 'var(--danger-color)' : 'var(--success-color)' }}>
            ₹{(BUDGET - totalSpent).toLocaleString()} Left
          </span>
        </div>
        <div className="track-bar-bg" style={{ height: '12px', borderRadius: '6px' }}>
          <div 
            className="track-bar-fill animate-bar" 
            style={{ 
              width: animate ? `${budgetPercentage}%` : '0%',
              backgroundColor: budgetPercentage >= 100 ? 'var(--danger-color)' : (budgetPercentage > 80 ? 'var(--warning-color)' : 'var(--accent-color)'),
              borderRadius: '6px'
            }}
          />
        </div>
      </div>
      
      <div className="progress-tracks">
        {spendCategories.map(([cat, amount]) => {
          const percentage = totalSpent > 0 ? (amount / totalSpent) * 100 : 0;
          
          return (
            <div className="progress-track" key={cat}>
              <div className="track-header">
                <span>{cat}</span>
                <span>₹{amount.toLocaleString()} ({percentage.toFixed(1)}%)</span>
              </div>
              <div className="track-bar-bg">
                <div 
                  className="track-bar-fill animate-bar" 
                  style={{ 
                    width: animate ? `${percentage}%` : '0%',
                    backgroundColor: COLORS[cat] || COLORS["Miscellaneous"]
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
