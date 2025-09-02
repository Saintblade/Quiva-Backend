"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
// quick-test.ts
const ethers_1 = require("ethers");
function quickTest() {
    return __awaiter(this, void 0, void 0, function* () {
        const API = 'http://localhost:3000/api/auth';
        // Create test wallet
        const wallet = new ethers_1.ethers.Wallet(process.env.PRIVATE_KEY || '0x96ff29b830b40e6eb20d34d13b89340a9ad65f45597f0b7612469081ab6f2567'); // Example private key for testing
        console.log('Testing with wallet:', wallet.address);
        // 1. Get message
        const msgRes = yield fetch(`${API}/wallet/message`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ walletAddress: wallet.address })
        });
        const { message } = yield msgRes.json();
        console.log('Message to sign:', message);
        // 2. Sign it
        const signature = yield wallet.signMessage(message);
        console.log('Signature:', signature);
        // 3. Verify
        const verifyRes = yield fetch(`${API}/wallet/verify`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                walletAddress: wallet.address,
                message,
                signature
            })
        });
        const result = yield verifyRes.json();
        console.log('Authentication result:', result);
    });
}
quickTest();
