import mongoose from 'mongoose';

const marketplaceSchema = new mongoose.Schema({
  name: String,
});

export const MarketplaceModel = mongoose.model('Marketplace', marketplaceSchema);
