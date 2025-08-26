// import { Comic } from '../../models/Comic.model';
// import { Library } from '../../models/Library.model';
// import { Transaction } from '../../models/Transaction.model';
// import { User } from '../../models/User.model';
// import { NFTService } from '../blockchain/nft.service';
// import mongoose from 'mongoose';

// export class MarketplaceService {
//   private nftService = new NFTService();

//   /**
//    * Purchase comic
//    */
//   async purchaseComic(
//     comicId: string,
//     buyerId: string,
//     paymentMethod: 'wallet' | 'stripe'
//   ): Promise<{
//     transaction: any;
//     libraryEntry: any;
//   }> {
//     const session = await mongoose.startSession();
//     session.startTransaction();

//     try {
//       const comic = await Comic.findById(comicId);
//       if (!comic) throw new Error('Comic not found');
      
//       if (comic.accessType !== 'paid') {
//         throw new Error('This comic is free');
//       }

//       const buyer = await User.findById(buyerId);
//       if (!buyer) throw new Error('Buyer not found');

//       // Check if already owned
//       const existing = await Library.findOne({ userId: buyerId, comicId });
//       if (existing && existing.ownership === 'purchased') {
//         throw new Error('Comic already owned');
//       }

//       // Calculate fees
//       const price = comic.price || 0;
//       const platformFee = price * 0.15; // 15% platform fee
//       const creatorRoyalty = 0; // No royalty on first sale
//       const netAmount = price - platformFee;

//       // Create transaction
//       const transaction = new Transaction({
//         type: 'purchase',
//         comicId,
//         buyerId,
//         sellerId: comic.creatorId,
//         price,
//         currency: comic.currency || 'USDT',
//         platformFee,
//         creatorRoyalty,
//         netAmount,
//         paymentMethod,
//         status: 'pending'
//       });

//       await transaction.save({ session });

//       // Process payment based on method
//       if (paymentMethod === 'wallet') {
//         // Transfer NFT if minted
//         if (comic.mintStatus === 'minted' && comic.tokenId) {
//           const txHash = await this.nftService.transferNFT(
//             comic.tokenId,
//             comic.creatorId.toString(),
//             buyer.walletAddress!
//           );
//           transaction.transactionHash = txHash;
//         }
//       }

//       // Add to buyer's library
//       const libraryEntry = new Library({
//         userId: buyerId,
//         comicId,
//         ownership: 'purchased',
//         purchaseDate: new Date(),
//         transactionId: transaction._id,
//         canResell: comic.mintStatus === 'minted'
//       });

//       await libraryEntry.save({ session });

//       // Update comic stats
//       comic.currentSupply = (comic.currentSupply || 0) + 1;
//       await comic.save({ session });

//       // Update user stats
//       await User.findByIdAndUpdate(buyerId, {
//         $inc: { 'readerStats.comicsOwned': 1, 'readerStats.totalSpent': price }
//       }, { session });

//       await User.findByIdAndUpdate(comic.creatorId, {
//         $inc: { 
//           'creatorProfile.totalSales': 1,
//           'creatorProfile.totalEarnings': netAmount
//         }
//       }, { session });

//       // Update transaction status
//       transaction.status = 'completed';
//       transaction.completedAt = new Date();
//       await transaction.save({ session });

//       await session.commitTransaction();

//       return { transaction, libraryEntry };
//     } catch (error) {
//       await session.abortTransaction();
//       throw error;
//     } finally {
//       session.endSession();
//     }
//   }

//   /**
//    * List comic for resale
//    */
//   async listForResale(
//     libraryEntryId: string,
//     userId: string,
//     price: number
//   ): Promise<void> {
//     const entry = await Library.findOne({ _id: libraryEntryId, userId });
//     if (!entry) throw new Error('Library entry not found');
    
//     if (!entry.canResell) {
//       throw new Error('This comic cannot be resold');
//     }

//     if (entry.ownership !== 'purchased') {
//       throw new Error('Can only resell purchased comics');
//     }

//     entry.isListed = true;
//     entry.resalePrice = price;
//     await entry.save();
//   }

//   /**
//    * Buy resale comic
//    */
//   async buyResaleComic(
//     libraryEntryId: string,
//     buyerId: string
//   ): Promise<any> {
//     const session = await mongoose.startSession();
//     session.startTransaction();

//     try {
//       const sellerEntry = await Library.findById(libraryEntryId)
//         .populate('comicId');
      
//       if (!sellerEntry || !sellerEntry.isListed) {
//         throw new Error('Comic not available for resale');
//       }

//       const comic = sellerEntry.comicId as any;
//       const price = sellerEntry.resalePrice!;
      
//       // Calculate fees
//       const platformFee = price * 0.05; // 5% on resales
//       const creatorRoyalty = price * (comic.royaltyPercentage / 100 || 0.1);
//       const netAmount = price - platformFee - creatorRoyalty;

//       // Create transaction
//       const transaction = new Transaction({
//         type: 'resale',
//         comicId: comic._id,
//         buyerId,
//         sellerId: sellerEntry.userId,
//         price,
//         currency: 'USDT',
//         platformFee,
//         creatorRoyalty,
//         netAmount,
//         status: 'pending'
//       });

//       await transaction.save({ session });

//       // Transfer NFT
//       if (comic.tokenId) {
//         const seller = await User.findById(sellerEntry.userId);
//         const buyer = await User.findById(buyerId);
        
//         const txHash = await this.nftService.transferNFT(
//           comic.tokenId,
//           seller!.walletAddress!,
//           buyer!.walletAddress!
//         );
        
//         transaction.transactionHash = txHash;
//       }

//       // Remove from seller's library
//       sellerEntry.isListed = false;
//       sellerEntry.ownership = 'free'; // Downgrade to free access
//       await sellerEntry.save({ session });

//       // Add to buyer's library
//       const buyerEntry = new Library({
//         userId: buyerId,
//         comicId: comic._id,
//         ownership: 'purchased',
//         purchaseDate: new Date(),
//         transactionId: transaction._id,
//         canResell: true
//       });

//       await buyerEntry.save({ session });

//       // Pay creator royalty
//       if (creatorRoyalty > 0) {
//         const royaltyTransaction = new Transaction({
//           type: 'royalty',
//           comicId: comic._id,
//           sellerId: comic.creatorId,
//           price: creatorRoyalty,
//           currency: 'USDT',
//           platformFee: 0,
//           netAmount: creatorRoyalty,
//           status: 'completed'
//         });
        
//         await royaltyTransaction.save({ session });
        
//         await User.findByIdAndUpdate(comic.creatorId, {
//           $inc: { 'creatorProfile.totalEarnings': creatorRoyalty }
//         }, { session });
//       }

//       transaction.status = 'completed';
//       transaction.completedAt = new Date();
//       await transaction.save({ session });

//       await session.commitTransaction();

//       return transaction;
//     } catch (error) {
//       await session.abortTransaction();
//       throw error;
//     } finally {
//       session.endSession();
//     }
//   }

//   /**
//    * Get marketplace listings
//    */
//   async getListings(
//     filters: {
//       type?: 'primary' | 'resale';
//       genres?: string[];
//       priceRange?: { min: number; max: number };
//       sortBy?: string;
//     }
//   ): Promise<any[]> {
//     if (filters.type === 'resale') {
//       // Get resale listings
//       const query: any = { isListed: true, ownership: 'purchased' };
      
//       if (filters.priceRange) {
//         query.resalePrice = {
//           $gte: filters.priceRange.min,
//           $lte: filters.priceRange.max
//         };
//       }

//       return Library.find(query)
//         .populate('comicId')
//         .populate('userId', 'username avatar')
//         .sort(filters.sortBy || '-listedAt');
//     } else {
//       // Get primary sales
//       const query: any = {
//         status: 'published',
//         accessType: 'paid'
//       };
      
//       if (filters.genres?.length) {
//         query.genres = { $in: filters.genres };
//       }
      
//       if (filters.priceRange) {
//         query.price = {
//           $gte: filters.priceRange.min,
//           $lte: filters.priceRange.max
//         };
//       }

//       return Comic.find(query)
//         .populate('creatorId', 'username displayName avatar')
//         .sort(filters.sortBy || '-publishedAt');
//     }
//   }
// }