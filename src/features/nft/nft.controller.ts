import { Request, Response } from 'express';
import * as nftService from './nft.service';

export const first = async (req: Request, res: Response) => {
  const result = await nftService.nftService();
  res.status(200).json(result);
};
