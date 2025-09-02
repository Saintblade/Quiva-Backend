"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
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
exports.MessageSigner = void 0;
// signature-generator.ts - Standalone Message Signature Generator
const ethers_1 = require("ethers");
const readline = __importStar(require("readline"));
class MessageSigner {
    constructor() {
        this.rl = readline.createInterface({
            input: process.stdin,
            output: process.stdout
        });
    }
    ask(question) {
        return __awaiter(this, void 0, void 0, function* () {
            return new Promise((resolve) => {
                this.rl.question(question, (answer) => {
                    resolve(answer.trim());
                });
            });
        });
    }
    askYesNo(question) {
        return __awaiter(this, void 0, void 0, function* () {
            const answer = yield this.ask(`${question} (y/n): `);
            return answer.toLowerCase().startsWith('y');
        });
    }
    start() {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🖊️  Ethereum Message Signature Generator');
            console.log('='.repeat(50));
            try {
                yield this.showMenu();
            }
            catch (error) {
                console.error('\n💥 Error:', error.message);
            }
            finally {
                this.rl.close();
            }
        });
    }
    showMenu() {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('\n📋 Choose an option:');
            console.log('1. 🔑 Sign message with private key');
            console.log('2. 🎲 Generate test wallet and sign');
            console.log('3. ✅ Verify existing signature');
            console.log('4. 🌐 Show online signing tools');
            console.log('5. 🦊 Show MetaMask instructions');
            console.log('6. ❌ Exit');
            const choice = yield this.ask('\nSelect option (1-6): ');
            switch (choice) {
                case '1':
                    yield this.signWithPrivateKey();
                    break;
                case '2':
                    yield this.generateAndSign();
                    break;
                case '3':
                    yield this.verifySignature();
                    break;
                case '4':
                    yield this.showOnlineTools();
                    break;
                case '5':
                    yield this.showMetaMaskInstructions();
                    break;
                case '6':
                    console.log('👋 Goodbye!');
                    return;
                default:
                    console.log('❌ Invalid option');
                    yield this.showMenu();
            }
            // const continueUsing = await this.askYesNo('\nDo you want to perform another action?');
            // if (continueUsing) {
            //   await this.showMenu();
            // }
        });
    }
    signWithPrivateKey() {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('\n🔑 Sign Message with Private Key');
            console.log('-'.repeat(40));
            const privateKey = yield this.ask('Enter your private key (with or without 0x): ');
            const message = yield this.ask('Enter message to sign: ');
            try {
                const wallet = new ethers_1.ethers.Wallet(privateKey.startsWith('0x') ? privateKey : '0x' + privateKey);
                console.log(`\n📍 Wallet Address: ${wallet.address}`);
                console.log(`📝 Message: ${message}`);
                console.log('\n🖊️  Signing...');
                const signature = yield wallet.signMessage(message);
                console.log('\n✅ SIGNATURE GENERATED:');
                console.log('━'.repeat(80));
                console.log(signature);
                console.log('━'.repeat(80));
                // Verify the signature
                const recoveredAddress = ethers_1.ethers.verifyMessage(message, signature);
                const isValid = recoveredAddress.toLowerCase() === wallet.address.toLowerCase();
                console.log(`\n🔍 Verification: ${isValid ? '✅ VALID' : '❌ INVALID'}`);
                console.log(`📋 Recovered Address: ${recoveredAddress}`);
                // Show copy-paste ready format
                console.log('\n📋 Copy-Paste Ready:');
                console.log(`Wallet Address: ${wallet.address}`);
                console.log(`Message: ${message}`);
                console.log(`Signature: ${signature}`);
            }
            catch (error) {
                console.error('❌ Signing failed:', error.message);
                if (error.message.includes('invalid private key')) {
                    console.log('💡 Make sure your private key is 64 hex characters long');
                    console.log('💡 Example: 0x1234567890abcdef... (66 chars total with 0x)');
                }
            }
        });
    }
    generateAndSign() {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('\n🎲 Generate Test Wallet and Sign Message');
            console.log('-'.repeat(40));
            const message = yield this.ask('Enter message to sign: ');
            // Generate random wallet
            // const wallet = ethers.Wallet.createRandom();
            const wallet = new ethers_1.ethers.Wallet(process.env.PRIVATE_KEY || '0x96ff29b830b40e6eb20d34d13b89340a9ad65f45597f0b7612469081ab6f2567'); // Example private key for testing
            console.log('\n🆕 Generated Test Wallet:');
            console.log(`📍 Address: ${wallet.address}`);
            console.log(`🔑 Private Key: ${wallet.privateKey}`);
            console.log('⚠️  This is a TEST wallet - do not send real funds!');
            const proceedSigning = yield this.askYesNo('\nProceed with signing?');
            if (!proceedSigning)
                return;
            try {
                console.log('\n🖊️  Signing message...');
                const signature = yield wallet.signMessage(message);
                console.log('\n✅ SIGNATURE GENERATED:');
                console.log('━'.repeat(80));
                console.log(signature);
                console.log('━'.repeat(80));
                console.log('\n📋 Complete Information:');
                console.log(`Wallet Address: ${wallet.address}`);
                console.log(`Private Key: ${wallet.privateKey}`);
                console.log(`Message: ${message}`);
                console.log(`Signature: ${signature}`);
                const saveToFile = yield this.askYesNo('\nSave wallet info to file?');
                if (saveToFile) {
                    yield this.saveWalletInfo(wallet, message, signature);
                }
            }
            catch (error) {
                console.error('❌ Signing failed:', error.message);
            }
        });
    }
    verifySignature() {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('\n✅ Verify Existing Signature');
            console.log('-'.repeat(40));
            const message = yield this.ask('Enter original message: ');
            const signature = yield this.ask('Enter signature to verify: ');
            const expectedAddress = yield this.ask('Enter expected wallet address (optional): ');
            try {
                const recoveredAddress = ethers_1.ethers.verifyMessage(message, signature);
                console.log('\n🔍 Verification Results:');
                console.log(`📋 Recovered Address: ${recoveredAddress}`);
                if (expectedAddress) {
                    const isValid = recoveredAddress.toLowerCase() === expectedAddress.toLowerCase();
                    console.log(`✅ Matches Expected: ${isValid ? 'YES' : 'NO'}`);
                    if (!isValid) {
                        console.log(`❌ Expected: ${expectedAddress}`);
                        console.log(`❌ Got: ${recoveredAddress}`);
                    }
                }
                else {
                    console.log('✅ Signature is cryptographically valid');
                }
            }
            catch (error) {
                console.error('❌ Verification failed:', error.message);
                console.log('💡 Check that your signature and message are correct');
            }
        });
    }
    showOnlineTools() {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('\n🌐 Online Message Signing Tools');
            console.log('━'.repeat(50));
            console.log('\n🔧 FOR TESTING ONLY (Never use with real funds):');
            console.log('\n1. 📱 MyCrypto Message Signing:');
            console.log('   URL: https://app.mycrypto.com/sign-message');
            console.log('   • Paste your private key');
            console.log('   • Enter your message');
            console.log('   • Copy the signature');
            console.log('\n2. 🔍 Etherscan Signature Tool:');
            console.log('   URL: https://etherscan.io/verifiedSignatures');
            console.log('   • For verifying signatures');
            console.log('   • Paste message and signature to verify');
            console.log('\n3. 🛠️ MyEtherWallet:');
            console.log('   URL: https://www.myetherwallet.com/');
            console.log('   • Go to "Message" tab');
            console.log('   • Sign with private key or hardware wallet');
            console.log('\n4. 🧰 Remix IDE:');
            console.log('   URL: https://remix.ethereum.org/');
            console.log('   • Use web3.js in the console');
            console.log('   • web3.eth.personal.sign(message, account)');
            console.log('\n⚠️  SECURITY WARNING:');
            console.log('   • Only use test private keys online');
            console.log('   • Never paste real private keys into web tools');
            console.log('   • Always verify tools are legitimate');
        });
    }
    showMetaMaskInstructions() {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('\n🦊 MetaMask Message Signing Instructions');
            console.log('━'.repeat(50));
            const message = yield this.ask('Enter the message you want to sign: ');
            const walletAddress = yield this.ask('Enter your wallet address: ');
            console.log('\n📱 Step-by-Step Instructions:');
            console.log('\n1. 🌐 Open your browser with MetaMask installed');
            console.log('2. 🔓 Make sure MetaMask is unlocked');
            console.log('3. ⚙️  Press F12 to open Developer Console');
            console.log('4. 📋 Copy and paste this code:');
            console.log('\n' + '─'.repeat(60));
            console.log('// MetaMask Message Signing Code');
            console.log(`ethereum.request({`);
            console.log(`  method: 'personal_sign',`);
            console.log(`  params: [`);
            console.log(`    '${message}',`);
            console.log(`    '${walletAddress}'`);
            console.log(`  ]`);
            console.log('}).then(signature => {');
            console.log('  console.log("✅ Signature:", signature);');
            console.log('  // Copy the signature from here');
            console.log('}).catch(error => {');
            console.log('  console.error("❌ Error:", error);');
            console.log('});');
            console.log('─'.repeat(60));
            console.log('\n5. 📝 Press Enter to run the code');
            console.log('6. 🖊️  MetaMask will pop up asking you to sign');
            console.log('7. ✅ Click "Sign" in MetaMask');
            console.log('8. 📋 Copy the signature from the console');
            console.log('\n💡 Alternative Method (if above doesn\'t work):');
            console.log('─'.repeat(60));
            console.log('// Alternative signing method');
            console.log(`web3.eth.personal.sign('${message}', '${walletAddress}')`);
            console.log('.then(signature => console.log("Signature:", signature));');
            console.log('─'.repeat(60));
            console.log('\n🔍 Troubleshooting:');
            console.log('• Make sure MetaMask is connected to the correct account');
            console.log('• Ensure the wallet address matches your active account');
            console.log('• Check that MetaMask is unlocked');
            console.log('• Try refreshing the page if ethereum object is undefined');
        });
    }
    saveWalletInfo(wallet, message, signature) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const fs = require('fs');
                const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
                const filename = `test-wallet-${timestamp}.txt`;
                const content = `
Test Wallet Information
Generated: ${new Date().toISOString()}

⚠️  FOR TESTING PURPOSES ONLY - DO NOT SEND REAL FUNDS ⚠️

Wallet Address: ${wallet.address}
Private Key: ${wallet.privateKey}

Message Signed: ${message}
Signature: ${signature}

🔍 Verification:
Recovered Address: ${ethers_1.ethers.verifyMessage(message, signature)}
Valid: ${ethers_1.ethers.verifyMessage(message, signature) === wallet.address}

💡 Usage:
- Use this wallet address for testing NFT minting
- Use the signature for wallet authentication
- Keep this private key safe for future testing
`;
                fs.writeFileSync(filename, content);
                console.log(`✅ Wallet info saved to: ${filename}`);
            }
            catch (error) {
                console.error('❌ Failed to save wallet info:', error.message);
            }
        });
    }
}
exports.MessageSigner = MessageSigner;
// CLI execution
function main() {
    return __awaiter(this, void 0, void 0, function* () {
        const signer = new MessageSigner();
        yield signer.start();
    });
}
// Command line usage examples
function showUsageExamples() {
    console.log('\n💡 Quick Examples:');
    console.log('\n🚀 Generate signature for Quiva authentication:');
    console.log('npx ts-node signature-generator.ts');
    console.log('→ Choose option 2 (Generate test wallet)');
    console.log('→ Enter your auth message');
    console.log('→ Use the generated signature in your CLI tool');
    console.log('\n🔧 Manual Node.js signing:');
    console.log('const { ethers } = require("ethers");');
    console.log('const wallet = new ethers.Wallet("YOUR_PRIVATE_KEY");');
    console.log('wallet.signMessage("YOUR_MESSAGE").then(console.log);');
}
if (require.main === module) {
    const args = process.argv.slice(2);
    if (args.includes('--help') || args.includes('-h')) {
        showUsageExamples();
    }
    else {
        main().catch(console.error);
    }
}
