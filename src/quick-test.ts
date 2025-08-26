// quick-test.ts
import { ethers } from 'ethers';

async function quickTest() {
    const API = 'http://localhost:3000/api/auth';
    
    // Create test wallet
    const wallet = ethers.Wallet.createRandom();
    
    console.log('Testing with wallet:', wallet.address);
    
    // 1. Get message
    const msgRes = await fetch(`${API}/wallet/message`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ walletAddress: wallet.address })
    });
    const { message } = await msgRes.json();
    
    // 2. Sign it
    const signature = await wallet.signMessage(message);
    
    // 3. Verify
    const verifyRes = await fetch(`${API}/wallet/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            walletAddress: wallet.address,
            message,
            signature
        })
    });
    
    const result = await verifyRes.json();
    console.log('Authentication result:', result);
}

quickTest();