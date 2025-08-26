// import { Request, Response } from 'express';
// import { Library } from '../models/Library.model';
// import { Comic } from '../models/Comic.model';
// import { ApiResponse } from '../types';

// export class LibraryController {
//   /**
//    * Get user's library
//    */
//   async getUserLibrary(req: Request, res: Response): Promise<void> {
//     try {
//       const userId = (req as any).user.id;
//       const { 
//         ownership, // 'free' | 'purchased' | 'all'
//         sortBy = 'addedAt',
//         page = 1,
//         limit = 20
//       } = req.query;

//       const query: any = { userId };
//       if (ownership && ownership !== 'all') {
//         query.ownership = ownership;
//       }

//       const skip = (Number(page) - 1) * Number(limit);

//       const sortOptions: any = {};
//       switch (sortBy) {
//         case 'lastRead':
//           sortOptions.lastReadAt = -1;
//           break;
//         case 'title':
//           sortOptions['comic.title'] = 1;
//           break;
//         case 'progress':
//           sortOptions.readingProgress = -1;
//           break;
//         case 'addedAt':
//         default:
//           sortOptions.addedAt = -1;
//       }

//       const [libraryEntries, total] = await Promise.all([
//         Library.find(query)
//           .populate({
//             path: 'comicId',
//             select: 'title coverImage description genres totalChapters status creatorId',
//             populate: {
//               path: 'creatorId',
//               select: 'username displayName'
//             }
//           })
//           .sort(sortOptions)
//           .skip(skip)
//           .limit(Number(limit)),
//         Library.countDocuments(query)
//       ]);

//       // Calculate statistics
//       const stats = await Library.aggregate([
//         { $match: { userId: mongoose.Types.ObjectId(userId) } },
//         {
//           $group: {
//             _id: null,
//             totalBooks: { $sum: 1 },
//             totalPurchased: {
//               $sum: { $cond: [{ $eq: ['$ownership', 'purchased'] }, 1, 0] }
//             },
//             totalFree: {
//               $sum: { $cond: [{ $eq: ['$ownership', 'free'] }, 1, 0] }
//             },
//             totalFavorites: {
//               $sum: { $cond: ['$isFavorite', 1, 0] }
//             },
//             avgProgress: { $avg: '$readingProgress' },
//             totalReadTime: { $sum: '$totalReadTime' }
//           }
//         }
//       ]);

//       const response: ApiResponse = {
//         success: true,
//         data: {
//           library: libraryEntries,
//           stats: stats[0] || {
//             totalBooks: 0,
//             totalPurchased: 0,
//             totalFree: 0,
//             totalFavorites: 0,
//             avgProgress: 0,
//             totalReadTime: 0
//           }
//         },
//         pagination: {
//           page: Number(page),
//           limit: Number(limit),
//           total,
//           pages: Math.ceil(total / Number(limit))
//         }
//       };

//       res.json(response);
//     } catch (error: any) {
//       res.status(400).json({
//         success: false,
//         error: {
//           code: 'LIBRARY_FETCH_FAILED',
//           message: error.message
//         }
//       });
//     }
//   }

//   /**
//    * Add free comic to library
//    */
//   async addToLibrary(req: Request, res: Response): Promise<void> {
//     try {
//       const userId = (req as any).user.id;
//       const { comicId } = req.params;

//       // Check if comic exists and is free
//       const comic = await Comic.findById(comicId);
//       if (!comic) {
//         res.status(404).json({
//           success: false,
//           error: {
//             code: 'COMIC_NOT_FOUND',
//             message: 'Comic not found'
//           }
//         });
//         return;
//       }

//       if (comic.accessType !== 'free') {
//         res.status(400).json({
//           success: false,
//           error: {
//             code: 'NOT_FREE',
//             message: 'This comic is not free. Please purchase it.'
//           }
//         });
//         return;
//       }

//       // Check if already in library
//       const existing = await Library.findOne({ userId, comicId });
//       if (existing) {
//         res.status(400).json({
//           success: false,
//           error: {
//             code: 'ALREADY_IN_LIBRARY',
//             message: 'Comic already in library'
//           }
//         });
//         return;
//       }

//       // Add to library
//       const libraryEntry = new Library({
//         userId,
//         comicId,
//         ownership: 'free',
//         canResell: false,
//         addedAt: new Date()
//       });

//       await libraryEntry.save();

//       // Update user stats
//       await User.findByIdAndUpdate(userId, {
//         $inc: { 'readerStats.comicsOwned': 1 }
//       });

//       const response: ApiResponse = {
//         success: true,
//         data: libraryEntry
//       };

//       res.json(response);
//     } catch (error: any) {
//       res.status(400).json({
//         success: false,
//         error: {
//           code: 'ADD_TO_LIBRARY_FAILED',
//           message: error.message
//         }
//       });
//     }
//   }

//   /**
//    * Remove from library
//    */
//   async removeFromLibrary(req: Request, res: Response): Promise<void> {
//     try {
//       const userId = (req as any).user.id;
//       const { comicId } = req.params;

//       const entry = await Library.findOne({ userId, comicId });
//       if (!entry) {
//         res.status(404).json({
//           success: false,
//           error: {
//             code: 'NOT_IN_LIBRARY',
//             message: 'Comic not found in library'
//           }
//         });
//         return;
//       }

//       if (entry.ownership === 'purchased') {
//         res.status(400).json({
//           success: false,
//           error: {
//             code: 'CANNOT_REMOVE_PURCHASED',
//             message: 'Cannot remove purchased comics from library'
//           }
//         });
//         return;
//       }

//       await entry.deleteOne();

//       // Update user stats
//       await User.findByIdAndUpdate(userId, {
//         $inc: { 'readerStats.comicsOwned': -1 }
//       });

//       const response: ApiResponse = {
//         success: true,
//         data: { message: 'Comic removed from library' }
//       };

//       res.json(response);
//     } catch (error: any) {
//       res.status(400).json({
//         success: false,
//         error: {
//           code: 'REMOVE_FROM_LIBRARY_FAILED',
//           message: error.message
//         }
//       });
//     }
//   }

//   /**
//    * Toggle favorite status
//    */
//   async toggleFavorite(req: Request, res: Response): Promise<void> {
//     try {
//       const userId = (req as any).user.id;
//       const { comicId } = req.params;

//       const entry = await Library.findOne({ userId, comicId });
//       if (!entry) {
//         res.status(404).json({
//           success: false,
//           error: {
//             code: 'NOT_IN_LIBRARY',
//             message: 'Comic not found in library'
//           }
//         });
//         return;
//       }

//       entry.isFavorite = !entry.isFavorite;
//       await entry.save();

//       const response: ApiResponse = {
//         success: true,
//         data: {
//           isFavorite: entry.isFavorite
//         }
//       };

//       res.json(response);
//     } catch (error: any) {
//       res.status(400).json({
//         success: false,
//         error: {
//           code: 'TOGGLE_FAVORITE_FAILED',
//           message: error.message
//         }
//       });
//     }
//   }

//   /**
//    * Update reading progress
//    */
//   async updateProgress(req: Request, res: Response): Promise<void> {
//     try {
//       const userId = (req as any).user.id;
//       const { comicId } = req.params;
//       const { 
//         chapterNumber,
//         pageNumber,
//         readTime // in seconds
//       } = req.body;

//       const entry = await Library.findOne({ userId, comicId });
//       if (!entry) {
//         res.status(404).json({
//           success: false,
//           error: {
//             code: 'NOT_IN_LIBRARY',
//             message: 'Comic not found in library'
//           }
//         });
//         return;
//       }

//       // Get comic details for progress calculation
//       const comic = await Comic.findById(comicId)
//         .populate('chapters', 'chapterNumber pages');

//       if (!comic) {
//         res.status(404).json({
//           success: false,
//           error: {
//             code: 'COMIC_NOT_FOUND',
//             message: 'Comic not found'
//           }
//         });
//         return;
//       }

//       // Calculate reading progress
//       const totalPages = comic.totalPages;
//       const currentChapter = comic.chapters.find(
//         (ch: any) => ch.chapterNumber === chapterNumber
//       );
      
//       if (!currentChapter) {
//         res.status(400).json({
//           success: false,
//           error: {
//             code: 'INVALID_CHAPTER',
//             message: 'Invalid chapter number'
//           }
//         });
//         return;
//       }

//       // Calculate pages read
//       let pagesRead = 0;
//       for (const chapter of comic.chapters) {
//         if (chapter.chapterNumber < chapterNumber) {
//           pagesRead += chapter.pages.length;
//         } else if (chapter.chapterNumber === chapterNumber) {
//           pagesRead += pageNumber;
//           break;
//         }
//       }

//       const progress = Math.round((pagesRead / totalPages) * 100);

//       // Update entry
//       entry.lastReadChapter = chapterNumber;
//       entry.lastReadPage = pageNumber;
//       entry.readingProgress = progress;
//       entry.totalReadTime += Math.round(readTime / 60); // Convert to minutes
//       entry.lastReadAt = new Date();
      
//       await entry.save();

//       // Update user reading stats
//       await User.findByIdAndUpdate(userId, {
//         $inc: { 'readerStats.readingTime': Math.round(readTime / 60) }
//       });

//       // Track chapter view
//       await Chapter.findByIdAndUpdate(currentChapter._id, {
//         $inc: { views: 1 }
//       });

//       const response: ApiResponse = {
//         success: true,
//         data: {
//           progress: entry.readingProgress,
//           lastReadChapter: entry.lastReadChapter,
//           lastReadPage: entry.lastReadPage
//         }
//       };

//       res.json(response);
//     } catch (error: any) {
//       res.status(400).json({
//         success: false,
//         error: {
//           code: 'UPDATE_PROGRESS_FAILED',
//           message: error.message
//         }
//       });
//     }
//   }

//   /**
//    * Add bookmark
//    */
//   async addBookmark(req: Request, res: Response): Promise<void> {
//     try {
//       const userId = (req as any).user.id;
//       const { comicId } = req.params;
//       const { chapterNumber, pageNumber, note } = req.body;

//       const entry = await Library.findOne({ userId, comicId });
//       if (!entry) {
//         res.status(404).json({
//           success: false,
//           error: {
//             code: 'NOT_IN_LIBRARY',
//             message: 'Comic not found in library'
//           }
//         });
//         return;
//       }

//       // Add bookmark
//       entry.bookmarks.push({
//         chapterId: chapterNumber,
//         pageNumber,
//         note,
//         createdAt: new Date()
//       });

//       await entry.save();

//       const response: ApiResponse = {
//         success: true,
//         data: {
//           bookmark: entry.bookmarks[entry.bookmarks.length - 1]
//         }
//       };

//       res.json(response);
//     } catch (error: any) {
//       res.status(400).json({
//         success: false,
//         error: {
//           code: 'ADD_BOOKMARK_FAILED',
//           message: error.message
//         }
//       });
//     }
//   }

//   /**
//    * Get reading history
//    */
//   async getReadingHistory(req: Request, res: Response): Promise<void> {
//     try {
//       const userId = (req as any).user.id;
//       const { days = 30 } = req.query;

//       const startDate = new Date();
//       startDate.setDate(startDate.getDate() - Number(days));

//       const history = await Library.find({
//         userId,
//         lastReadAt: { $gte: startDate }
//       })
//         .populate('comicId', 'title coverImage')
//         .sort('-lastReadAt')
//         .limit(50);

//       const response: ApiResponse = {
//         success: true,
//         data: history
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
// }