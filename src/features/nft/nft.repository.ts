import Repository from "../../contract/repository";
import { NFTModel } from "./nft.model";
import { INFTDocument } from "./nft.type";

class NftRepository extends Repository<INFTDocument> {
  constructor() {
    super(NFTModel);
  }
}

export const nftRepository = new NftRepository();
