// import { Request, Response } from 'express';
// import { NFTService } from '../services/blockchain/nft.service';
// import { Comic } from '../models/Comic.model';
// import { NFTMetadata } from '../models/NFTMetadata.model';
// import { Transaction } from '../models/Transaction.model';
// import { ApiResponse } from '../types';

// export class NFTController {
//   private nftService = new NFTService();

//   /**
//    * Mint comic as NFT
//    */
//   async mintComic(req: Request, res: Response): Promise<void> {
//     try {
//       const userId = (req as any).user.id;
//       const { comicId } = req.params;
//       const { 
//         maxSupply = 100,
//         price,
//         royaltyPercentage = 10,
//         metadata 
//       } = req.body;

//       // Verify comic ownership
//       const comic = await Comic.findOne({ 
//         _id: comicId, 
//         creatorId: userId 
//       });

//       if (!comic) {
//         res.status(404).json({
//           success: false,
//           error: {
//             code: 'COMIC_NOT_FOUND',
//             message: 'Comic not found or unauthorized'
//           }
//         });
//         return;
//       }

//       if (comic.mintStatus === 'minted') {
//         res.status(400).json({
//           success: false,
//           error: {
//             code: 'ALREADY_MINTED',
//             message: 'Comic is already minted as NFT'
//           }
//         });
//         return;
//       }

//       // Update comic status
//       comic.mintStatus = 'minting';
//       await comic.save();

//       try {
//         // Create and upload metadata to IPFS
//         const nftMetadata = await this.nftService.createMetadata({
//           name: comic.title,
//           description: comic.description,
//           image: comic.coverImage,
//           attributes: [
//             { trait_type: 'Creator', value: (req as any).user.username },
//             { trait_type: 'Genre', value: comic.genres[0] },
//             { trait_type: 'Chapters', value: comic.totalChapters },
//             { trait_type: 'Pages', value: comic.totalPages },
//             { trait_type: 'Release Year', value: new Date(comic.publishedAt!).getFullYear() }
//           ],
//           ...metadata
//         });

//         // Mint NFT on blockchain
//         const mintResult = await this.nftService.mintComic(
//           comicId,
//           nftMetadata.uri,
//           maxSupply,
//           royaltyPercentage
//         );

//         // Update comic with NFT details
//         comic.mintStatus = 'minted';
//         comic.nftAddress = mintResult.contractAddress;
//         comic.tokenId = mintResult.tokenId;
//         comic.maxSupply = maxSupply;
//         comic.price = price;
//         comic.royaltyPercentage = royaltyPercentage;
//         comic.metadataURI = nftMetadata.uri;
//         await comic.save();

//         // Save NFT metadata
//         const nftRecord = new NFTMetadata({
//           comicId,
//           tokenId: mintResult.tokenId,
//           contractAddress: mintResult.contractAddress,
//           metadataURI: nftMetadata.uri,
//           ipfsHash: nftMetadata.hash,
//           maxSupply,
//           currentSupply: 0,
//           price,
//           royaltyPercentage,
//           creator: userId,
//           metadata: nftMetadata
//         });
//         await nftRecord.save();

//         const response: ApiResponse = {
//           success: true,
//           data: {
//             comic,
//             nft: {
//               tokenId: mintResult.tokenId,
//               contractAddress: mintResult.contractAddress,
//               metadataURI: nftMetadata.uri,
//               transactionHash: mintResult.transactionHash
//             }
//           }
//         };

//         res.json(response);
//       } catch (mintError: any) {
//         // Revert comic status on failure
//         comic.mintStatus = 'failed';
//         await comic.save();
//         throw mintError;
//       }
//     } catch (error: any) {
//       res.status(400).json({
//         success: false,
//         error: {
//           code: 'MINT_FAILED',
//           message: error.message
//         }
//       });
//     }
//   }

//   /**
//    * Get NFT metadata
//    */
//   async getNFTMetadata(req: Request, res: Response): Promise<void> {
//     try {
//       const { tokenId } = req.params;

//       const metadata = await this.nftService.getNFTMetadata(tokenId);

//       const response: ApiResponse = {
//         success: true,
//         data: metadata
//       };

//       res.json(response);
//     } catch (error: any) {
//       res.status(400).json({
//         success: false,
//         error: {
//           code: 'METADATA_FETCH_FAILED',
//           message: error.message
//         }
//       });
//     }
//   }

//   /**
//    * Get NFT ownership info
//    */
//   async getNFTOwnership(req: Request, res: Response): Promise<void> {
//     try {
//       const { comicId } = req.params;

//       const nft = await NFTMetadata.findOne({ comicId })
//         .populate('owners.user', 'username avatar walletAddress');

//       if (!nft) {
//         res.status(404).json({
//           success: false,
//           error: {
//             code: 'NFT_NOT_FOUND',
//             message: 'NFT not found for this comic'
//           }
//         });
//         return;
//       }

//       const ownership = await this.nftService.getOwnership(
//         nft.contractAddress,
//         nft.tokenId
//       );

//       const response: ApiResponse = {
//         success: true,
//         data: {
//           nft,
//           ownership,
//           totalSupply: nft.maxSupply,
//           currentSupply: nft.currentSupply,
//           availableSupply: nft.maxSupply - nft.currentSupply
//         }
//       };

//       res.json(response);
//     } catch (error: any) {
//       res.status(400).json({
//         success: false,
//         error: {
//           code: 'OWNERSHIP_FETCH_FAILED',
//           message: error.message
//         }
//       });
//     }
//   }

//   /**
//    * Transfer NFT
//    */
//   async transferNFT(req: Request, res: Response): Promise<void> {
//     try {
//       const userId = (req as any).user.id;
//       const { tokenId, toAddress } = req.body;

//       const user = await User.findById(userId);
//       if (!user?.walletAddress) {
//         res.status(400).json({
//           success: false,
//           error: {
//             code: 'NO_WALLET',
//             message: 'User wallet not connected'
//           }
//         });
//         return;
//       }

//       // Verify ownership
//       const isOwner = await this.nftService.verifyOwnership(
//         tokenId,
//         user.walletAddress
//       );

//       if (!isOwner) {
//         res.status(403).json({
//           success: false,
//           error: {
//             code: 'NOT_OWNER',
//             message: 'You do not own this NFT'
//           }
//         });
//         return;
//       }

//       // Transfer NFT
//       const txHash = await this.nftService.transferNFT(
//         tokenId,
//         user.walletAddress,
//         toAddress
//       );

//       // Update database records
//       await Library.findOneAndUpdate(
//         { userId, 'nft.tokenId': tokenId },
//         { ownership: 'transferred', transferredTo: toAddress }
//       );

//       const response: ApiResponse = {
//         success: true,
//         data: {
//           transactionHash: txHash,
//           from: user.walletAddress,
//           to: toAddress,
//           tokenId
//         }
//       };

//       res.json(response);
//     } catch (error: any) {
//       res.status(400).json({
//         success: false,
//         error: {
//           code: 'TRANSFER_FAILED',
//           message: error.message
//         }
//       });
//     }
//   }

//   /**
//    * Get NFT transaction history
//    */
//   async getNFTHistory(req: Request, res: Response): Promise<void> {
//     try {
//       const { comicId } = req.params;

//       const transactions = await Transaction.find({
//         comicId,
//         type: { $in: ['purchase', 'resale'] }
//       })
//         .populate('buyerId', 'username avatar')
//         .populate('sellerId', 'username avatar')
//         .sort('-createdAt');

//       const nft = await NFTMetadata.findOne({ comicId });

//       const response: ApiResponse = {
//         success: true,
//         data: {
//           transactions,
//           nft: {
//             tokenId: nft?.tokenId,
//             contractAddress: nft?.contractAddress,
//             totalVolume: transactions.reduce((sum, tx) => sum + tx.price, 0),
//             totalTransactions: transactions.length
//           }
//         }
//       };

//       res.json(response);
//     } catch (error: any) {
//       res.status(400).json({
//         success: false,
//         error: {
//           code: 'HISTORY_FETCH_FAILED',
//           message: error.message
//         }
//       });
//     }
//   }

//   /**
//    * Update NFT royalty settings
//    */
//   async updateRoyalty(req: Request, res: Response): Promise<void> {
//     try {
//       const userId = (req as any).user.id;
//       const { comicId } = req.params;
//       const { royaltyPercentage } = req.body;

//       if (royaltyPercentage < 0 || royaltyPercentage > 50) {
//         res.status(400).json({
//           success: false,
//           error: {
//             code: 'INVALID_ROYALTY',
//             message: 'Royalty must be between 0% and 50%'
//           }
//         });
//         return;
//       }

//       const comic = await Comic.findOne({ 
//         _id: comicId, 
//         creatorId: userId,
//         mintStatus: 'minted'
//       });

//       if (!comic) {
//         res.status(404).json({
//           success: false,
//           error: {
//             code: 'NFT_NOT_FOUND',
//             message: 'NFT not found or unauthorized'
//           }
//         });
//         return;
//       }

//       // Update royalty on blockchain
//       await this.nftService.updateRoyalty(
//         comic.nftAddress!,
//         comic.tokenId!,
//         royaltyPercentage
//       );

//       // Update database
//       comic.royaltyPercentage = royaltyPercentage;
//       await comic.save();

//       await NFTMetadata.findOneAndUpdate(
//         { comicId },
//         { royaltyPercentage }
//       );

//       const response: ApiResponse = {
//         success: true,
//         data: {
//           message: 'Royalty updated successfully',
//           royaltyPercentage
//         }
//       };

//       res.json(response);
//     } catch (error: any) {
//       res.status(400).json({
//         success: false,
//         error: {
//           code: 'ROYALTY_UPDATE_FAILED',
//           message: error.message
//         }
//       });
//     }
//   }

//   /**
//    * Burn NFT (destroy)
//    */
//   async burnNFT(req: Request, res: Response): Promise<void> {
//     try {
//       const userId = (req as any).user.id;
//       const { tokenId } = req.params;

//       const user = await User.findById(userId);
//       if (!user?.walletAddress) {
//         res.status(400).json({
//           success: false,
//           error: {
//             code: 'NO_WALLET',
//             message: 'User wallet not connected'
//           }
//         });
//         return;
//       }

//       // Verify ownership
//       const isOwner = await this.nftService.verifyOwnership(
//         tokenId,
//         user.walletAddress
//       );

//       if (!isOwner) {
//         res.status(403).json({
//           success: false,
//           error: {
//             code: 'NOT_OWNER',
//             message: 'You do not own this NFT'
//           }
//         });
//         return;
//       }

//       // Burn NFT on blockchain
//       const txHash = await this.nftService.burnNFT(tokenId, user.walletAddress);

//       // Update database
//       await NFTMetadata.findOneAndUpdate(
//         { tokenId },
//         { 
//           $inc: { currentSupply: -1 },
//           $push: { 
//             burnHistory: {
//               user: userId,
//               burnedAt: new Date(),
//               transactionHash: txHash
//             }
//           }
//         }
//       );

//       await Library.findOneAndDelete({
//         userId,
//         'nft.tokenId': tokenId
//       });

//       const response: ApiResponse = {
//         success: true,
//         data: {
//           message: 'NFT burned successfully',
//           transactionHash: txHash
//         }
//       };

//       res.json(response);
//     } catch (error: any) {
//       res.status(400).json({
//         success: false,
//         error: {
//           code: 'BURN_FAILED',
//           message: error.message
//         }
//       });
//     }
//   }
// }