// Simple test to debug the issue
const testText = "Medical Bill\nTotal: INR 1200 | Paid: 1000 | Due: 200 | Discount: 10%";

console.log('Testing regex patterns...');

// Test the patterns from RegexContextStrategy
const patterns = [
    {
        pattern: /(?:total\s*:?|bill\s*:?|total\s+amount\s*:?|grand\s+total\s*:?|final\s+amount\s*:?)\s*[$₹€£]?[\s]*[\d,]+\.?\d*/gi,
        type: 'total_bill'
    },
    {
        pattern: /(?:paid\s*:?|payment\s*:?|received\s*:?|collected\s*:?)\s*[$₹€£]?[\s]*[\d,]+\.?\d*/gi,
        type: 'paid'
    },
    {
        pattern: /(?:due\s*:?|balance\s*:?|outstanding\s*:?|remaining\s*:?|pending\s*:?)\s*[$₹€£]?[\s]*[\d,]+\.?\d*/gi,
        type: 'due'
    },
    {
        pattern: /(?:discount\s*:?|deduction\s*:?|rebate\s*:?|off\s*:?)\s*[$₹€£]?[\s]*[\d,]+\.?\d*(?:\s*%)?/gi,
        type: 'discount'
    }
];

console.log('Text to test:', testText);
console.log('\nPattern matching results:');

patterns.forEach(({ pattern, type }) => {
    const matches = testText.match(pattern);
    console.log(`${type}:`, matches);
});

// Test individual amounts
const amounts = [1200, 1000, 200, 10];
console.log('\nTesting individual amounts:');

amounts.forEach(amount => {
    const amountStr = amount.toString();
    const amountIndex = testText.indexOf(amountStr);
    
    if (amountIndex !== -1) {
        const contextStart = Math.max(0, amountIndex - 50);
        const contextEnd = Math.min(testText.length, amountIndex + amountStr.length + 50);
        const context = testText.substring(contextStart, contextEnd);
        
        console.log(`Amount ${amount}:`);
        console.log(`  Context: "${context}"`);
        
        // Check for specific patterns
        if (context.toLowerCase().includes('total')) {
            console.log(`  → Should be: total_bill`);
        } else if (context.toLowerCase().includes('paid')) {
            console.log(`  → Should be: paid`);
        } else if (context.toLowerCase().includes('due')) {
            console.log(`  → Should be: due`);
        } else if (context.toLowerCase().includes('discount')) {
            console.log(`  → Should be: discount`);
        } else {
            console.log(`  → Unknown context`);
        }
    }
});
