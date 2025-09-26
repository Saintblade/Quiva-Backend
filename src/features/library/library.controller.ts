import { Request, Response } from 'express';
import * as libraryService from './library.service';

export const first = async (req: Request, res: Response) => {
  const result = await libraryService.libraryService();
  res.status(200).json(result);
};
