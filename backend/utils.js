function parseTransaction(rawText) {
    if (!rawText || typeof rawText !== 'string' || rawText.trim() === '') {
        throw new Error('Invalid transaction string');
    }
    
    const text = rawText.toLowerCase();
    let category = "Miscellaneous";
    let amount = 0;
    
    // Extract amount using regex
    const amountMatch = rawText.match(/Rs\.?\s*([\d,]+(\.\d+)?)/i) || rawText.match(/₹\s*([\d,]+(\.\d+)?)/i);
    if (amountMatch) {
        amount = parseFloat(amountMatch[1].replace(/,/g, ''));
    } else {
        // Fallback for just numbers if Rs/₹ is missing
        const fallbackMatch = rawText.match(/(\d+(\.\d+)?)/);
        if (fallbackMatch) amount = parseFloat(fallbackMatch[1]);
    }
    
    // Determine if incoming or outgoing (basic heuristic)
    let isIncoming = false;
    if (text.includes('received') || text.includes('credited') || text.includes('refund') || text.includes('neft from')) {
        isIncoming = true;
    } else if (text.includes('paid') || text.includes('debited') || text.includes('sent')) {
        isIncoming = false;
        if (amount > 0) amount = -amount;
    } else {
        // Default to negative if ambiguous
        if (amount > 0) amount = -amount;
    }
    
    // Keyword Matching for Categories
    if (text.includes('zomato') || text.includes('swiggy') || text.includes('food')) {
        category = "Food & Dining";
    } else if (text.includes('uber') || text.includes('ola') || text.includes('irctc') || text.includes('flight')) {
        category = "Travel";
    } else if (text.includes('amazon') || text.includes('flipkart') || text.includes('myntra') || text.includes('meesho')) {
        category = "Shopping";
    } else if (text.includes('airtel') || text.includes('jio') || text.includes('netflix') || text.includes('spotify') || text.includes('bsnl')) {
        category = "Utilities";
    } else if (isIncoming && (text.includes('salary') || text.includes('payroll') || text.includes('credited by'))) {
        category = "Salary";
    }
    
    // Vibe Check: Cashback Rule
    let expectedSavings = null;
    if (!isIncoming && (text.includes('cashback') || text.includes('reward'))) {
        // Simulate a 5% projected reward based on outbound amount
        expectedSavings = Math.abs(amount) * 0.05;
    }
    
    return {
        description: rawText,
        amount,
        category,
        expectedSavings
    };
}

function calculateMetrics(transactions) {
    const categories = {
        "Food & Dining": 0,
        "Travel": 0,
        "Shopping": 0,
        "Utilities": 0,
        "Salary": 0,
        "Miscellaneous": 0
    };
    
    let totalSpent = 0;
    let totalReceived = 0;
    
    transactions.forEach(tx => {
        if (categories[tx.category] === undefined) {
            categories[tx.category] = 0;
        }

        if (tx.amount < 0) {
            totalSpent += Math.abs(tx.amount);
            categories[tx.category] += Math.abs(tx.amount);
        } else {
            totalReceived += tx.amount;
            categories[tx.category] += tx.amount;
        }
    });

    // Calculate Vibe Score
    let vibeScore = 50;
    if (totalReceived === 0 && totalSpent > 0) {
        vibeScore = 15;
    } else if (totalReceived > 0) {
        // Scale: if spend = receive, score = 50. If spend = 0, score = 100
        const ratio = (totalReceived - totalSpent) / totalReceived;
        vibeScore = Math.min(100, Math.max(0, ratio * 50 + 50));
    }
    
    let vibeStatus = "⚖️ Balanced";
    if (vibeScore >= 80) vibeStatus = "🤑 Elite Saver";
    else if (vibeScore >= 50) vibeStatus = "⚖️ Balanced";
    else if (vibeScore >= 20) vibeStatus = "💸 Heavy Spender";
    else vibeStatus = "🚨 Danger Zone";

    // AI Insight
    let highestCategory = null;
    let highestSpend = 0;
    Object.entries(categories).forEach(([cat, amount]) => {
        if (cat !== 'Salary' && amount > highestSpend) {
            highestSpend = amount;
            highestCategory = cat;
        }
    });

    let aiInsight = "Keep tracking your expenses to build good financial habits.";
    if (highestCategory === "Food & Dining") {
        aiInsight = "You're spending heavily on Food. Maybe try cooking tonight?";
    } else if (highestCategory === "Shopping") {
        aiInsight = "Looks like a shopping spree! Make sure you actually need these items.";
    } else if (highestCategory === "Travel") {
        aiInsight = "You're moving around a lot. Can you optimize your commutes?";
    }

    // New Detailed Pay Summary
    let savingsRate = totalReceived > 0 ? ((totalReceived - totalSpent) / totalReceived * 100).toFixed(1) : 0;
    let detailedSummary = `You have received ₹${totalReceived.toLocaleString()} in total income. `;
    if (totalSpent > totalReceived) {
        detailedSummary += `🚨 Warning: You have overspent your income by ₹${(totalSpent - totalReceived).toLocaleString()}. It is highly suggested to cut back on discretionary spending immediately.`;
    } else if (totalReceived > 0) {
        detailedSummary += `You are successfully saving ${savingsRate}% of your incoming pay. `;
        if (savingsRate >= 20) detailedSummary += "Excellent job! You are adhering to the golden 50/30/20 budget rule.";
        else detailedSummary += "Try to aim for at least a 20% savings rate for better long-term financial health.";
    } else {
        detailedSummary = "Add some incoming salary or pay transactions to generate your personalized financial advice summary.";
    }

    return {
        categories,
        totalSpent,
        totalReceived,
        netBalance: totalReceived - totalSpent,
        vibeScore: Math.round(vibeScore),
        vibeStatus,
        aiInsight,
        detailedSummary
    };
}

module.exports = { parseTransaction, calculateMetrics };
