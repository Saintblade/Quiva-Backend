
import axios, { AxiosResponse, AxiosError } from 'axios';
import * as readline from 'readline';
import { promisify } from 'util';
import { ethers } from 'ethers';
const BASE_URL = 'http://localhost:3000';

interface TestSession {
  email?: string;
  token?: string;
  userId?: string;
  comicIds: string[];
}

class InteractiveCreatorTester {
  private rl: readline.Interface;
  private session: TestSession;

  constructor() {
    this.rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    });
    this.session = { comicIds: [] };
  }

  private async ask(question: string): Promise<string> {
    return new Promise((resolve) => {
      this.rl.question(question, (answer) => {
        resolve(answer.trim());
      });
    });
  }

  private async askWithDefault(question: string, defaultValue: string): Promise<string> {
    const answer = await this.ask(`${question} [${defaultValue}]: `);
    return answer || defaultValue;
  }

  private async askYesNo(question: string): Promise<boolean> {
    const answer = await this.ask(`${question} (y/n): `);
    return answer.toLowerCase().startsWith('y');
  }

  async start(): Promise<void> {
    console.log('🎨 Welcome to Quiva Interactive Creator Testing Tool!');
    console.log('=' .repeat(60));
    
    try {
      await this.showMainMenu();
    } catch (error: any) {
      console.error('\n💥 Error:', error.message);
    } finally {
      this.rl.close();
    }
  }

  private async showMainMenu(): Promise<void> {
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
      
      const choice = await this.ask('\nSelect option (1-8): ');
      
      switch (choice) {
        case '1':
          await this.authenticationFlow();
          break;
        case '2':
          await this.creatorSetup();
          break;
        case '3':
          await this.createComics();
          break;
        case '4':
          await this.publishFreeComic();
          break;
        case '5':
          await this.nftMonetization();
          break;
        case '6':
          await this.viewMyComics();
          break;
        case '7':
          await this.manualApiTest();
          break;
        case '8':
          console.log('👋 Goodbye!');
          return;
        default:
          console.log('❌ Invalid option. Please try again.');
      }
    }
  }

  private async authenticationFlow(): Promise<void> {
    console.log('\n🔐 Authentication Flow');
    console.log('-' .repeat(30));
    
    const authMethod = await this.ask('Choose auth method (1=Email, 2=Wallet, 3=Use existing token): ');
    
    if (authMethod === '3') {
      const token = await this.ask('Enter your JWT token: ');
      if (token) {
        this.session.token = token;
        console.log('✅ Token set successfully');
        return;
      }
    }
    
    if (authMethod === '1') {
      await this.emailAuth();
    } else if (authMethod === '2') {
      await this.walletAuth();
    }
  }

  private async emailAuth(): Promise<void> {
    try {
      // Step 1: Get email
      this.session.email = await this.ask('Enter your email: ');
      
      // Step 2: Send OTP
      console.log('📧 Sending OTP...');
      await axios.post(`${BASE_URL}/api/auth/email/send-otp`, {
        email: this.session.email
      });
      console.log('✅ OTP sent! Check your email.');
      
      // Step 3: Get OTP from user
      const otpCode = await this.ask('Enter the OTP code from your email: ');
      
      // Step 4: Verify OTP
      console.log('🔐 Verifying OTP...');
      const response = await axios.post(`${BASE_URL}/api/auth/email/verify-otp`, {
        email: this.session.email,
        code: otpCode
      });
      
      this.session.token = response.data.token;
      this.session.userId = response.data.user.id;
      
      console.log('✅ Authentication successful!');
      console.log(`👤 User ID: ${this.session.userId}`);
      console.log(`🎫 Token: ${this.session.token?.substring(0, 30)}...`);
      
      if (response.data.isNewUser) {
        console.log('🆕 This is a new user - you\'ll need to complete onboarding');
      }
      
    } catch (error: any) {
      console.error('❌ Email authentication failed:', error.response?.data?.message || error.message);
    }
  }


  // Replace your entire walletAuth method with this:
private async walletAuth(): Promise<void> {
  try {
    console.log('\n🔐 Wallet Authentication Options:');
    console.log('1. 🔑 Use private key (automatic signing)');
    console.log('2. 📝 Manual signing (copy/paste signature)');
    
    const signingMethod = await this.ask('Choose signing method (1-2): ');
    
    if (signingMethod === '1') {
      // Automatic signing with private key
      await this.automaticWalletAuth();
    } else {
      // Manual signing flow
      await this.manualWalletAuth();
    }
  } catch (error: any) {
    console.error('❌ Wallet authentication failed:', error.response?.data?.message || error.message);
  }
}

// Add this method for automatic signing:
private async automaticWalletAuth(): Promise<void> {
  console.log('\n🔑 Automatic Private Key Signing');
  
  const privateKey = await this.ask('Enter private key (or press Enter to generate test wallet): ');
  
  let wallet: any;
  if (privateKey) {
    wallet = new ethers.Wallet(privateKey.startsWith('0x') ? privateKey : '0x' + privateKey);
  } else {
    wallet = ethers.Wallet.createRandom();
    console.log('🆕 Generated test wallet:');
    console.log(`   Address: ${wallet.address}`);
    console.log(`   Private Key: ${wallet.privateKey}`);
  }
  
  const walletAddress = wallet.address;
  console.log(`📍 Using wallet: ${walletAddress}`);
  
  // 1. Get message from server (SAME AS quick-test.ts)
  console.log('📝 Getting message from server...');
  const messageResponse = await axios.post(`${BASE_URL}/api/auth/wallet/message`, {
    walletAddress
  });
  
  const message = messageResponse.data.message;
  console.log('\n📋 Server message to sign:');
  console.log(message);
  
  // 2. Sign the EXACT server message (SAME AS quick-test.ts)
  console.log('\n🖊️ Signing server message...');
  const signature = await wallet.signMessage(message);
  console.log(`✅ Signature: ${signature}`);
  
  // 3. Verify with server (SAME AS quick-test.ts)
  console.log('\n🔐 Verifying with server...');
  const response = await axios.post(`${BASE_URL}/api/auth/wallet/verify`, {
    walletAddress,
    message,    // ✅ Same message from server
    signature   // ✅ Signature for that exact message
  });
  
  this.session.token = response.data.token;
  this.session.userId = response.data.user.id;
  
  console.log('✅ Wallet authentication successful!');
}

// Add this method for manual signing:
private async manualWalletAuth(): Promise<void> {
  const walletAddress = await this.ask('Enter your wallet address: ');
  
  // 1. Get message from server
  console.log('📝 Getting message from server...');
  const messageResponse = await axios.post(`${BASE_URL}/api/auth/wallet/message`, {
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
  const signature = await this.ask('\n🖊️ Paste the signature here: ');
  
  // 5. Verify with server using SAME message
  console.log('🔐 Verifying signature...');
  const response = await axios.post(`${BASE_URL}/api/auth/wallet/verify`, {
    walletAddress,
    message,    // ✅ Same message from server
    signature   // ✅ Signature for that exact message
  });
  
  this.session.token = response.data.token;
  this.session.userId = response.data.user.id;
  
  console.log('✅ Wallet authentication successful!');
}

  

  private async creatorSetup(): Promise<void> {
    if (!this.session.token) {
      console.log('❌ Please authenticate first');
      return;
    }

    console.log('\n🎨 Creator Setup');
    console.log('-' .repeat(30));
    
    try {
      // Step 1: Complete onboarding if needed
      const needsOnboarding = await this.askYesNo('Do you need to complete user onboarding?');
      
      if (needsOnboarding) {
        console.log('👤 User Onboarding...');
        
        const username = await this.ask('Enter username: ');
        const displayName = await this.askWithDefault('Enter display name', username);
        const bio = await this.askWithDefault('Enter bio', 'I create amazing comics!');
        const role = await this.askWithDefault('Enter role (reader/creator)', 'reader');
        
        await axios.post(`${BASE_URL}/api/user/onboarding`, {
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
      const becomeCreator = await this.askYesNo('Do you want to upgrade to creator?');
      
      if (becomeCreator) {
        console.log('🎭 Creator Upgrade...');
        
        const penName = await this.ask('Enter pen name: ');
        const genresInput = await this.askWithDefault('Enter genres (comma-separated)', 'action,adventure,fantasy');
        const genres = genresInput.split(',').map(g => g.trim());
        
        const response = await axios.post(`${BASE_URL}/api/creator/become-creator`, {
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
      
    } catch (error: any) {
      console.error('❌ Creator setup failed:', error.response?.data?.message || error.message);
    }
  }

  private async createComics(): Promise<void> {
    if (!this.session.token) {
      console.log('❌ Please authenticate first');
      return;
    }

    console.log('\n📖 Create Comics');
    console.log('-' .repeat(30));
    
    const creationType = await this.ask('Choose creation method (1=Script Builder, 2=File Upload): ');
    
    try {
      if (creationType === '1') {
        await this.createScriptComic();
      } else if (creationType === '2') {
        await this.createUploadComic();
      } else {
        console.log('❌ Invalid option');
        return;
      }
    } catch (error: any) {
      console.error('❌ Comic creation failed:', error.response?.data?.message || error.message);
    }
  }

  private async createScriptComic(): Promise<void> {
    console.log('📝 Script Builder Mode');
    
    const title = await this.ask('Enter comic title: ');
    const description = await this.ask('Enter description: ');
    const genresInput = await this.askWithDefault('Enter genres (comma-separated)', 'fantasy,adventure');
    const genres = genresInput.split(',').map(g => g.trim());
    const tagsInput = await this.askWithDefault('Enter tags (comma-separated)', 'magic,heroes,quest');
    const tags = tagsInput.split(',').map(t => t.trim());
    
    const response = await axios.post(`${BASE_URL}/api/comic/create/script`, {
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
    const saveScript = await this.askYesNo('Do you want to save a script for this comic?');
    
    if (saveScript) {
      console.log('💾 Saving sample script...');
      
      await axios.post(`${BASE_URL}/api/comic/${comicId}/script`, {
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
  }

  private async createUploadComic(): Promise<void> {
    console.log('📁 File Upload Mode');
    
    const title = await this.ask('Enter comic title: ');
    const description = await this.ask('Enter description: ');
    const genresInput = await this.askWithDefault('Enter genres (comma-separated)', 'sci-fi,action');
    const genres = genresInput.split(',').map(g => g.trim());
    const coverImage = await this.askWithDefault('Enter cover image URL', 'https://via.placeholder.com/300x400?text=Comic+Cover');
    
    const pageCount = parseInt(await this.askWithDefault('Number of pages', '3'));
    const pages = [];
    
    for (let i = 1; i <= pageCount; i++) {
      const pageUrl = await this.askWithDefault(`Page ${i} URL`, `https://via.placeholder.com/800x1000?text=Page+${i}`);
      pages.push(pageUrl);
    }
    
    const response = await axios.post(`${BASE_URL}/api/comic/create/upload`, {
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
  }

  private async publishFreeComic(): Promise<void> {
    if (!this.session.token) {
      console.log('❌ Please authenticate first');
      return;
    }

    console.log('\n🆓 Publish Free Comic');
    console.log('-' .repeat(30));
    
    const comicId = await this.selectComic();
    if (!comicId) return;
    
    try {
      const response = await axios.post(`${BASE_URL}/api/comic/${comicId}/publish`, {
        publishType: 'free'
      }, {
        headers: { Authorization: `Bearer ${this.session.token}` }
      });
      
      console.log('✅ Comic published as free!');
      console.log(`📊 Status: ${response.data.comic.status}`);
      console.log(`💰 Type: ${response.data.comic.publishType}`);
      
    } catch (error: any) {
      console.error('❌ Free publishing failed:', error.response?.data?.message || error.message);
    }
  }

  private async nftMonetization(): Promise<void> {
    if (!this.session.token) {
      console.log('❌ Please authenticate first');
      return;
    }

    console.log('\n💎 NFT Monetization');
    console.log('-' .repeat(30));
    
    const comicId = await this.selectComic();
    if (!comicId) return;
    
    try {
      console.log('💰 NFT Pricing & Settings');
      
      const price = parseFloat(await this.askWithDefault('Enter price in ETH/MATIC', '0.1'));
      const maxSupply = parseInt(await this.askWithDefault('Enter max supply', '100'));
      const royaltyPercentage = parseInt(await this.askWithDefault('Enter royalty percentage', '10'));
      
      console.log('\n🔄 Publishing as NFT...');
      console.log('⚠️ This will attempt to mint on the blockchain - make sure your wallet is funded!');
      
      const confirm = await this.askYesNo('Continue with NFT minting?');
      if (!confirm) {
        console.log('❌ NFT minting cancelled');
        return;
      }
      
      const response = await axios.post(`${BASE_URL}/api/comic/${comicId}/publish`, {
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
      console.log(`📈 Max Supply: ${response.data.comic.nftDetails?.maxSupply}`);
      console.log(`💸 Royalty: ${response.data.comic.nftDetails?.royaltyPercentage}%`);
      console.log(`🔄 Mint Status: ${response.data.comic.nftDetails?.mintStatus}`);
      
      if (response.data.comic.nftDetails?.mintStatus === 'minted') {
        console.log('\n🎉 NFT SUCCESSFULLY MINTED!');
        console.log(`🏷️ Token ID: ${response.data.comic.nftDetails.tokenId}`);
        console.log(`📜 Contract: ${response.data.comic.nftDetails.contractAddress}`);
        console.log(`🔗 Transaction: ${response.data.comic.nftDetails.transactionHash}`);
      } else if (response.data.comic.nftDetails?.mintStatus === 'pending') {
        console.log('\n⏳ NFT minting in progress...');
        console.log('💡 Check your server logs for blockchain transaction details');
      } else if (response.data.comic.nftDetails?.mintStatus === 'failed') {
        console.log('\n❌ NFT minting failed');
        console.log('🔧 Check your blockchain configuration and wallet balance');
      }
      
    } catch (error: any) {
      console.error('❌ NFT monetization failed:', error.response?.data?.message || error.message);
      
      if (error.response?.data?.message?.includes('Wallet address required')) {
        console.log('💡 Tip: Make sure you have a wallet address associated with your account');
      } else if (error.response?.data?.message?.includes('Price is required')) {
        console.log('💡 Tip: Price must be greater than 0 for NFT comics');
      }
    }
  }

  private async viewMyComics(): Promise<void> {
    if (!this.session.token) {
      console.log('❌ Please authenticate first');
      return;
    }

    try {
      const response = await axios.get(`${BASE_URL}/api/comic/my-comics`, {
        headers: { Authorization: `Bearer ${this.session.token}` }
      });
      
      console.log(`\n📚 Your Comics (${response.data.comics.length})`);
      console.log('-' .repeat(50));
      
      response.data.comics.forEach((comic: any, index: number) => {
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
      this.session.comicIds = response.data.comics.map((c: any) => c.id);
      
    } catch (error: any) {
      console.error('❌ Failed to fetch comics:', error.response?.data?.message || error.message);
    }
  }

  private async selectComic(): Promise<string | null> {
    if (this.session.comicIds.length === 0) {
      console.log('❌ No comics found. Please create a comic first or view your comics.');
      return null;
    }
    
    console.log('📖 Available Comics:');
    this.session.comicIds.forEach((id, index) => {
      console.log(`${index + 1}. ${id}`);
    });
    
    const choice = await this.ask(`Select comic (1-${this.session.comicIds.length}) or enter comic ID directly: `);
    
    const index = parseInt(choice) - 1;
    if (index >= 0 && index < this.session.comicIds.length) {
      return this.session.comicIds[index];
    } else if (choice.length > 10) {
      // Assume it's a comic ID
      return choice;
    }
    
    console.log('❌ Invalid selection');
    return null;
  }

  private async manualApiTest(): Promise<void> {
    console.log('\n🔧 Manual API Test');
    console.log('-' .repeat(30));
    
    const method = await this.ask('HTTP Method (GET/POST/PUT/DELETE): ');
    const endpoint = await this.ask('Endpoint (e.g., /api/comic/my-comics): ');
    const fullUrl = `${BASE_URL}${endpoint}`;
    
    console.log(`🌐 Testing: ${method} ${fullUrl}`);
    
    let data = {};
    if (method.toUpperCase() !== 'GET') {
      const hasBody = await this.askYesNo('Include request body?');
      if (hasBody) {
        const bodyJson = await this.ask('Enter JSON body: ');
        try {
          data = JSON.parse(bodyJson);
        } catch {
          console.log('❌ Invalid JSON, using empty body');
        }
      }
    }
    
    const headers: any = {};
    if (this.session.token) {
      const useAuth = await this.askYesNo('Include authorization token?');
      if (useAuth) {
        headers.Authorization = `Bearer ${this.session.token}`;
      }
    }
    
    try {
      let response;
      switch (method.toUpperCase()) {
        case 'GET':
          response = await axios.get(fullUrl, { headers });
          break;
        case 'POST':
          response = await axios.post(fullUrl, data, { headers });
          break;
        case 'PUT':
          response = await axios.put(fullUrl, data, { headers });
          break;
        case 'DELETE':
          response = await axios.delete(fullUrl, { headers });
          break;
        default:
          console.log('❌ Unsupported method');
          return;
      }
      
      console.log('✅ Success!');
      console.log(`📊 Status: ${response.status}`);
      console.log('📋 Response:');
      console.log(JSON.stringify(response.data, null, 2));
      
    } catch (error: any) {
      console.log('❌ Request failed');
      console.log(`📊 Status: ${error.response?.status || 'Network Error'}`);
      console.log('📋 Error:');
      console.log(JSON.stringify(error.response?.data || error.message, null, 2));
    }
  }
}

// Main execution
async function main(): Promise<void> {
  const tester = new InteractiveCreatorTester();
  await tester.start();
}

// CLI execution
if (require.main === module) {
  main().catch(console.error);
}

export { InteractiveCreatorTester };