// backend/src/services/arkhia-gasless-claim.service.ts
import { ethers } from 'ethers';
import dotenv from 'dotenv';
dotenv.config();

/**
 * Arkhia Gasless Claim Service
 * Uses Arkhia's JSON-RPC Relay for gasless transactions
 * https://docs.arkhia.io/docs/arkhia-services/Protocols/Hedera/json-relay.api
 * 
 * Flow:
 * 1. Creator mints from frontend (pays gas) → NFTs to treasury
 * 2. Reader claims → Backend uses Arkhia relay → Treasury pays gas → Reader pays $0
 */

const ARKHIA_API_KEY = process.env.ARKHIA_API_KEY || 'YOUR_ARKHIA_API_KEY';
const ARKHIA_NETWORK = process.env.ARKHIA_NETWORK || 'testnet'; // 'testnet' or 'mainnet'

// Arkhia JSON-RPC Relay endpoints
const ARKHIA_RPC_ENDPOINTS = {
  testnet: `https://pool.arkhia.io/hedera/testnet/json-rpc/v1/${ARKHIA_API_KEY}`,
  mainnet: `https://pool.arkhia.io/hedera/mainnet/json-rpc/v1/${ARKHIA_API_KEY}`
};

const ARKHIA_RPC_URL = ARKHIA_RPC_ENDPOINTS[ARKHIA_NETWORK as keyof typeof ARKHIA_RPC_ENDPOINTS];

const TREASURY_PRIVATE_KEY = process.env.TREASURY_PRIVATE_KEY || '';
const FREE_COMICS_ADDRESS = process.env.FREE_COMICS_ADDRESS || '0x...';

// Smart Contract ABI
const FREE_COMICS_ABI = [
  "function transferToClaimant(uint256 tokenId, address claimer, uint256 amount) external",
  "function batchTransferToClaimants(uint256 tokenId, address[] claimers, uint256[] amounts) external",
  "function canClaim(uint256 tokenId, address user) view returns (bool)",
  "function comicIdToTokenId(string) view returns (uint256)",
  "function balanceOf(address account, uint256 id) view returns (uint256)",
  "function hasClaimed(uint256, address) view returns (bool)",
  "function getAvailableClaims(uint256 tokenId) view returns (uint256)",
  "function getFreeComic(uint256 tokenId) view returns (tuple(uint256 tokenId, address creator, string metadataURI, uint256 totalSupply, uint256 claimedCount, uint256 royaltyPercentage, bool isActive))"
];

interface ClaimRequest {
  comicId: string;
  userAddress: string;
}

interface ClaimResult {
  success: boolean;
  txHash: string;
  tokenId: string;
  gasUsed: string;
}

class ArkhiaGaslessClaimService {
  private provider: ethers.JsonRpcProvider;
  private treasuryWallet: ethers.Wallet;
  private contract: ethers.Contract;

  constructor() {
    console.log('🔗 Initializing Arkhia Gasless Claim Service');
    console.log('🌐 Network:', ARKHIA_NETWORK);
    console.log('📍 RPC URL:', ARKHIA_RPC_URL);

    // Initialize provider with Arkhia's JSON-RPC relay
    this.provider = new ethers.JsonRpcProvider(ARKHIA_RPC_URL);
    
    // Initialize treasury wallet (signs transactions, pays gas)
    this.treasuryWallet = new ethers.Wallet(TREASURY_PRIVATE_KEY, this.provider);
    
    // Initialize contract with treasury wallet as signer
    this.contract = new ethers.Contract(
      FREE_COMICS_ADDRESS,
      FREE_COMICS_ABI,
      this.treasuryWallet
    );

    console.log('✅ Service initialized');
    console.log('💰 Treasury Address:', this.treasuryWallet.address);
    console.log('📝 Contract Address:', FREE_COMICS_ADDRESS);
  }

  /**
   * Execute gasless claim via Arkhia relay
   * Treasury signs and pays gas, user pays nothing
   */
  async executeGaslessClaim(
    claimRequest: ClaimRequest
  ): Promise<ClaimResult> {
    try {
      const { comicId, userAddress } = claimRequest;

      console.log('🎁 Processing gasless claim via Arkhia relay:', {
        comicId,
        userAddress,
        network: ARKHIA_NETWORK
      });

      // Step 1: Validate user address
      if (!ethers.isAddress(userAddress)) {
        throw new Error('Invalid user address');
      }

      // Step 2: Get token ID from comic ID
      const tokenId = await this.contract.comicIdToTokenId(comicId);
      if (tokenId === BigInt(0)) {
        throw new Error('Comic not found');
      }

      console.log('🎫 Token ID:', tokenId.toString());

      // Step 3: Check if user can claim
      const canClaim = await this.contract.canClaim(tokenId, userAddress);
      if (!canClaim) {
        // Check specific reason
        const hasClaimed = await this.contract.hasClaimed(tokenId, userAddress);
        if (hasClaimed) {
          throw new Error('User has already claimed this comic');
        }
        
        const availableClaims = await this.contract.getAvailableClaims(tokenId);
        if (availableClaims === BigInt(0)) {
          throw new Error('No more claims available');
        }
        
        throw new Error('User cannot claim this comic');
      }

      console.log('✅ Eligibility confirmed');

      // Step 4: Prepare transaction
      // Using Arkhia's relay, treasury wallet signs and pays gas
      console.log('📝 Preparing transfer transaction...');
      
      const tx = await this.contract.transferToClaimant(
        tokenId,
        userAddress,
        1, // Amount (always 1 for free claims)
        {
          gasLimit: 300000, // Set gas limit
          // Arkhia relay handles gas price automatically
        }
      );

      console.log('⏳ Transaction sent via Arkhia relay:', tx.hash);
      console.log('💰 Treasury paying gas fees (reader pays $0)');

      // Step 5: Wait for confirmation
      const receipt = await tx.wait();

      console.log('✅ NFT transferred successfully!');
      console.log('📦 Block:', receipt.blockNumber);
      console.log('⛽ Gas used:', receipt.gasUsed.toString());
      console.log('💸 Gas paid by: Treasury');

      return {
        success: true,
        txHash: receipt.hash,
        tokenId: tokenId.toString(),
        gasUsed: receipt.gasUsed.toString()
      };

    } catch (error: any) {
      console.error('❌ Gasless claim failed:', error);
      
      // Parse error message
      let errorMessage = error.message;
      
      if (error.reason) {
        errorMessage = error.reason;
      } else if (error.data?.message) {
        errorMessage = error.data.message;
      }
      
      throw new Error(`Claim failed: ${errorMessage}`);
    }
  }

  /**
   * Batch gasless claims for multiple users
   * Useful for airdrops or promotional campaigns
   */
  async batchGaslessClaim(
    comicId: string,
    userAddresses: string[]
  ): Promise<{
    success: boolean;
    txHash: string;
    claimedCount: number;
    failedAddresses: string[];
  }> {
    try {
      console.log('🎁 Processing batch gasless claims:', {
        comicId,
        userCount: userAddresses.length
      });

      // Get token ID
      const tokenId = await this.contract.comicIdToTokenId(comicId);
      if (tokenId === BigInt(0)) {
        throw new Error('Comic not found');
      }

      // Filter eligible users
      const eligibleUsers: string[] = [];
      const failedAddresses: string[] = [];

      for (const userAddress of userAddresses) {
        try {
          const canClaim = await this.contract.canClaim(tokenId, userAddress);
          if (canClaim) {
            eligibleUsers.push(userAddress);
          } else {
            failedAddresses.push(userAddress);
          }
        } catch (error) {
          failedAddresses.push(userAddress);
        }
      }

      if (eligibleUsers.length === 0) {
        throw new Error('No eligible users to claim');
      }

      console.log(`✅ ${eligibleUsers.length} eligible users out of ${userAddresses.length}`);

      // Prepare amounts array (all 1s)
      const amounts = new Array(eligibleUsers.length).fill(1);

      // Execute batch transfer via Arkhia relay
      console.log('📝 Preparing batch transfer...');
      
      const tx = await this.contract.batchTransferToClaimants(
        tokenId,
        eligibleUsers,
        amounts,
        {
          gasLimit: 300000 * eligibleUsers.length, // Scale gas limit
        }
      );

      console.log('⏳ Batch transaction sent:', tx.hash);

      const receipt = await tx.wait();

      console.log('✅ Batch claim successful!');
      console.log('📊 Claimed:', eligibleUsers.length);
      console.log('⛽ Total gas:', receipt.gasUsed.toString());

      return {
        success: true,
        txHash: receipt.hash,
        claimedCount: eligibleUsers.length,
        failedAddresses
      };

    } catch (error: any) {
      console.error('❌ Batch claim failed:', error);
      throw error;
    }
  }

  /**
   * Check if user can claim
   */
  async canUserClaim(
    comicId: string,
    userAddress: string
  ): Promise<{
    canClaim: boolean;
    reason?: string;
    availableClaims: number;
    comicDetails?: any;
  }> {
    try {
      // Get token ID
      const tokenId = await this.contract.comicIdToTokenId(comicId);
      
      if (tokenId === BigInt(0)) {
        return {
          canClaim: false,
          reason: 'Comic not found',
          availableClaims: 0
        };
      }

      // Check eligibility
      const canClaim = await this.contract.canClaim(tokenId, userAddress);
      
      if (!canClaim) {
        const hasClaimed = await this.contract.hasClaimed(tokenId, userAddress);
        if (hasClaimed) {
          return {
            canClaim: false,
            reason: 'Already claimed',
            availableClaims: 0
          };
        }
        
        return {
          canClaim: false,
          reason: 'Cannot claim (comic inactive or no supply)',
          availableClaims: 0
        };
      }

      // Get available claims
      const availableClaims = await this.contract.getAvailableClaims(tokenId);

      // Get comic details
      const comic = await this.contract.getFreeComic(tokenId);

      return {
        canClaim: true,
        availableClaims: Number(availableClaims),
        comicDetails: {
          tokenId: tokenId.toString(),
          creator: comic.creator,
          totalSupply: comic.totalSupply.toString(),
          claimedCount: comic.claimedCount.toString(),
          isActive: comic.isActive
        }
      };

    } catch (error: any) {
      console.error('Error checking claim eligibility:', error);
      return {
        canClaim: false,
        reason: error.message,
        availableClaims: 0
      };
    }
  }

  /**
   * Get treasury balance (HBAR)
   */
  async getTreasuryBalance(): Promise<string> {
    try {
      const balance = await this.provider.getBalance(this.treasuryWallet.address);
      return ethers.formatEther(balance);
    } catch (error: any) {
      console.error('Error getting treasury balance:', error);
      throw error;
    }
  }

  /**
   * Get treasury NFT balance for a specific comic
   */
  async getTreasuryNFTBalance(comicId: string): Promise<string> {
    try {
      const tokenId = await this.contract.comicIdToTokenId(comicId);
      if (tokenId === BigInt(0)) {
        throw new Error('Comic not found');
      }

      const balance = await this.contract.balanceOf(
        this.treasuryWallet.address,
        tokenId
      );

      return balance.toString();
    } catch (error: any) {
      console.error('Error getting treasury NFT balance:', error);
      throw error;
    }
  }

  /**
   * Get comic statistics
   */
  async getComicStats(comicId: string): Promise<{
    tokenId: string;
    creator: string;
    totalSupply: number;
    claimedCount: number;
    remainingClaims: number;
    isActive: boolean;
  }> {
    try {
      const tokenId = await this.contract.comicIdToTokenId(comicId);
      if (tokenId === BigInt(0)) {
        throw new Error('Comic not found');
      }

      const comic = await this.contract.getFreeComic(tokenId);
      const availableClaims = await this.contract.getAvailableClaims(tokenId);

      return {
        tokenId: tokenId.toString(),
        creator: comic.creator,
        totalSupply: Number(comic.totalSupply),
        claimedCount: Number(comic.claimedCount),
        remainingClaims: Number(availableClaims),
        isActive: comic.isActive
      };
    } catch (error: any) {
      console.error('Error getting comic stats:', error);
      throw error;
    }
  }

  /**
   * Test Arkhia connection
   */
  async testConnection(): Promise<boolean> {
    try {
      console.log('🔍 Testing Arkhia connection...');
      
      // Test basic RPC call
      const blockNumber = await this.provider.getBlockNumber();
      console.log('✅ Connected! Current block:', blockNumber);
      
      // Test treasury balance
      const balance = await this.getTreasuryBalance();
      console.log('💰 Treasury balance:', balance, 'HBAR');
      
      return true;
    } catch (error: any) {
      console.error('❌ Connection test failed:', error);
      return false;
    }
  }

  /**
   * Get service info
   */
  getServiceInfo() {
    return {
      network: ARKHIA_NETWORK,
      rpcUrl: ARKHIA_RPC_URL,
      treasuryAddress: this.treasuryWallet.address,
      contractAddress: FREE_COMICS_ADDRESS,
      provider: 'Arkhia JSON-RPC Relay'
    };
  }
}

// Export singleton instance
export default new ArkhiaGaslessClaimService();