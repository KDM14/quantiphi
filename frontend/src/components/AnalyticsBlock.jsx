import React from 'react';

const COLORS = {
  "Food & Dining": "var(--cat-food)",
  "Travel": "var(--cat-travel)",
  "Salary": "var(--cat-salary)",
  "Miscellaneous": "var(--cat-misc)"
};

export default function AnalyticsBlock({ metrics }) {
  if (!metrics) return null;
  
  const { categories, totalSpent } = metrics;
  
  // Exclude Salary from spend progress tracks
  const spendCategories = Object.entries(categories).filter(([key]) => key !== 'Salary');
  
  return (
    <div className="glass-panel analytics-container">
      <div className="analytics-header">
        <h2>Analytics</h2>
        <div className="total-spent">
          Total Spent: <span>₹{totalSpent.toLocaleString()}</span>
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
                  className="track-bar-fill" 
                  style={{ 
                    width: `${percentage}%`,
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
