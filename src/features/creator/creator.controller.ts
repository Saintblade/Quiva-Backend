import { Request, Response } from 'express';
import * as creatorService from './creator.service';

export const first = async (req: Request, res: Response) => {
  const result = await creatorService.creatorService();
  res.status(200).json(result);
};
