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
const ethers_1 = require("ethers");
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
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
    constructor() {
        // Configure for testnet (e.g., Polygon Mumbai, Sepolia, etc.)
        this.provider = new ethers_1.ethers.JsonRpcProvider(process.env.RPC_URL || 'https://testnet.hashio.io/api');
        this.wallet = new ethers_1.ethers.Wallet(process.env.PRIVATE_KEY || '', this.provider);
        this.contractAddress = process.env.CONTRACT_ADDRESS || '0xF5CBD0241D176C6cF35564d2F5b701F74a0756E8';
        this.contract = new ethers_1.ethers.Contract(this.contractAddress, CONTRACT_ABI, this.wallet);
    }
    // Mint a comic as NFT
    mintComicNFT(comicId, metadataURI, price, maxSupply, royaltyPercentage) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                // Convert price to wei (assuming price is in MATIC/ETH)
                const priceInWei = ethers_1.ethers.parseEther(price.toString());
                // Convert royalty percentage to basis points (10% = 1000)
                const royaltyBasisPoints = royaltyPercentage * 100;
                yield this.approveCreator(this.wallet.address);
                const tx = yield this.contract.mintComic(comicId, metadataURI, priceInWei, maxSupply, royaltyBasisPoints);
                const receipt = yield tx.wait();
                // Extract tokenId from event logs
                const event = receipt.logs.find((log) => { var _a; return ((_a = log.fragment) === null || _a === void 0 ? void 0 : _a.name) === 'ComicMinted'; });
                const tokenId = event ? Number(event.args[0]) : 0;
                return {
                    tokenId,
                    transactionHash: receipt.hash
                };
            }
            catch (error) {
                console.error('Minting error:', error);
                throw new Error(`Failed to mint NFT: ${error.message}`);
            }
        });
    }
    // Get comic details from blockchain
    getComicOnChain(tokenId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const comic = yield this.contract.getComic(tokenId);
                return {
                    tokenId: Number(comic.tokenId),
                    creator: comic.creator,
                    metadataURI: comic.metadataURI,
                    price: ethers_1.ethers.formatEther(comic.price),
                    maxSupply: Number(comic.maxSupply),
                    currentSupply: Number(comic.currentSupply),
                    royaltyPercentage: Number(comic.royaltyPercentage) / 100,
                    isActive: comic.isActive
                };
            }
            catch (error) {
                console.error('Get comic error:', error);
                throw new Error(`Failed to get comic: ${error.message}`);
            }
        });
    }
    // Check if comic is already minted
    isComicMinted(comicId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const tokenId = yield this.contract.comicIdToTokenId(comicId);
                return tokenId > 0;
            }
            catch (error) {
                return false;
            }
        });
    }
    // Approve a creator address
    approveCreator(creatorAddress) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const tx = yield this.contract.approveCreator(creatorAddress);
                const receipt = yield tx.wait();
                return receipt.hash;
            }
            catch (error) {
                throw new Error(`Failed to approve creator: ${error.message}`);
            }
        });
    }
    // Get wallet balance
    getBalance(address) {
        return __awaiter(this, void 0, void 0, function* () {
            const balance = yield this.provider.getBalance(address);
            return ethers_1.ethers.formatEther(balance);
        });
    }
}
exports.default = new BlockchainService();
