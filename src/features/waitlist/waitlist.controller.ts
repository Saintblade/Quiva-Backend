import { Request, Response } from 'express';
import * as waitlistService from './waitlist.service';

export const first = async (req: Request, res: Response) => {
  const result = await waitlistService.waitlistService();
  res.status(200).json(result);
};
