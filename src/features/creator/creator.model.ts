import mongoose from 'mongoose';

const creatorSchema = new mongoose.Schema({
  name: String,
});

export const CreatorModel = mongoose.model('Creator', creatorSchema);
