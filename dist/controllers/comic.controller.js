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
const Comic_model_1 = __importDefault(require("../models/Comic.model"));
const ComicScript_model_1 = __importDefault(require("../models/ComicScript.model"));
const Chapter_model_1 = __importDefault(require("../models/Chapter.model"));
const User_model_1 = __importDefault(require("../models/User.model"));
const blockchain_service_1 = __importDefault(require("../services/blockchain/blockchain.service"));
class ComicController {
    // Create comic with script builder
    createWithScript(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const creatorId = req.userId;
                const { title, description, genre, tags } = req.body;
                // Verify creator role
                const user = yield User_model_1.default.findById(creatorId);
                if (!user || user.role !== 'creator') {
                    res.status(403).json({
                        success: false,
                        message: 'Creator access required'
                    });
                    return;
                }
                // Create comic
                const comic = new Comic_model_1.default({
                    creatorId,
                    title,
                    description,
                    genre,
                    tags,
                    creationType: 'script',
                    status: 'draft'
                });
                yield comic.save();
                res.status(201).json({
                    success: true,
                    message: 'Comic created successfully',
                    comic: {
                        id: comic.id,
                        title: comic.title,
                        status: comic.status,
                        creationType: comic.creationType
                    }
                });
            }
            catch (error) {
                res.status(500).json({
                    success: false,
                    message: error.message
                });
            }
        });
    }
    // Save comic script
    saveScript(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { comicId } = req.params;
                const { title, frames, characters } = req.body;
                // Verify ownership
                const comic = yield Comic_model_1.default.findOne({
                    _id: comicId,
                    creatorId: req.userId
                });
                if (!comic) {
                    res.status(404).json({
                        success: false,
                        message: 'Comic not found or unauthorized'
                    });
                    return;
                }
                // Save or update script
                let script = yield ComicScript_model_1.default.findOne({ comicId });
                if (script) {
                    script.title = title;
                    script.frames = frames;
                    script.characters = characters;
                    script.savedAt = new Date();
                }
                else {
                    script = new ComicScript_model_1.default({
                        comicId,
                        creatorId: req.userId,
                        title,
                        frames,
                        characters
                    });
                }
                yield script.save();
                res.json({
                    success: true,
                    message: 'Script saved successfully',
                    script: {
                        id: script.id,
                        frames: script.frames.length,
                        characters: script.characters.length
                    }
                });
            }
            catch (error) {
                res.status(500).json({
                    success: false,
                    message: error.message
                });
            }
        });
    }
    // Create comic with file upload
    createWithUpload(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const creatorId = req.userId;
                const { title, description, genre, tags } = req.body;
                // In production, files would be uploaded to Cloudinary/S3
                // For MVP, we'll accept URLs
                const { coverImage, pages } = req.body;
                // Verify creator role
                const user = yield User_model_1.default.findById(creatorId);
                if (!user || user.role !== 'creator') {
                    res.status(403).json({
                        success: false,
                        message: 'Creator access required'
                    });
                    return;
                }
                // Create comic
                const comic = new Comic_model_1.default({
                    creatorId,
                    title,
                    description,
                    coverImage,
                    genre,
                    tags,
                    creationType: 'upload',
                    status: 'draft',
                    totalPages: (pages === null || pages === void 0 ? void 0 : pages.length) || 0
                });
                yield comic.save();
                // Create first chapter if pages provided
                if (pages && pages.length > 0) {
                    const chapter = new Chapter_model_1.default({
                        comicId: comic._id,
                        chapterNumber: 1,
                        title: 'Chapter 1',
                        pages
                    });
                    yield chapter.save();
                    comic.chapters.push(chapter._id);
                    comic.totalPages = pages.length;
                    yield comic.save();
                }
                res.status(201).json({
                    success: true,
                    message: 'Comic uploaded successfully',
                    comic: {
                        id: comic.id,
                        title: comic.title,
                        totalPages: comic.totalPages,
                        status: comic.status
                    }
                });
            }
            catch (error) {
                res.status(500).json({
                    success: false,
                    message: error.message
                });
            }
        });
    }
    //   // Publish comic (Free or NFT)
    //   async publishComic(req: AuthRequest, res: Response): Promise<void> {
    //     try {
    //       const { comicId } = req.params;
    //       const { publishType, price, nftDetails } = req.body;
    //       // Validate publish type
    //       if (!['free', 'nft'].includes(publishType)) {
    //         res.status(400).json({
    //           success: false,
    //           message: 'Invalid publish type. Must be "free" or "nft"'
    //         });
    //         return;
    //       }
    //       // Find comic and verify ownership
    //       const comic = await Comic.findOne({
    //         _id: comicId,
    //         creatorId: req.userId
    //       });
    //       if (!comic) {
    //         res.status(404).json({
    //           success: false,
    //           message: 'Comic not found or unauthorized'
    //         });
    //         return;
    //       }
    //       // Check if already published
    //       if (comic.status === 'published') {
    //         res.status(400).json({
    //           success: false,
    //           message: 'Comic is already published'
    //         });
    //         return;
    //       }
    //       // Update comic
    //       comic.status = 'published';
    //       comic.publishType = publishType;
    //       comic.publishedAt = new Date();
    //       if (publishType === 'nft') {
    //         if (!price || price <= 0) {
    //           res.status(400).json({
    //             success: false,
    //             message: 'Price is required for NFT comics'
    //           });
    //           return;
    //         }
    //         comic.price = price;
    //         comic.nftDetails = {
    //           mintStatus: 'pending',
    //           maxSupply: nftDetails?.maxSupply || 100,
    //           currentSupply: 0,
    //           royaltyPercentage: nftDetails?.royaltyPercentage || 10
    //         };
    //         // In production, trigger NFT minting process here
    //         // For MVP, we'll simulate it
    //         setTimeout(() => {
    //           Comic.findByIdAndUpdate(comicId, {
    //             'nftDetails.mintStatus': 'minted',
    //             'nftDetails.tokenId': 'MOCK_TOKEN_' + Date.now(),
    //             'nftDetails.contractAddress': '0x' + 'a'.repeat(40)
    //           }).exec();
    //         }, 3000);
    //       }
    //       await comic.save();
    //       res.json({
    //         success: true,
    //         message: `Comic published as ${publishType}`,
    //         comic: {
    //           id: comic.id,
    //           title: comic.title,
    //           status: comic.status,
    //           publishType: comic.publishType,
    //           price: comic.price,
    //           nftDetails: comic.nftDetails
    //         }
    //       });
    //     } catch (error: any) {
    //       res.status(500).json({
    //         success: false,
    //         message: error.message
    //       });
    //     }
    //   }
    // Update the publishComic method:
    publishComic(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { comicId } = req.params;
                const { publishType, price, nftDetails } = req.body;
                // Validate publish type
                if (!['free', 'nft'].includes(publishType)) {
                    res.status(400).json({
                        success: false,
                        message: 'Invalid publish type. Must be "free" or "nft"'
                    });
                    return;
                }
                // Find comic and verify ownership
                const comic = yield Comic_model_1.default.findOne({
                    _id: comicId,
                    creatorId: req.userId
                });
                if (!comic) {
                    res.status(404).json({
                        success: false,
                        message: 'Comic not found or unauthorized'
                    });
                    return;
                }
                // Check if already published
                if (comic.status === 'published') {
                    res.status(400).json({
                        success: false,
                        message: 'Comic is already published'
                    });
                    return;
                }
                // Get creator's wallet address
                const creator = yield User_model_1.default.findById(req.userId);
                if (!(creator === null || creator === void 0 ? void 0 : creator.walletAddress) && publishType === 'nft') {
                    res.status(400).json({
                        success: false,
                        message: 'Wallet address required for NFT minting'
                    });
                    return;
                }
                // Update comic
                comic.status = 'published';
                comic.publishType = publishType;
                comic.publishedAt = new Date();
                if (publishType === 'nft') {
                    if (!price || price <= 0) {
                        res.status(400).json({
                            success: false,
                            message: 'Price is required for NFT comics'
                        });
                        return;
                    }
                    comic.price = price;
                    comic.nftDetails = {
                        mintStatus: 'pending',
                        maxSupply: (nftDetails === null || nftDetails === void 0 ? void 0 : nftDetails.maxSupply) || 100,
                        currentSupply: 0,
                        royaltyPercentage: (nftDetails === null || nftDetails === void 0 ? void 0 : nftDetails.royaltyPercentage) || 10
                    };
                    yield comic.save();
                    // Mint on blockchain
                    try {
                        // First, approve creator if needed
                        if (creator === null || creator === void 0 ? void 0 : creator.walletAddress) {
                            yield blockchain_service_1.default.approveCreator(creator.walletAddress);
                        }
                        // Create metadata (in production, upload to IPFS)
                        const metadataURI = `https://api.quiva.io/metadata/${comicId}`;
                        const result = yield blockchain_service_1.default.mintComicNFT(comicId, metadataURI, price, (nftDetails === null || nftDetails === void 0 ? void 0 : nftDetails.maxSupply) || 100, (nftDetails === null || nftDetails === void 0 ? void 0 : nftDetails.royaltyPercentage) || 10);
                        // Update comic with NFT details
                        comic.nftDetails.mintStatus = 'minted';
                        comic.nftDetails.tokenId = result.tokenId.toString();
                        comic.nftDetails.contractAddress = process.env.CONTRACT_ADDRESS;
                        yield comic.save();
                        res.json({
                            success: true,
                            message: 'Comic published as NFT successfully',
                            comic: {
                                id: comic.id,
                                title: comic.title,
                                status: comic.status,
                                publishType: comic.publishType,
                                nftDetails: Object.assign(Object.assign({}, comic.nftDetails), { transactionHash: result.transactionHash })
                            }
                        });
                        return;
                    }
                    catch (error) {
                        // If minting fails, update status
                        comic.nftDetails.mintStatus = 'failed';
                        yield comic.save();
                        res.status(500).json({
                            success: false,
                            message: `NFT minting failed: ${error.message}`
                        });
                        return;
                    }
                }
                else {
                    yield comic.save();
                    res.json({
                        success: true,
                        message: 'Comic published as free',
                        comic: {
                            id: comic.id,
                            title: comic.title,
                            status: comic.status,
                            publishType: comic.publishType
                        }
                    });
                }
            }
            catch (error) {
                res.status(500).json({
                    success: false,
                    message: error.message
                });
            }
        });
    }
    // Get creator's comics
    getMyComics(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const comics = yield Comic_model_1.default.find({ creatorId: req.userId })
                    .sort({ createdAt: -1 });
                res.json({
                    success: true,
                    comics: comics.map(comic => ({
                        id: comic.id,
                        title: comic.title,
                        description: comic.description,
                        coverImage: comic.coverImage,
                        status: comic.status,
                        publishType: comic.publishType,
                        creationType: comic.creationType,
                        totalPages: comic.totalPages,
                        views: comic.views,
                        likes: comic.likes,
                        createdAt: comic.createdAt
                    }))
                });
            }
            catch (error) {
                res.status(500).json({
                    success: false,
                    message: error.message
                });
            }
        });
    }
    // Get single comic details
    getComicDetails(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { comicId } = req.params;
                const comic = yield Comic_model_1.default.findById(comicId)
                    .populate('creatorId', 'username displayName creatorProfile');
                if (!comic) {
                    res.status(404).json({
                        success: false,
                        message: 'Comic not found'
                    });
                    return;
                }
                // Increment views
                comic.views += 1;
                yield comic.save();
                res.json({
                    success: true,
                    comic
                });
            }
            catch (error) {
                res.status(500).json({
                    success: false,
                    message: error.message
                });
            }
        });
    }
}
exports.default = new ComicController();
