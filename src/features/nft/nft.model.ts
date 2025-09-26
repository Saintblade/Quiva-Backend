import mongoose from 'mongoose';

const nftSchema = new mongoose.Schema({
  name: String,
});

export const NftModel = mongoose.model('Nft', nftSchema);
