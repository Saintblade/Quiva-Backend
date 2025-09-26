import { Request, Response } from 'express';
import * as marketplaceService from './marketplace.service';

export const first = async (req: Request, res: Response) => {
  const result = await marketplaceService.marketplaceService();
  res.status(200).json(result);
};
