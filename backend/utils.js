function parseTransaction(rawText) {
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
    if (text.includes('received') || text.includes('credited') || text.includes('refund')) {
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
    } else if (isIncoming && (text.includes('salary') || text.includes('payroll'))) {
        category = "Salary";
    }
    
    // Vibe Check: Cashback Rule
    let expectedSavings = null;
    if (!isIncoming && (text.includes('cashback') || text.includes('reward'))) {
        // Simulate a 5% projected reward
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
        "Salary": 0,
        "Miscellaneous": 0
    };
    
    let totalSpent = 0;
    let totalReceived = 0;
    
    transactions.forEach(tx => {
        if (tx.amount < 0) {
            totalSpent += Math.abs(tx.amount);
            if (categories[tx.category] !== undefined) {
                categories[tx.category] += Math.abs(tx.amount);
            } else {
                // Initialize if category is dynamic, but we stick to defaults
                categories["Miscellaneous"] += Math.abs(tx.amount);
            }
        } else {
            totalReceived += tx.amount;
            if (tx.category === "Salary") {
                categories["Salary"] += tx.amount;
            } else if (categories[tx.category] !== undefined) {
                categories[tx.category] += tx.amount;
            } else {
                 categories["Miscellaneous"] += tx.amount;
            }
        }
    });
    
    return {
        categories,
        totalSpent,
        totalReceived
    };
}

module.exports = { parseTransaction, calculateMetrics };
