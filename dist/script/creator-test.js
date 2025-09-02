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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.InteractiveCreatorTester = void 0;
const axios_1 = __importDefault(require("axios"));
const readline = __importStar(require("readline"));
const ethers_1 = require("ethers");
const BASE_URL = 'http://localhost:3000';
class InteractiveCreatorTester {
    constructor() {
        this.rl = readline.createInterface({
            input: process.stdin,
            output: process.stdout
        });
        this.session = { comicIds: [] };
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
    askWithDefault(question, defaultValue) {
        return __awaiter(this, void 0, void 0, function* () {
            const answer = yield this.ask(`${question} [${defaultValue}]: `);
            return answer || defaultValue;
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
            console.log('🎨 Welcome to Quiva Interactive Creator Testing Tool!');
            console.log('='.repeat(60));
            try {
                yield this.showMainMenu();
            }
            catch (error) {
                console.error('\n💥 Error:', error.message);
            }
            finally {
                this.rl.close();
            }
        });
    }
    showMainMenu() {
        return __awaiter(this, void 0, void 0, function* () {
            while (true) {
                console.log('\n📋 Main Menu:');
                console.log('1. 🔐 Authentication Flow');
                console.log('2. 🎨 Creator Setup');
                console.log('3. 📖 Create Comics');
                console.log('4. 🆓 Publish Free Comic');
                console.log('5. 💎 NFT Monetization');
                console.log('6. 📊 View My Comics');
                console.log('7. 🔧 Manual API Test');
                console.log('8. ❌ Exit');
                if (this.session.token) {
                    console.log(`\n✅ Logged in as: ${this.session.email}`);
                    console.log(`🎫 Token: ${this.session.token.substring(0, 20)}...`);
                }
                const choice = yield this.ask('\nSelect option (1-8): ');
                switch (choice) {
                    case '1':
                        yield this.authenticationFlow();
                        break;
                    case '2':
                        yield this.creatorSetup();
                        break;
                    case '3':
                        yield this.createComics();
                        break;
                    case '4':
                        yield this.publishFreeComic();
                        break;
                    case '5':
                        yield this.nftMonetization();
                        break;
                    case '6':
                        yield this.viewMyComics();
                        break;
                    case '7':
                        yield this.manualApiTest();
                        break;
                    case '8':
                        console.log('👋 Goodbye!');
                        return;
                    default:
                        console.log('❌ Invalid option. Please try again.');
                }
            }
        });
    }
    authenticationFlow() {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('\n🔐 Authentication Flow');
            console.log('-'.repeat(30));
            const authMethod = yield this.ask('Choose auth method (1=Email, 2=Wallet, 3=Use existing token): ');
            if (authMethod === '3') {
                const token = yield this.ask('Enter your JWT token: ');
                if (token) {
                    this.session.token = token;
                    console.log('✅ Token set successfully');
                    return;
                }
            }
            if (authMethod === '1') {
                yield this.emailAuth();
            }
            else if (authMethod === '2') {
                yield this.walletAuth();
            }
        });
    }
    emailAuth() {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, _b, _c;
            try {
                // Step 1: Get email
                this.session.email = yield this.ask('Enter your email: ');
                // Step 2: Send OTP
                console.log('📧 Sending OTP...');
                yield axios_1.default.post(`${BASE_URL}/api/auth/email/send-otp`, {
                    email: this.session.email
                });
                console.log('✅ OTP sent! Check your email.');
                // Step 3: Get OTP from user
                const otpCode = yield this.ask('Enter the OTP code from your email: ');
                // Step 4: Verify OTP
                console.log('🔐 Verifying OTP...');
                const response = yield axios_1.default.post(`${BASE_URL}/api/auth/email/verify-otp`, {
                    email: this.session.email,
                    code: otpCode
                });
                this.session.token = response.data.token;
                this.session.userId = response.data.user.id;
                console.log('✅ Authentication successful!');
                console.log(`👤 User ID: ${this.session.userId}`);
                console.log(`🎫 Token: ${(_a = this.session.token) === null || _a === void 0 ? void 0 : _a.substring(0, 30)}...`);
                if (response.data.isNewUser) {
                    console.log('🆕 This is a new user - you\'ll need to complete onboarding');
                }
            }
            catch (error) {
                console.error('❌ Email authentication failed:', ((_c = (_b = error.response) === null || _b === void 0 ? void 0 : _b.data) === null || _c === void 0 ? void 0 : _c.message) || error.message);
            }
        });
    }
    // Replace your entire walletAuth method with this:
    walletAuth() {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, _b;
            try {
                console.log('\n🔐 Wallet Authentication Options:');
                console.log('1. 🔑 Use private key (automatic signing)');
                console.log('2. 📝 Manual signing (copy/paste signature)');
                const signingMethod = yield this.ask('Choose signing method (1-2): ');
                if (signingMethod === '1') {
                    // Automatic signing with private key
                    yield this.automaticWalletAuth();
                }
                else {
                    // Manual signing flow
                    yield this.manualWalletAuth();
                }
            }
            catch (error) {
                console.error('❌ Wallet authentication failed:', ((_b = (_a = error.response) === null || _a === void 0 ? void 0 : _a.data) === null || _b === void 0 ? void 0 : _b.message) || error.message);
            }
        });
    }
    // Add this method for automatic signing:
    automaticWalletAuth() {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('\n🔑 Automatic Private Key Signing');
            const privateKey = yield this.ask('Enter private key (or press Enter to generate test wallet): ');
            let wallet;
            if (privateKey) {
                wallet = new ethers_1.ethers.Wallet(privateKey.startsWith('0x') ? privateKey : '0x' + privateKey);
            }
            else {
                wallet = ethers_1.ethers.Wallet.createRandom();
                console.log('🆕 Generated test wallet:');
                console.log(`   Address: ${wallet.address}`);
                console.log(`   Private Key: ${wallet.privateKey}`);
            }
            const walletAddress = wallet.address;
            console.log(`📍 Using wallet: ${walletAddress}`);
            // 1. Get message from server (SAME AS quick-test.ts)
            console.log('📝 Getting message from server...');
            const messageResponse = yield axios_1.default.post(`${BASE_URL}/api/auth/wallet/message`, {
                walletAddress
            });
            const message = messageResponse.data.message;
            console.log('\n📋 Server message to sign:');
            console.log(message);
            // 2. Sign the EXACT server message (SAME AS quick-test.ts)
            console.log('\n🖊️ Signing server message...');
            const signature = yield wallet.signMessage(message);
            console.log(`✅ Signature: ${signature}`);
            // 3. Verify with server (SAME AS quick-test.ts)
            console.log('\n🔐 Verifying with server...');
            const response = yield axios_1.default.post(`${BASE_URL}/api/auth/wallet/verify`, {
                walletAddress,
                message, // ✅ Same message from server
                signature // ✅ Signature for that exact message
            });
            this.session.token = response.data.token;
            this.session.userId = response.data.user.id;
            console.log('✅ Wallet authentication successful!');
        });
    }
    // Add this method for manual signing:
    manualWalletAuth() {
        return __awaiter(this, void 0, void 0, function* () {
            const walletAddress = yield this.ask('Enter your wallet address: ');
            // 1. Get message from server
            console.log('📝 Getting message from server...');
            const messageResponse = yield axios_1.default.post(`${BASE_URL}/api/auth/wallet/message`, {
                walletAddress
            });
            const message = messageResponse.data.message;
            // 2. Show the EXACT message to sign
            console.log('\n📋 EXACT MESSAGE TO SIGN:');
            console.log('='.repeat(80));
            console.log(message);
            console.log('='.repeat(80));
            // 3. Show signing instructions
            console.log('\n🦊 MetaMask Console Method:');
            console.log('1. Open browser with MetaMask');
            console.log('2. Press F12 for Developer Console');
            console.log('3. Paste this code:');
            console.log('   ────────────────────────────────────────');
            console.log(`   ethereum.request({`);
            console.log(`     method: 'personal_sign',`);
            console.log(`     params: ['${message}', '${walletAddress}']`);
            console.log(`   }).then(sig => console.log('Signature:', sig))`);
            console.log('   ────────────────────────────────────────');
            console.log('\n⚠️ IMPORTANT: Copy the signature from the console output');
            // 4. Get signature from user
            const signature = yield this.ask('\n🖊️ Paste the signature here: ');
            // 5. Verify with server using SAME message
            console.log('🔐 Verifying signature...');
            const response = yield axios_1.default.post(`${BASE_URL}/api/auth/wallet/verify`, {
                walletAddress,
                message, // ✅ Same message from server
                signature // ✅ Signature for that exact message
            });
            this.session.token = response.data.token;
            this.session.userId = response.data.user.id;
            console.log('✅ Wallet authentication successful!');
        });
    }
    creatorSetup() {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, _b;
            if (!this.session.token) {
                console.log('❌ Please authenticate first');
                return;
            }
            console.log('\n🎨 Creator Setup');
            console.log('-'.repeat(30));
            try {
                // Step 1: Complete onboarding if needed
                const needsOnboarding = yield this.askYesNo('Do you need to complete user onboarding?');
                if (needsOnboarding) {
                    console.log('👤 User Onboarding...');
                    const username = yield this.ask('Enter username: ');
                    const displayName = yield this.askWithDefault('Enter display name', username);
                    const bio = yield this.askWithDefault('Enter bio', 'I create amazing comics!');
                    const role = yield this.askWithDefault('Enter role (reader/creator)', 'reader');
                    yield axios_1.default.post(`${BASE_URL}/api/user/onboarding`, {
                        username,
                        displayName,
                        bio,
                        role
                    }, {
                        headers: { Authorization: `Bearer ${this.session.token}` }
                    });
                    console.log('✅ User onboarding completed');
                }
                // Step 2: Become creator
                const becomeCreator = yield this.askYesNo('Do you want to upgrade to creator?');
                if (becomeCreator) {
                    console.log('🎭 Creator Upgrade...');
                    const penName = yield this.ask('Enter pen name: ');
                    const genresInput = yield this.askWithDefault('Enter genres (comma-separated)', 'action,adventure,fantasy');
                    const genres = genresInput.split(',').map(g => g.trim());
                    const response = yield axios_1.default.post(`${BASE_URL}/api/creator/become-creator`, {
                        penName,
                        genres,
                        experience: '5 years',
                        motivation: 'Love creating stories'
                    }, {
                        headers: { Authorization: `Bearer ${this.session.token}` }
                    });
                    console.log('✅ Successfully became creator!');
                    console.log(`🎭 Pen Name: ${response.data.user.creatorProfile.penName}`);
                    console.log(`📚 Genres: ${response.data.user.creatorProfile.genres.join(', ')}`);
                }
            }
            catch (error) {
                console.error('❌ Creator setup failed:', ((_b = (_a = error.response) === null || _a === void 0 ? void 0 : _a.data) === null || _b === void 0 ? void 0 : _b.message) || error.message);
            }
        });
    }
    createComics() {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, _b;
            if (!this.session.token) {
                console.log('❌ Please authenticate first');
                return;
            }
            console.log('\n📖 Create Comics');
            console.log('-'.repeat(30));
            const creationType = yield this.ask('Choose creation method (1=Script Builder, 2=File Upload): ');
            try {
                if (creationType === '1') {
                    yield this.createScriptComic();
                }
                else if (creationType === '2') {
                    yield this.createUploadComic();
                }
                else {
                    console.log('❌ Invalid option');
                    return;
                }
            }
            catch (error) {
                console.error('❌ Comic creation failed:', ((_b = (_a = error.response) === null || _a === void 0 ? void 0 : _a.data) === null || _b === void 0 ? void 0 : _b.message) || error.message);
            }
        });
    }
    createScriptComic() {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('📝 Script Builder Mode');
            const title = yield this.ask('Enter comic title: ');
            const description = yield this.ask('Enter description: ');
            const genresInput = yield this.askWithDefault('Enter genres (comma-separated)', 'fantasy,adventure');
            const genres = genresInput.split(',').map(g => g.trim());
            const tagsInput = yield this.askWithDefault('Enter tags (comma-separated)', 'magic,heroes,quest');
            const tags = tagsInput.split(',').map(t => t.trim());
            const response = yield axios_1.default.post(`${BASE_URL}/api/comic/create/script`, {
                title,
                description,
                genre: genres,
                tags
            }, {
                headers: { Authorization: `Bearer ${this.session.token}` }
            });
            const comicId = response.data.comic.id;
            this.session.comicIds.push(comicId);
            console.log('✅ Script comic created!');
            console.log(`🆔 Comic ID: ${comicId}`);
            console.log(`📖 Title: ${response.data.comic.title}`);
            // Optionally save script
            const saveScript = yield this.askYesNo('Do you want to save a script for this comic?');
            if (saveScript) {
                console.log('💾 Saving sample script...');
                yield axios_1.default.post(`${BASE_URL}/api/comic/${comicId}/script`, {
                    title: `${title} - Chapter 1`,
                    frames: [
                        {
                            frameNumber: 1,
                            description: 'Opening scene with dramatic lighting',
                            dialogue: 'The adventure begins...',
                            characterNotes: 'Hero looking determined'
                        }
                    ],
                    characters: [
                        {
                            name: 'Hero',
                            description: 'The main protagonist'
                        }
                    ]
                }, {
                    headers: { Authorization: `Bearer ${this.session.token}` }
                });
                console.log('✅ Script saved successfully');
            }
        });
    }
    createUploadComic() {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('📁 File Upload Mode');
            const title = yield this.ask('Enter comic title: ');
            const description = yield this.ask('Enter description: ');
            const genresInput = yield this.askWithDefault('Enter genres (comma-separated)', 'sci-fi,action');
            const genres = genresInput.split(',').map(g => g.trim());
            const coverImage = yield this.askWithDefault('Enter cover image URL', 'https://via.placeholder.com/300x400?text=Comic+Cover');
            const pageCount = parseInt(yield this.askWithDefault('Number of pages', '3'));
            const pages = [];
            for (let i = 1; i <= pageCount; i++) {
                const pageUrl = yield this.askWithDefault(`Page ${i} URL`, `https://via.placeholder.com/800x1000?text=Page+${i}`);
                pages.push(pageUrl);
            }
            const response = yield axios_1.default.post(`${BASE_URL}/api/comic/create/upload`, {
                title,
                description,
                genre: genres,
                tags: ['uploaded'],
                coverImage,
                pages
            }, {
                headers: { Authorization: `Bearer ${this.session.token}` }
            });
            const comicId = response.data.comic.id;
            this.session.comicIds.push(comicId);
            console.log('✅ Upload comic created!');
            console.log(`🆔 Comic ID: ${comicId}`);
            console.log(`📖 Title: ${response.data.comic.title}`);
            console.log(`📄 Total Pages: ${response.data.comic.totalPages}`);
        });
    }
    publishFreeComic() {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, _b;
            if (!this.session.token) {
                console.log('❌ Please authenticate first');
                return;
            }
            console.log('\n🆓 Publish Free Comic');
            console.log('-'.repeat(30));
            const comicId = yield this.selectComic();
            if (!comicId)
                return;
            try {
                const response = yield axios_1.default.post(`${BASE_URL}/api/comic/${comicId}/publish`, {
                    publishType: 'free'
                }, {
                    headers: { Authorization: `Bearer ${this.session.token}` }
                });
                console.log('✅ Comic published as free!');
                console.log(`📊 Status: ${response.data.comic.status}`);
                console.log(`💰 Type: ${response.data.comic.publishType}`);
            }
            catch (error) {
                console.error('❌ Free publishing failed:', ((_b = (_a = error.response) === null || _a === void 0 ? void 0 : _a.data) === null || _b === void 0 ? void 0 : _b.message) || error.message);
            }
        });
    }
    nftMonetization() {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p;
            if (!this.session.token) {
                console.log('❌ Please authenticate first');
                return;
            }
            console.log('\n💎 NFT Monetization');
            console.log('-'.repeat(30));
            const comicId = yield this.selectComic();
            if (!comicId)
                return;
            try {
                console.log('💰 NFT Pricing & Settings');
                const price = parseFloat(yield this.askWithDefault('Enter price in ETH/MATIC', '0.1'));
                const maxSupply = parseInt(yield this.askWithDefault('Enter max supply', '100'));
                const royaltyPercentage = parseInt(yield this.askWithDefault('Enter royalty percentage', '10'));
                console.log('\n🔄 Publishing as NFT...');
                console.log('⚠️ This will attempt to mint on the blockchain - make sure your wallet is funded!');
                const confirm = yield this.askYesNo('Continue with NFT minting?');
                if (!confirm) {
                    console.log('❌ NFT minting cancelled');
                    return;
                }
                const response = yield axios_1.default.post(`${BASE_URL}/api/comic/${comicId}/publish`, {
                    publishType: 'nft',
                    price,
                    nftDetails: {
                        maxSupply,
                        royaltyPercentage
                    }
                }, {
                    headers: { Authorization: `Bearer ${this.session.token}` }
                });
                console.log('✅ NFT monetization initiated!');
                console.log(`💰 Price: ${response.data.comic.price} ETH`);
                console.log(`📈 Max Supply: ${(_a = response.data.comic.nftDetails) === null || _a === void 0 ? void 0 : _a.maxSupply}`);
                console.log(`💸 Royalty: ${(_b = response.data.comic.nftDetails) === null || _b === void 0 ? void 0 : _b.royaltyPercentage}%`);
                console.log(`🔄 Mint Status: ${(_c = response.data.comic.nftDetails) === null || _c === void 0 ? void 0 : _c.mintStatus}`);
                if (((_d = response.data.comic.nftDetails) === null || _d === void 0 ? void 0 : _d.mintStatus) === 'minted') {
                    console.log('\n🎉 NFT SUCCESSFULLY MINTED!');
                    console.log(`🏷️ Token ID: ${response.data.comic.nftDetails.tokenId}`);
                    console.log(`📜 Contract: ${response.data.comic.nftDetails.contractAddress}`);
                    console.log(`🔗 Transaction: ${response.data.comic.nftDetails.transactionHash}`);
                }
                else if (((_e = response.data.comic.nftDetails) === null || _e === void 0 ? void 0 : _e.mintStatus) === 'pending') {
                    console.log('\n⏳ NFT minting in progress...');
                    console.log('💡 Check your server logs for blockchain transaction details');
                }
                else if (((_f = response.data.comic.nftDetails) === null || _f === void 0 ? void 0 : _f.mintStatus) === 'failed') {
                    console.log('\n❌ NFT minting failed');
                    console.log('🔧 Check your blockchain configuration and wallet balance');
                }
            }
            catch (error) {
                console.error('❌ NFT monetization failed:', ((_h = (_g = error.response) === null || _g === void 0 ? void 0 : _g.data) === null || _h === void 0 ? void 0 : _h.message) || error.message);
                if ((_l = (_k = (_j = error.response) === null || _j === void 0 ? void 0 : _j.data) === null || _k === void 0 ? void 0 : _k.message) === null || _l === void 0 ? void 0 : _l.includes('Wallet address required')) {
                    console.log('💡 Tip: Make sure you have a wallet address associated with your account');
                }
                else if ((_p = (_o = (_m = error.response) === null || _m === void 0 ? void 0 : _m.data) === null || _o === void 0 ? void 0 : _o.message) === null || _p === void 0 ? void 0 : _p.includes('Price is required')) {
                    console.log('💡 Tip: Price must be greater than 0 for NFT comics');
                }
            }
        });
    }
    viewMyComics() {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, _b;
            if (!this.session.token) {
                console.log('❌ Please authenticate first');
                return;
            }
            try {
                const response = yield axios_1.default.get(`${BASE_URL}/api/comic/my-comics`, {
                    headers: { Authorization: `Bearer ${this.session.token}` }
                });
                console.log(`\n📚 Your Comics (${response.data.comics.length})`);
                console.log('-'.repeat(50));
                response.data.comics.forEach((comic, index) => {
                    console.log(`${index + 1}. ${comic.title}`);
                    console.log(`   🆔 ID: ${comic.id}`);
                    console.log(`   📊 Status: ${comic.status}`);
                    console.log(`   🎭 Type: ${comic.creationType}`);
                    console.log(`   📄 Pages: ${comic.totalPages}`);
                    console.log(`   👁️ Views: ${comic.views}`);
                    console.log(`   💰 Publish Type: ${comic.publishType || 'Not published'}`);
                    console.log('');
                });
                // Update session with current comic IDs
                this.session.comicIds = response.data.comics.map((c) => c.id);
            }
            catch (error) {
                console.error('❌ Failed to fetch comics:', ((_b = (_a = error.response) === null || _a === void 0 ? void 0 : _a.data) === null || _b === void 0 ? void 0 : _b.message) || error.message);
            }
        });
    }
    selectComic() {
        return __awaiter(this, void 0, void 0, function* () {
            if (this.session.comicIds.length === 0) {
                console.log('❌ No comics found. Please create a comic first or view your comics.');
                return null;
            }
            console.log('📖 Available Comics:');
            this.session.comicIds.forEach((id, index) => {
                console.log(`${index + 1}. ${id}`);
            });
            const choice = yield this.ask(`Select comic (1-${this.session.comicIds.length}) or enter comic ID directly: `);
            const index = parseInt(choice) - 1;
            if (index >= 0 && index < this.session.comicIds.length) {
                return this.session.comicIds[index];
            }
            else if (choice.length > 10) {
                // Assume it's a comic ID
                return choice;
            }
            console.log('❌ Invalid selection');
            return null;
        });
    }
    manualApiTest() {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, _b;
            console.log('\n🔧 Manual API Test');
            console.log('-'.repeat(30));
            const method = yield this.ask('HTTP Method (GET/POST/PUT/DELETE): ');
            const endpoint = yield this.ask('Endpoint (e.g., /api/comic/my-comics): ');
            const fullUrl = `${BASE_URL}${endpoint}`;
            console.log(`🌐 Testing: ${method} ${fullUrl}`);
            let data = {};
            if (method.toUpperCase() !== 'GET') {
                const hasBody = yield this.askYesNo('Include request body?');
                if (hasBody) {
                    const bodyJson = yield this.ask('Enter JSON body: ');
                    try {
                        data = JSON.parse(bodyJson);
                    }
                    catch (_c) {
                        console.log('❌ Invalid JSON, using empty body');
                    }
                }
            }
            const headers = {};
            if (this.session.token) {
                const useAuth = yield this.askYesNo('Include authorization token?');
                if (useAuth) {
                    headers.Authorization = `Bearer ${this.session.token}`;
                }
            }
            try {
                let response;
                switch (method.toUpperCase()) {
                    case 'GET':
                        response = yield axios_1.default.get(fullUrl, { headers });
                        break;
                    case 'POST':
                        response = yield axios_1.default.post(fullUrl, data, { headers });
                        break;
                    case 'PUT':
                        response = yield axios_1.default.put(fullUrl, data, { headers });
                        break;
                    case 'DELETE':
                        response = yield axios_1.default.delete(fullUrl, { headers });
                        break;
                    default:
                        console.log('❌ Unsupported method');
                        return;
                }
                console.log('✅ Success!');
                console.log(`📊 Status: ${response.status}`);
                console.log('📋 Response:');
                console.log(JSON.stringify(response.data, null, 2));
            }
            catch (error) {
                console.log('❌ Request failed');
                console.log(`📊 Status: ${((_a = error.response) === null || _a === void 0 ? void 0 : _a.status) || 'Network Error'}`);
                console.log('📋 Error:');
                console.log(JSON.stringify(((_b = error.response) === null || _b === void 0 ? void 0 : _b.data) || error.message, null, 2));
            }
        });
    }
}
exports.InteractiveCreatorTester = InteractiveCreatorTester;
// Main execution
function main() {
    return __awaiter(this, void 0, void 0, function* () {
        const tester = new InteractiveCreatorTester();
        yield tester.start();
    });
}
// CLI execution
if (require.main === module) {
    main().catch(console.error);
}
