import { Request, Response } from 'express';
import Comic from '../models/Comic.model';
import ComicScript from '../models/ComicScript.model';
import Chapter from '../models/Chapter.model';
import User from '../models/User.model';
import { AuthRequest } from '../types';
import mongoose from 'mongoose';
import blockchainService from '../services/blockchain/blockchain.service';


class ComicController {
  // Create comic with script builder
  async createWithScript(req: AuthRequest, res: Response): Promise<void> {
    try {
      const creatorId = req.userId;
      const { title, description, genre, tags } = req.body;

      // Verify creator role
      const user = await User.findById(creatorId);
      if (!user || user.role !== 'creator') {
        res.status(403).json({
          success: false,
          message: 'Creator access required'
        });
        return;
      }

      // Create comic
      const comic = new Comic({
        creatorId,
        title,
        description,
        genre,
        tags,
        creationType: 'script',
        status: 'draft'
      });

      await comic.save();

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
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  // Save comic script
  async saveScript(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { comicId } = req.params;
      const { title, frames, characters } = req.body;

      // Verify ownership
      const comic = await Comic.findOne({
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
      let script = await ComicScript.findOne({ comicId });
      
      if (script) {
        script.title = title;
        script.frames = frames;
        script.characters = characters;
        script.savedAt = new Date();
      } else {
        script = new ComicScript({
          comicId,
          creatorId: req.userId,
          title,
          frames,
          characters
        });
      }

      await script.save();

      res.json({
        success: true,
        message: 'Script saved successfully',
        script: {
          id: script.id,
          frames: script.frames.length,
          characters: script.characters.length
        }
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  // Create comic with file upload
  async createWithUpload(req: AuthRequest, res: Response): Promise<void> {
    try {
      const creatorId = req.userId;
      const { title, description, genre, tags } = req.body;
      
      // In production, files would be uploaded to Cloudinary/S3
      // For MVP, we'll accept URLs
      const { coverImage, pages } = req.body;

      // Verify creator role
      const user = await User.findById(creatorId);
      if (!user || user.role !== 'creator') {
        res.status(403).json({
          success: false,
          message: 'Creator access required'
        });
        return;
      }

      // Create comic
      const comic = new Comic({
        creatorId,
        title,
        description,
        coverImage,
        genre,
        tags,
        creationType: 'upload',
        status: 'draft',
        totalPages: pages?.length || 0
      });

      await comic.save();

      // Create first chapter if pages provided
      if (pages && pages.length > 0) {
        const chapter = new Chapter({
          comicId: comic._id,
          chapterNumber: 1,
          title: 'Chapter 1',
          pages
        });

        await chapter.save();
        
        comic.chapters.push(chapter._id as  mongoose.Types.ObjectId);
        comic.totalPages = pages.length;
        await comic.save();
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
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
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
async publishComic(req: AuthRequest, res: Response): Promise<void> {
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
    const comic = await Comic.findOne({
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
    const creator = await User.findById(req.userId);
    if (!creator?.walletAddress && publishType === 'nft') {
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
        maxSupply: nftDetails?.maxSupply || 100,
        currentSupply: 0,
        royaltyPercentage: nftDetails?.royaltyPercentage || 10
      };

      await comic.save();

      // Mint on blockchain
      try {
        // First, approve creator if needed
        if (creator?.walletAddress) {
          await blockchainService.approveCreator(creator.walletAddress);
        }

        // Create metadata (in production, upload to IPFS)
        const metadataURI = `https://api.quiva.io/metadata/${comicId}`;

        const result = await blockchainService.mintComicNFT(
          comicId,
          metadataURI,
          price,
          nftDetails?.maxSupply || 100,
          nftDetails?.royaltyPercentage || 10
        );

        // Update comic with NFT details
        comic.nftDetails!.mintStatus = 'minted';
        comic.nftDetails!.tokenId = result.tokenId.toString();
        comic.nftDetails!.contractAddress = process.env.CONTRACT_ADDRESS;
        await comic.save();

        res.json({
          success: true,
          message: 'Comic published as NFT successfully',
          comic: {
            id: comic.id,
            title: comic.title,
            status: comic.status,
            publishType: comic.publishType,
            nftDetails: {
              ...comic.nftDetails,
              transactionHash: result.transactionHash
            }
          }
        });
        return;
      } catch (error: any) {
        // If minting fails, update status
        comic.nftDetails!.mintStatus = 'failed';
        await comic.save();
        
        res.status(500).json({
          success: false,
          message: `NFT minting failed: ${error.message}`
        });
        return;
      }
    } else {
      await comic.save();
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
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
}

  // Get creator's comics
  async getMyComics(req: AuthRequest, res: Response): Promise<void> {
    try {
      const comics = await Comic.find({ creatorId: req.userId })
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
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  // Get single comic details
  async getComicDetails(req: Request, res: Response): Promise<void> {
    try {
      const { comicId } = req.params;
      
      const comic = await Comic.findById(comicId)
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
      await comic.save();

      res.json({
        success: true,
        comic
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
}

export default new ComicController();