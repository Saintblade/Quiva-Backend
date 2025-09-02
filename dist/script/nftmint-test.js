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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.NFTTester = void 0;
exports.quickTest = quickTest;
exports.errorTest = errorTest;
exports.fullTest = fullTest;
// test-nft.ts - Quick NFT Mint Testing Script (TypeScript)
const axios_1 = __importDefault(require("axios"));
const BASE_URL = 'http://localhost:5000';
class NFTTester {
    constructor(baseUrl = BASE_URL) {
        this.baseUrl = baseUrl;
        this.token = null;
        this.comicId = null;
    }
    login() {
        return __awaiter(this, arguments, void 0, function* (email = 'creator@test.com', password = 'password123') {
            var _a, _b;
            try {
                const response = yield axios_1.default.post(`${this.baseUrl}/api/auth/login`, {
                    email,
                    password
                });
                this.token = response.data.token;
                console.log('✅ Login successful');
                console.log('User:', response.data.user.username, `(${response.data.user.role})`);
                return this.token;
            }
            catch (error) {
                const axiosError = error;
                console.error('❌ Login failed:', ((_b = (_a = axiosError.response) === null || _a === void 0 ? void 0 : _a.data) === null || _b === void 0 ? void 0 : _b.message) || axiosError.message);
                throw error;
            }
        });
    }
    createComic() {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, _b;
            if (!this.token) {
                throw new Error('Must login first');
            }
            try {
                const comicData = {
                    title: `Test Comic ${Date.now()}`,
                    description: 'Auto-generated test comic for NFT minting',
                    genre: ['action', 'test'],
                    tags: ['automated-test', 'nft-test'],
                    coverImage: 'https://via.placeholder.com/300x400?text=Test+Comic+Cover',
                    pages: [
                        'https://via.placeholder.com/800x1000?text=Page+1',
                        'https://via.placeholder.com/800x1000?text=Page+2',
                        'https://via.placeholder.com/800x1000?text=Page+3'
                    ]
                };
                const response = yield axios_1.default.post(`${this.baseUrl}/api/comic/create-with-upload`, comicData, {
                    headers: {
                        Authorization: `Bearer ${this.token}`,
                        'Content-Type': 'application/json'
                    }
                });
                this.comicId = response.data.comic.id;
                console.log('✅ Comic created successfully');
                console.log('Comic ID:', this.comicId);
                console.log('Title:', response.data.comic.title);
                console.log('Total Pages:', response.data.comic.totalPages);
                return this.comicId;
            }
            catch (error) {
                const axiosError = error;
                console.error('❌ Comic creation failed:', ((_b = (_a = axiosError.response) === null || _a === void 0 ? void 0 : _a.data) === null || _b === void 0 ? void 0 : _b.message) || axiosError.message);
                throw error;
            }
        });
    }
    testNFTMint() {
        return __awaiter(this, arguments, void 0, function* (testCase = 'valid') {
            var _a, _b, _c;
            if (!this.token || !this.comicId) {
                throw new Error('Must login and create comic first');
            }
            const testCases = {
                valid: {
                    publishType: 'nft',
                    price: 0.1,
                    nftDetails: {
                        maxSupply: 100,
                        royaltyPercentage: 10
                    }
                },
                highPrice: {
                    publishType: 'nft',
                    price: 1.5,
                    nftDetails: {
                        maxSupply: 25,
                        royaltyPercentage: 15
                    }
                },
                lowSupply: {
                    publishType: 'nft',
                    price: 0.05,
                    nftDetails: {
                        maxSupply: 10,
                        royaltyPercentage: 5
                    }
                },
                missingPrice: {
                    publishType: 'nft',
                    nftDetails: { maxSupply: 50 }
                },
                invalidType: {
                    publishType: 'invalid',
                    price: 0.1
                },
                free: {
                    publishType: 'free'
                },
                zeroPrice: {
                    publishType: 'nft',
                    price: 0,
                    nftDetails: { maxSupply: 100 }
                },
                negativePrice: {
                    publishType: 'nft',
                    price: -0.1,
                    nftDetails: { maxSupply: 100 }
                }
            };
            const selectedTest = testCases[testCase];
            if (!selectedTest) {
                console.error(`❌ Unknown test case: ${testCase}`);
                return;
            }
            try {
                console.log(`\n🧪 Testing Case: ${testCase}`);
                console.log('Request Data:', JSON.stringify(selectedTest, null, 2));
                const response = yield axios_1.default.post(`${this.baseUrl}/api/comic/${this.comicId}/publish`, selectedTest, {
                    headers: {
                        Authorization: `Bearer ${this.token}`,
                        'Content-Type': 'application/json'
                    },
                    timeout: 30000 // 30 second timeout for blockchain operations
                });
                console.log('✅ NFT Mint Success:');
                console.log('Status Code:', response.status);
                console.log('Message:', response.data.message);
                console.log('Publish Type:', response.data.comic.publishType);
                if (response.data.comic.price) {
                    console.log('Price:', response.data.comic.price, 'ETH/MATIC');
                }
                if (response.data.comic.nftDetails) {
                    console.log('NFT Details:');
                    console.log('  - Mint Status:', response.data.comic.nftDetails.mintStatus);
                    console.log('  - Token ID:', response.data.comic.nftDetails.tokenId);
                    console.log('  - Contract:', response.data.comic.nftDetails.contractAddress);
                    console.log('  - Max Supply:', response.data.comic.nftDetails.maxSupply);
                    console.log('  - Royalty %:', response.data.comic.nftDetails.royaltyPercentage);
                    if (response.data.comic.nftDetails.transactionHash) {
                        console.log('  - Transaction Hash:', response.data.comic.nftDetails.transactionHash);
                    }
                }
            }
            catch (error) {
                const axiosError = error;
                console.log('❌ NFT Mint Failed:');
                console.log('Status Code:', (_a = axiosError.response) === null || _a === void 0 ? void 0 : _a.status);
                console.log('Error Message:', ((_c = (_b = axiosError.response) === null || _b === void 0 ? void 0 : _b.data) === null || _c === void 0 ? void 0 : _c.message) || axiosError.message);
                if (axiosError.code === 'ECONNABORTED') {
                    console.log('⚠️  Request timed out - blockchain operations can be slow');
                }
            }
        });
    }
    testErrorCases() {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, _b, _c, _d, _e, _f, _g, _h, _j;
            console.log('\n🔍 Testing Error Cases...\n');
            // Test 1: No Authentication
            try {
                console.log('🧪 Testing: No Authentication');
                yield axios_1.default.post(`${this.baseUrl}/api/comic/${this.comicId}/publish`, {
                    publishType: 'nft',
                    price: 0.1
                });
            }
            catch (error) {
                const axiosError = error;
                console.log('✅ No Auth Test Passed:', (_a = axiosError.response) === null || _a === void 0 ? void 0 : _a.status, (_c = (_b = axiosError.response) === null || _b === void 0 ? void 0 : _b.data) === null || _c === void 0 ? void 0 : _c.message);
            }
            // Test 2: Invalid Comic ID
            try {
                console.log('\n🧪 Testing: Invalid Comic ID');
                yield axios_1.default.post(`${this.baseUrl}/api/comic/invalid_comic_id_12345/publish`, {
                    publishType: 'nft',
                    price: 0.1
                }, {
                    headers: { Authorization: `Bearer ${this.token}` }
                });
            }
            catch (error) {
                const axiosError = error;
                console.log('✅ Invalid Comic Test Passed:', (_d = axiosError.response) === null || _d === void 0 ? void 0 : _d.status, (_f = (_e = axiosError.response) === null || _e === void 0 ? void 0 : _e.data) === null || _f === void 0 ? void 0 : _f.message);
            }
            // Test 3: Non-existent Comic ID (valid ObjectId format)
            try {
                console.log('\n🧪 Testing: Non-existent Comic ID');
                yield axios_1.default.post(`${this.baseUrl}/api/comic/507f1f77bcf86cd799439011/publish`, {
                    publishType: 'nft',
                    price: 0.1
                }, {
                    headers: { Authorization: `Bearer ${this.token}` }
                });
            }
            catch (error) {
                const axiosError = error;
                console.log('✅ Non-existent Comic Test Passed:', (_g = axiosError.response) === null || _g === void 0 ? void 0 : _g.status, (_j = (_h = axiosError.response) === null || _h === void 0 ? void 0 : _h.data) === null || _j === void 0 ? void 0 : _j.message);
            }
            // Test 4: Missing Price for NFT
            console.log('\n🧪 Testing: Missing Price for NFT');
            yield this.testNFTMint('missingPrice');
            // Test 5: Invalid Publish Type
            console.log('\n🧪 Testing: Invalid Publish Type');
            yield this.testNFTMint('invalidType');
            // Test 6: Zero Price
            console.log('\n🧪 Testing: Zero Price');
            yield this.testNFTMint('zeroPrice');
            // Test 7: Negative Price
            console.log('\n🧪 Testing: Negative Price');
            yield this.testNFTMint('negativePrice');
        });
    }
    testAlreadyPublished() {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, _b, _c;
            if (!this.comicId) {
                throw new Error('No comic available for testing');
            }
            console.log('\n🧪 Testing: Already Published Comic');
            // Try to publish the same comic again
            try {
                yield axios_1.default.post(`${this.baseUrl}/api/comic/${this.comicId}/publish`, {
                    publishType: 'nft',
                    price: 0.2
                }, {
                    headers: { Authorization: `Bearer ${this.token}` }
                });
            }
            catch (error) {
                const axiosError = error;
                console.log('✅ Already Published Test Passed:', (_a = axiosError.response) === null || _a === void 0 ? void 0 : _a.status, (_c = (_b = axiosError.response) === null || _b === void 0 ? void 0 : _b.data) === null || _c === void 0 ? void 0 : _c.message);
            }
        });
    }
    runAllTests() {
        return __awaiter(this, void 0, void 0, function* () {
            const startTime = Date.now();
            console.log('🚀 Starting Comprehensive NFT Mint Tests...');
            console.log('Target:', this.baseUrl);
            console.log('Timestamp:', new Date().toISOString());
            console.log('='.repeat(50));
            try {
                // Phase 1: Setup
                console.log('\n📋 Phase 1: Setup & Authentication');
                yield this.login();
                // Phase 2: Valid NFT Mint Tests
                console.log('\n📋 Phase 2: Valid NFT Mint Scenarios');
                yield this.createComic();
                yield this.testNFTMint('valid');
                yield this.testAlreadyPublished();
                yield this.createComic();
                yield this.testNFTMint('highPrice');
                yield this.createComic();
                yield this.testNFTMint('lowSupply');
                // Phase 3: Free Publishing
                console.log('\n📋 Phase 3: Free Publishing Test');
                yield this.createComic();
                yield this.testNFTMint('free');
                // Phase 4: Error Cases
                console.log('\n📋 Phase 4: Error Handling Tests');
                yield this.createComic(); // Fresh comic for error tests
                yield this.testErrorCases();
                const duration = (Date.now() - startTime) / 1000;
                console.log('\n' + '='.repeat(50));
                console.log('✅ All tests completed successfully!');
                console.log(`⏱️  Total execution time: ${duration}s`);
            }
            catch (error) {
                console.error('\n💥 Test suite failed:', error.message);
                console.error('Stack trace:', error.stack);
                process.exit(1);
            }
        });
    }
    // Utility method for single test execution
    runSingleTest(testType) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                yield this.login();
                yield this.createComic();
                yield this.testNFTMint(testType);
            }
            catch (error) {
                console.error(`Single test failed: ${error.message}`);
                throw error;
            }
        });
    }
    // Health check method
    healthCheck() {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const response = yield axios_1.default.get(`${this.baseUrl}/health`);
                console.log('✅ Server Health Check:', response.data);
            }
            catch (error) {
                console.error('❌ Server Health Check Failed:', error.message);
                throw error;
            }
        });
    }
}
exports.NFTTester = NFTTester;
// CLI Functions for manual testing
function quickTest() {
    return __awaiter(this, void 0, void 0, function* () {
        const tester = new NFTTester();
        yield tester.healthCheck();
        yield tester.runSingleTest('valid');
    });
}
function errorTest() {
    return __awaiter(this, void 0, void 0, function* () {
        const tester = new NFTTester();
        yield tester.login();
        yield tester.createComic();
        yield tester.testErrorCases();
    });
}
function fullTest() {
    return __awaiter(this, void 0, void 0, function* () {
        const tester = new NFTTester();
        yield tester.runAllTests();
    });
}
// CLI execution
if (require.main === module) {
    const args = process.argv.slice(2);
    const command = args[0] || 'full';
    switch (command) {
        case 'quick':
            quickTest().catch(console.error);
            break;
        case 'errors':
            errorTest().catch(console.error);
            break;
        case 'health':
            new NFTTester().healthCheck().catch(console.error);
            break;
        case 'full':
        default:
            fullTest().catch(console.error);
            break;
    }
}
exports.default = NFTTester;
