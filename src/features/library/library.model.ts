import mongoose from 'mongoose';

const librarySchema = new mongoose.Schema({
  name: String,
});

export const LibraryModel = mongoose.model('Library', librarySchema);
