"use strict";
// import { Request, Response } from 'express';
// import { MarketplaceService } from '../services/marketplace/marketplace.service';
// export class MarketplaceController {
//   private marketplaceService = new MarketplaceService();
//   async purchaseComic(req: Request, res: Response): Promise<void> {
//     try {
//       const userId = (req as any).user.id;
//       const { comicId } = req.params;
//       const { paymentMethod } = req.body;
//       const result = await this.marketplaceService.purchaseComic(
//         comicId,
//         userId,
//         paymentMethod
//       );
//       res.json({
//         success: true,
//         data: result
//       });
//     } catch (error: any) {
//       res.status(400).json({
//         success: false,
//         error: {
//           code: 'PURCHASE_FAILED',
//           message: error.message
//         }
//       });
//     }
//   }
//   async listForResale(req: Request, res: Response): Promise<void> {
//     try {
//       const userId = (req as any).user.id;
//       const { libraryEntryId } = req.params;
//       const { price } = req.body;
//       await this.marketplaceService.listForResale(
//         libraryEntryId,
//         userId,
//         price
//       );
//       res.json({
//         success: true,
//         data: { message: 'Comic listed for resale' }
//       });
//     } catch (error: any) {
//       res.status(400).json({
//         success: false,
//         error: {
//           code: 'LISTING_FAILED',
//           message: error.message
//         }
//       });
//     }
//   }
//   async buyResaleComic(req: Request, res: Response): Promise<void> {
//     try {
//       const userId = (req as any).user.id;
//       const { libraryEntryId } = req.params;
//       const result = await this.marketplaceService.buyResaleComic(
//         libraryEntryId,
//         userId
//       );
//       res.json({
//         success: true,
//         data: result
//       });
//     } catch (error: any) {
//       res.status(400).json({
//         success: false,
//         error: {
//           code: 'RESALE_PURCHASE_FAILED',
//           message: error.message
//         }
//       });
//     }
//   }
//   async getListings(req: Request, res: Response): Promise<void> {
//     try {
//       const listings = await this.marketplaceService.getListings(req.query as any);
//       res.json({
//         success: true,
//         data: listings
//       });
//     } catch (error: any) {
//       res.status(400).json({
//         success: false,
//         error: {
//           code: 'FETCH_LISTINGS_FAILED',
//           message: error.message
//         }
//       });
//     }
//   }
// }
