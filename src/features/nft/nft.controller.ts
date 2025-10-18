import { Request, Response } from "express";
import { nftService } from "./nft.service";

export class NftController {
  async create(req: Request, res: Response) {
    const nft = await nftService.create(req.body);
    res.status(201).json(nft);
  }

  async getAllNft(req: Request, res: Response) {
    const nft = await nftService.getAllNft();
    res.json({ nft });
  }
  async findByComic(req: Request, res: Response) {
    const nft = await nftService.findNftByComic(req.params.comicId);
    res.json({ nft });
  }

  async findById(req: Request, res: Response) {
    const nft = await nftService.findNftById(req.params.id);
    res.json({ nft });
  }

  async updateByComic(req: Request, res: Response) {
    const nft = await nftService.updateByComic(req.params.comicId, req.body);
    res.json({ nft });
  }

  async updateById(req: Request, res: Response) {
    const nft = await nftService.updateByNftById(req.params.id, req.body);
    res.json({ nft });
  }
}
