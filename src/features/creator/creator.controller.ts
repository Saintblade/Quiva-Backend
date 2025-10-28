import { Request, Response } from 'express';
import * as creatorService from './creator.service';

export const creatorApproval = async (req: Request, res: Response) => {
  // const result = await creatorService.creatorService();
  const result = await creatorService.approveCreator(req, res);
  res.status(200).json(result);
};

export const checkApproveCreator = async (req: Request<{ address: string }>, res: Response) => {
  const result = await creatorService.checkIfCreatorApproved(req, res);
  res.status(200).json(result);
};

export const creatorFreeApproval = async (req: Request, res: Response) => {
  // const result = await creatorService.creatorService();
  const result = await creatorService.approveFreeComicCreator(req, res);
  res.status(200).json(result);
};

export const checkFreeApproveCreator = async (req: Request<{ address: string }>, res: Response) => {
  const result = await creatorService.checkIfFreeCreatorApproved(req, res);
  res.status(200).json(result);
};