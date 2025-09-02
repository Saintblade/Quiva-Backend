// quick-test.ts
import { ethers } from 'ethers';

async function quickTest() {
    const API = 'http://localhost:3000/api/auth';
    
    // Create test wallet
    const wallet = new ethers.Wallet(process.env.PRIVATE_KEY || '0x96ff29b830b40e6eb20d34d13b89340a9ad65f45597f0b7612469081ab6f2567'); // Example private key for testing

    console.log('Testing with wallet:', wallet.address);
    
    // 1. Get message
    const msgRes = await fetch(`${API}/wallet/message`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ walletAddress: wallet.address })
    });
    const { message } = await msgRes.json();
    console.log('Message to sign:', message);
    
    // 2. Sign it
    const signature = await wallet.signMessage(message);
    console.log('Signature:', signature);
    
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