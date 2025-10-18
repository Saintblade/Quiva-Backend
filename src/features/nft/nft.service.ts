import { nftRepository } from "./nft.repository";
import { TNftCreate, TNftUpdate } from "./nft.type";

class NftService {
  async create(data: TNftCreate) {
    return nftRepository.create(data);
  }
  async getAllNft() {
    return await nftRepository.getAll();
  }
  async findNftByComic(comicId: string) {
    return nftRepository.findByEntity({ comicId });
  }
  async findNftById(id: string) {
    return nftRepository.findByEntity({ _id: id });
  }
  async updateByComic(comicId: string, data: TNftUpdate) {
    return nftRepository.updateOne({ comicId }, data);
  }
  async updateByNftById(nftId: string, data: TNftUpdate) {
    return nftRepository.updateById(nftId, data);
  }
}

export const nftService = new NftService();
