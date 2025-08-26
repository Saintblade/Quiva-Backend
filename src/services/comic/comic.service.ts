// import { Comic, IComic } from '../../models/Comic.model';
// import { Chapter, IChapter } from '../../models/Chapter.model';
// import { Page, IPage } from '../../models/Page.model';
// import { User } from '../../models/User.model';
// import { CloudinaryService } from '../storage/cloudinary.service';
// import { NFTService } from '../blockchain/nft.service';
// import { ComicStatus, ComicAccessType } from '../../types';

// export class ComicService {
//   private cloudinaryService = new CloudinaryService();
//   private nftService = new NFTService();

//   /**
//    * Create a new comic
//    */
//   async createComic(
//     creatorId: string,
//     data: {
//       title: string;
//       description: string;
//       synopsis?: string;
//       genres: string[];
//       tags: string[];
//       accessType: ComicAccessType;
//       price?: number;
//       coverImage?: Express.Multer.File;
//     }
//   ): Promise<IComic> {
//     // Upload cover image
//     let coverImageUrl = '';
//     if (data.coverImage) {
//       coverImageUrl = await this.cloudinaryService.uploadImage(
//         data.coverImage,
//         `comics/${creatorId}/covers`
//       );
//     }

//     const comic = new Comic({
//       creatorId,
//       title: data.title,
//       description: data.description,
//       synopsis: data.synopsis,
//       genres: data.genres,
//       tags: data.tags,
//       status: 'draft',
//       accessType: data.accessType,
//       price: data.accessType === 'paid' ? data.price : 0,
//       coverImage: coverImageUrl,
//       chapters: [],
//       totalPages: 0,
//       totalChapters: 0
//     });

//     await comic.save();

//     // Update creator stats
//     await User.findByIdAndUpdate(creatorId, {
//       $inc: { 'creatorProfile.totalComics': 1 }
//     });

//     return comic;
//   }

//   /**
//    * Add chapter to comic
//    */
//   async addChapter(
//     comicId: string,
//     creatorId: string,
//     data: {
//       title: string;
//       description?: string;
//       pages: Express.Multer.File[];
//     }
//   ): Promise<IChapter> {
//     const comic = await Comic.findOne({ _id: comicId, creatorId });
//     if (!comic) {
//       throw new Error('Comic not found or unauthorized');
//     }

//     const chapterNumber = comic.totalChapters + 1;

//     // Create chapter
//     const chapter = new Chapter({
//       comicId,
//       chapterNumber,
//       title: data.title,
//       description: data.description,
//       pages: [],
//       isPublished: false
//     });

//     await chapter.save();

//     // Upload and create pages
//     const pagePromises = data.pages.map(async (file, index) => {
//       const imageUrl = await this.cloudinaryService.uploadImage(
//         file,
//         `comics/${creatorId}/${comicId}/chapter-${chapterNumber}`
//       );

//       const thumbnailUrl = await this.cloudinaryService.generateThumbnail(imageUrl);

//       const page = new Page({
//         chapterId: chapter._id,
//         pageNumber: index + 1,
//         imageUrl,
//         thumbnailUrl,
//         width: 1920, // Get actual dimensions from file
//         height: 2560,
//         fileSize: file.size,
//         fileType: file.mimetype
//       });

//       return page.save();
//     });

//     const pages = await Promise.all(pagePromises);
    
//     // Update chapter with page IDs
//     chapter.pages = pages.map(p => p._id);
//     await chapter.save();

//     // Update comic
//     comic.chapters.push(chapter._id);
//     comic.totalChapters += 1;
//     comic.totalPages += pages.length;
//     comic.lastChapterAt = new Date();
//     await comic.save();

//     return chapter;
//   }

//   /**
//    * Publish comic
//    */
//   async publishComic(
//     comicId: string,
//     creatorId: string,
//     options?: {
//       mintAsNFT?: boolean;
//       maxSupply?: number;
//       royaltyPercentage?: number;
//     }
//   ): Promise<IComic> {
//     const comic = await Comic.findOne({ _id: comicId, creatorId });
//     if (!comic) {
//       throw new Error('Comic not found or unauthorized');
//     }

//     if (comic.totalChapters === 0) {
//       throw new Error('Cannot publish comic without chapters');
//     }

//     comic.status = 'published';
//     comic.publishedAt = new Date();

//     // Mint as NFT if paid comic
//     if (comic.accessType === 'paid' && options?.mintAsNFT) {
//       comic.mintStatus = 'minting';
//       comic.maxSupply = options.maxSupply || 100;
//       comic.royaltyPercentage = options.royaltyPercentage || 10;

//       // Async minting process
//       this.mintComicAsNFT(comic).catch(err => {
//         console.error('NFT minting failed:', err);
//         Comic.findByIdAndUpdate(comicId, { mintStatus: 'failed' });
//       });
//     }

//     await comic.save();

//     // Publish all chapters
//     await Chapter.updateMany(
//       { comicId },
//       { isPublished: true }
//     );

//     return comic;
//   }

//   /**
//    * Mint comic as NFT
//    */
//   private async mintComicAsNFT(comic: IComic): Promise<void> {
//     try {
//       // Upload metadata to IPFS
//       const metadata = await this.nftService.createMetadata({
//         name: comic.title,
//         description: comic.description,
//         image: comic.coverImage,
//         attributes: [
//           { trait_type: 'Genre', value: comic.genres[0] },
//           { trait_type: 'Chapters', value: comic.totalChapters },
//           { trait_type: 'Pages', value: comic.totalPages },
//           { trait_type: 'Creator', value: comic.creatorId.toString() }
//         ]
//       });

//       // Deploy NFT contract or mint on existing contract
//       const { contractAddress, tokenId } = await this.nftService.mintComic(
//         comic._id.toString(),
//         metadata.uri,
//         comic.maxSupply!,
//         comic.royaltyPercentage!
//       );

//       // Update comic with NFT details
//       await Comic.findByIdAndUpdate(comic._id, {
//         mintStatus: 'minted',
//         nftAddress: contractAddress,
//         tokenId,
//         metadataURI: metadata.uri
//       });
//     } catch (error) {
//       await Comic.findByIdAndUpdate(comic._id, {
//         mintStatus: 'failed'
//       });
//       throw error;
//     }
//   }

//   /**
//    * Get comics for marketplace
//    */
//   async getMarketplaceComics(
//     filters: {
//       genres?: string[];
//       accessType?: ComicAccessType;
//       sortBy?: 'popular' | 'newest' | 'rating';
//       page?: number;
//       limit?: number;
//     }
//   ): Promise<{
//     comics: IComic[];
//     total: number;
//     pages: number;
//   }> {
//     const query: any = { status: 'published' };
    
//     if (filters.genres?.length) {
//       query.genres = { $in: filters.genres };
//     }
    
//     if (filters.accessType) {
//       query.accessType = filters.accessType;
//     }

//     const page = filters.page || 1;
//     const limit = filters.limit || 20;
//     const skip = (page - 1) * limit;

//     let sortOptions: any = {};
//     switch (filters.sortBy) {
//       case 'popular':
//         sortOptions = { views: -1 };
//         break;
//       case 'rating':
//         sortOptions = { 'rating.average': -1 };
//         break;
//       case 'newest':
//       default:
//         sortOptions = { publishedAt: -1 };
//     }

//     const [comics, total] = await Promise.all([
//       Comic.find(query)
//         .populate('creatorId', 'username displayName avatar')
//         .sort(sortOptions)
//         .skip(skip)
//         .limit(limit),
//       Comic.countDocuments(query)
//     ]);

//     return {
//       comics,
//       total,
//       pages: Math.ceil(total / limit)
//     };
//   }

//   /**
//    * View comic (increment view count)
//    */
//   async viewComic(comicId: string, userId?: string): Promise<void> {
//     await Comic.findByIdAndUpdate(comicId, {
//       $inc: { views: 1 }
//     });

//     // Track daily views for analytics
//     const today = new Date().toISOString().split('T')[0];
//     await Comic.findByIdAndUpdate(comicId, {
//       $inc: { [`analytics.dailyViews.${today}`]: 1 }
//     });
//   }

//   /**
//    * Like/unlike comic
//    */
//   async toggleLike(comicId: string, userId: string): Promise<boolean> {
//     const comic = await Comic.findById(comicId);
//     if (!comic) throw new Error('Comic not found');

//     const likeIndex = comic.likes.indexOf(userId as any);
    
//     if (likeIndex > -1) {
//       comic.likes.splice(likeIndex, 1);
//       await comic.save();
//       return false; // Unliked
//     } else {
//       comic.likes.push(userId as any);
//       await comic.save();
//       return true; // Liked
//     }
//   }

//   /**
//    * Rate comic
//    */
//   async rateComic(
//     comicId: string,
//     userId: string,
//     rating: number
//   ): Promise<void> {
//     if (rating < 1 || rating > 5) {
//       throw new Error('Rating must be between 1 and 5');
//     }

//     const comic = await Comic.findById(comicId);
//     if (!comic) throw new Error('Comic not found');

//     // Update rating distribution
//     const distribution = comic.rating.distribution || new Map();
//     distribution.set(rating, (distribution.get(rating) || 0) + 1);

//     // Calculate new average
//     const totalRatings = Array.from(distribution.values()).reduce((a, b) => a + b, 0);
//     const weightedSum = Array.from(distribution.entries())
//       .reduce((sum, [star, count]) => sum + (star * count), 0);
//     const average = weightedSum / totalRatings;

//     comic.rating = {
//       average,
//       count: totalRatings,
//       distribution
//     };

//     await comic.save();

//     // Update user's library entry with rating
//     await Library.findOneAndUpdate(
//       { userId, comicId },
//       { rating }
//     );
//   }
// }