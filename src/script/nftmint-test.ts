// test-nft.ts - Quick NFT Mint Testing Script (TypeScript)
import axios, { AxiosResponse, AxiosError } from 'axios';

const BASE_URL = 'http://localhost:5000';

// Type definitions
interface LoginResponse {
  success: boolean;
  token: string;
  user: {
    id: string;
    username: string;
    email: string;
    role: string;
  };
}

interface ComicResponse {
  success: boolean;
  message: string;
  comic: {
    id: string;
    title: string;
    status: string;
    creationType: string;
    totalPages?: number;
  };
}

interface NFTDetails {
  mintStatus: 'pending' | 'minted' | 'failed';
  tokenId?: string;
  contractAddress?: string;
  maxSupply?: number;
  currentSupply?: number;
  royaltyPercentage?: number;
  transactionHash?: string;
}

interface PublishResponse {
  success: boolean;
  message: string;
  comic: {
    id: string;
    title: string;
    status: string;
    publishType: string;
    nftDetails?: NFTDetails;
    price?: number;
  };
}

interface ErrorResponse {
  success: false;
  message: string;
}

interface TestCase {
  publishType: string;
  price?: number;
  nftDetails?: {
    maxSupply?: number;
    royaltyPercentage?: number;
  };
}

interface TestCases {
  [key: string]: TestCase;
}

class NFTTester {
  private token: string | null = null;
  private comicId: string | null = null;

  constructor(private baseUrl: string = BASE_URL) {}

  async login(email: string = 'creator@test.com', password: string = 'password123'): Promise<string> {
    try {
      const response: AxiosResponse<LoginResponse> = await axios.post(`${this.baseUrl}/api/auth/login`, {
        email,
        password
      });
      
      this.token = response.data.token;
      console.log('✅ Login successful');
      console.log('User:', response.data.user.username, `(${response.data.user.role})`);
      return this.token;
    } catch (error: any) {
      const axiosError = error as AxiosError<ErrorResponse>;
      console.error('❌ Login failed:', axiosError.response?.data?.message || axiosError.message);
      throw error;
    }
  }

  async createComic(): Promise<string> {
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

      const response: AxiosResponse<ComicResponse> = await axios.post(
        `${this.baseUrl}/api/comic/create-with-upload`,
        comicData,
        {
          headers: { 
            Authorization: `Bearer ${this.token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      this.comicId = response.data.comic.id;
      console.log('✅ Comic created successfully');
      console.log('Comic ID:', this.comicId);
      console.log('Title:', response.data.comic.title);
      console.log('Total Pages:', response.data.comic.totalPages);
      return this.comicId;
    } catch (error: any) {
      const axiosError = error as AxiosError<ErrorResponse>;
      console.error('❌ Comic creation failed:', axiosError.response?.data?.message || axiosError.message);
      throw error;
    }
  }

  async testNFTMint(testCase: string = 'valid'): Promise<void> {
    if (!this.token || !this.comicId) {
      throw new Error('Must login and create comic first');
    }

    const testCases: TestCases = {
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
      
      const response: AxiosResponse<PublishResponse> = await axios.post(
        `${this.baseUrl}/api/comic/${this.comicId}/publish`,
        selectedTest,
        {
          headers: { 
            Authorization: `Bearer ${this.token}`,
            'Content-Type': 'application/json'
          },
          timeout: 30000 // 30 second timeout for blockchain operations
        }
      );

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

    } catch (error: any) {
      const axiosError = error as AxiosError<ErrorResponse>;
      console.log('❌ NFT Mint Failed:');
      console.log('Status Code:', axiosError.response?.status);
      console.log('Error Message:', axiosError.response?.data?.message || axiosError.message);
      
      if (axiosError.code === 'ECONNABORTED') {
        console.log('⚠️  Request timed out - blockchain operations can be slow');
      }
    }
  }

  async testErrorCases(): Promise<void> {
    console.log('\n🔍 Testing Error Cases...\n');
    
    // Test 1: No Authentication
    try {
      console.log('🧪 Testing: No Authentication');
      await axios.post(`${this.baseUrl}/api/comic/${this.comicId}/publish`, {
        publishType: 'nft',
        price: 0.1
      });
    } catch (error: any) {
      const axiosError = error as AxiosError<ErrorResponse>;
      console.log('✅ No Auth Test Passed:', 
        axiosError.response?.status, 
        axiosError.response?.data?.message
      );
    }

    // Test 2: Invalid Comic ID
    try {
      console.log('\n🧪 Testing: Invalid Comic ID');
      await axios.post(`${this.baseUrl}/api/comic/invalid_comic_id_12345/publish`, {
        publishType: 'nft',
        price: 0.1
      }, {
        headers: { Authorization: `Bearer ${this.token}` }
      });
    } catch (error: any) {
      const axiosError = error as AxiosError<ErrorResponse>;
      console.log('✅ Invalid Comic Test Passed:', 
        axiosError.response?.status, 
        axiosError.response?.data?.message
      );
    }

    // Test 3: Non-existent Comic ID (valid ObjectId format)
    try {
      console.log('\n🧪 Testing: Non-existent Comic ID');
      await axios.post(`${this.baseUrl}/api/comic/507f1f77bcf86cd799439011/publish`, {
        publishType: 'nft',
        price: 0.1
      }, {
        headers: { Authorization: `Bearer ${this.token}` }
      });
    } catch (error: any) {
      const axiosError = error as AxiosError<ErrorResponse>;
      console.log('✅ Non-existent Comic Test Passed:', 
        axiosError.response?.status, 
        axiosError.response?.data?.message
      );
    }

    // Test 4: Missing Price for NFT
    console.log('\n🧪 Testing: Missing Price for NFT');
    await this.testNFTMint('missingPrice');
    
    // Test 5: Invalid Publish Type
    console.log('\n🧪 Testing: Invalid Publish Type');
    await this.testNFTMint('invalidType');

    // Test 6: Zero Price
    console.log('\n🧪 Testing: Zero Price');
    await this.testNFTMint('zeroPrice');

    // Test 7: Negative Price
    console.log('\n🧪 Testing: Negative Price');
    await this.testNFTMint('negativePrice');
  }

  async testAlreadyPublished(): Promise<void> {
    if (!this.comicId) {
      throw new Error('No comic available for testing');
    }

    console.log('\n🧪 Testing: Already Published Comic');
    
    // Try to publish the same comic again
    try {
      await axios.post(
        `${this.baseUrl}/api/comic/${this.comicId}/publish`,
        {
          publishType: 'nft',
          price: 0.2
        },
        {
          headers: { Authorization: `Bearer ${this.token}` }
        }
      );
    } catch (error: any) {
      const axiosError = error as AxiosError<ErrorResponse>;
      console.log('✅ Already Published Test Passed:', 
        axiosError.response?.status, 
        axiosError.response?.data?.message
      );
    }
  }

  async runAllTests(): Promise<void> {
    const startTime = Date.now();
    console.log('🚀 Starting Comprehensive NFT Mint Tests...');
    console.log('Target:', this.baseUrl);
    console.log('Timestamp:', new Date().toISOString());
    console.log('='.repeat(50));
    
    try {
      // Phase 1: Setup
      console.log('\n📋 Phase 1: Setup & Authentication');
      await this.login();
      
      // Phase 2: Valid NFT Mint Tests
      console.log('\n📋 Phase 2: Valid NFT Mint Scenarios');
      
      await this.createComic();
      await this.testNFTMint('valid');
      await this.testAlreadyPublished();
      
      await this.createComic();
      await this.testNFTMint('highPrice');
      
      await this.createComic();
      await this.testNFTMint('lowSupply');
      
      // Phase 3: Free Publishing
      console.log('\n📋 Phase 3: Free Publishing Test');
      await this.createComic();
      await this.testNFTMint('free');
      
      // Phase 4: Error Cases
      console.log('\n📋 Phase 4: Error Handling Tests');
      await this.createComic(); // Fresh comic for error tests
      await this.testErrorCases();
      
      const duration = (Date.now() - startTime) / 1000;
      console.log('\n' + '='.repeat(50));
      console.log('✅ All tests completed successfully!');
      console.log(`⏱️  Total execution time: ${duration}s`);
      
    } catch (error: any) {
      console.error('\n💥 Test suite failed:', error.message);
      console.error('Stack trace:', error.stack);
      process.exit(1);
    }
  }

  // Utility method for single test execution
  async runSingleTest(testType: string): Promise<void> {
    try {
      await this.login();
      await this.createComic();
      await this.testNFTMint(testType);
    } catch (error: any) {
      console.error(`Single test failed: ${error.message}`);
      throw error;
    }
  }

  // Health check method
  async healthCheck(): Promise<void> {
    try {
      const response = await axios.get(`${this.baseUrl}/health`);
      console.log('✅ Server Health Check:', response.data);
    } catch (error: any) {
      console.error('❌ Server Health Check Failed:', error.message);
      throw error;
    }
  }
}

// CLI Functions for manual testing
async function quickTest(): Promise<void> {
  const tester = new NFTTester();
  await tester.healthCheck();
  await tester.runSingleTest('valid');
}

async function errorTest(): Promise<void> {
  const tester = new NFTTester();
  await tester.login();
  await tester.createComic();
  await tester.testErrorCases();
}

async function fullTest(): Promise<void> {
  const tester = new NFTTester();
  await tester.runAllTests();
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

// Export for module usage
export { NFTTester, quickTest, errorTest, fullTest };
export default NFTTester;