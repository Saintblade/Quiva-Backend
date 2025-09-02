import { ethers } from 'ethers';
import dotenv from 'dotenv';
dotenv.config();

// ABI for the functions we need
const CONTRACT_ABI = [
  "function mintComic(string comicId, string metadataURI, uint256 price, uint256 maxSupply, uint256 royaltyPercentage) returns (uint256)",
  "function purchaseComic(uint256 tokenId, uint256 amount) payable",
  "function getComic(uint256 tokenId) view returns (tuple(uint256 tokenId, address creator, string metadataURI, uint256 price, uint256 maxSupply, uint256 currentSupply, uint256 royaltyPercentage, bool isActive))",
  "function approveCreator(address creator)",
  "function withdrawEarnings()",
  "function comicIdToTokenId(string) view returns (uint256)",
  "event ComicMinted(uint256 indexed tokenId, address indexed creator, string comicId, uint256 price, uint256 maxSupply)",
  "event ComicPurchased(uint256 indexed tokenId, address indexed buyer, address indexed creator, uint256 price)"
];

class BlockchainService {
  private provider: ethers.JsonRpcProvider;
  private wallet: ethers.Wallet;
  private contract: ethers.Contract;
  private contractAddress: string;

  constructor() {
    // Configure for testnet (e.g., Polygon Mumbai, Sepolia, etc.)
    this.provider = new ethers.JsonRpcProvider(
      process.env.RPC_URL || 'https://testnet.hashio.io/api'
    );
    
    this.wallet = new ethers.Wallet(
      process.env.PRIVATE_KEY || '',
      this.provider
    );
    
    this.contractAddress = process.env.CONTRACT_ADDRESS || '0xF5CBD0241D176C6cF35564d2F5b701F74a0756E8';
    
    this.contract = new ethers.Contract(
      this.contractAddress,
      CONTRACT_ABI,
      this.wallet
    );
  }

  // Mint a comic as NFT
  async mintComicNFT(
    comicId: string,
    metadataURI: string,
    price: number,
    maxSupply: number,
    royaltyPercentage: number
  ): Promise<{ tokenId: number; transactionHash: string }> {
    try {
      // Convert price to wei (assuming price is in MATIC/ETH)
      const priceInWei = ethers.parseEther(price.toString());
      
      // Convert royalty percentage to basis points (10% = 1000)
      const royaltyBasisPoints = royaltyPercentage * 100;

      await this.approveCreator(this.wallet.address);

      const tx = await this.contract.mintComic(
        comicId,
        metadataURI,
        priceInWei,
        maxSupply,
        royaltyBasisPoints,
       
      );

      const receipt = await tx.wait();
      
      // Extract tokenId from event logs
      const event = receipt.logs.find(
        (log: any) => log.fragment?.name === 'ComicMinted'
      );
      
      const tokenId = event ? Number(event.args[0]) : 0;

      return {
        tokenId,
        transactionHash: receipt.hash
      };
    } catch (error: any) {
      console.error('Minting error:', error);
      throw new Error(`Failed to mint NFT: ${error.message}`);
    }
  }

  // Get comic details from blockchain
  async getComicOnChain(tokenId: number) {
    try {
      const comic = await this.contract.getComic(tokenId);
      return {
        tokenId: Number(comic.tokenId),
        creator: comic.creator,
        metadataURI: comic.metadataURI,
        price: ethers.formatEther(comic.price),
        maxSupply: Number(comic.maxSupply),
        currentSupply: Number(comic.currentSupply),
        royaltyPercentage: Number(comic.royaltyPercentage) / 100,
        isActive: comic.isActive
      };
    } catch (error: any) {
      console.error('Get comic error:', error);
      throw new Error(`Failed to get comic: ${error.message}`);
    }
  }

  // Check if comic is already minted
  async isComicMinted(comicId: string): Promise<boolean> {
    try {
      const tokenId = await this.contract.comicIdToTokenId(comicId);
      return tokenId > 0;
    } catch (error) {
      return false;
    }
  }

  // Approve a creator address
  async approveCreator(creatorAddress: string): Promise<string> {
    try {
      const tx = await this.contract.approveCreator(creatorAddress);
      const receipt = await tx.wait();
      return receipt.hash;
    } catch (error: any) {
      throw new Error(`Failed to approve creator: ${error.message}`);
    }
  }

  // Get wallet balance
  async getBalance(address: string): Promise<string> {
    const balance = await this.provider.getBalance(address);
    return ethers.formatEther(balance);
  }
}

export default new BlockchainService();