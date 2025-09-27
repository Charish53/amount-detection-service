#!/usr/bin/env node

// Simple test script to debug the context classification issue
import { RegexContextStrategy } from './src/strategies/RegexContextStrategy';

async function testContextClassification() {
    console.log('🧪 Testing Context Classification...');
    
    const strategy = new RegexContextStrategy();
    
    const testText = "Medical Bill\nTotal: INR 1200 | Paid: 1000 | Due: 200 | Discount: 10%";
    const testTokens = ["1200", "1000", "200", "10%"];
    
    console.log('Input text:', testText);
    console.log('Input tokens:', testTokens);
    
    try {
        const result = await strategy.classify(testText, testTokens, "INR");
        console.log('✅ Classification result:', JSON.stringify(result, null, 2));
    } catch (error) {
        console.error('❌ Classification failed:', error);
    }
}

testContextClassification().catch(console.error);
