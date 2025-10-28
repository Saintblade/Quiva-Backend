import mongoose from "mongoose";
// import ComicModel from "../features/comic/comic.model";
// import { ComicChapterModel } from "../features/comic_chapter/comic_chapter.model";
// import { ComicPageModel } from "../features/comic_page/comic_page.model";
// import {TransactionModel} from "../features/transaction/transaction.model";
// import { NFTModel } from "../features/nft/nft.model";
const connectDB = async (): Promise<any> => {
  try {
    const mongoUri = process.env.MONGODB_URI;
    console.log("Attempting to connect to MongoDB...", `${mongoUri}`);

    if (!mongoUri) {
      throw new Error("MONGODB_URI is not defined in environment variables");
    }

    const options = {
      serverSelectionTimeoutMS: 5000, // Timeout after 5s
      socketTimeoutMS: 45000, // Close sockets after 45s
    };

    const db = await mongoose.connect(mongoUri);
        // await ComicModel.deleteMany({});
        // await ComicChapterModel.deleteMany({});
        // await ComicPageModel.deleteMany({});
        // await TransactionModel.deleteMany({});
        // await NFTModel.deleteMany({});


    console.log("✅ MongoDB Connected Successfully");
    console.log("📍 Connected to:", mongoose.connection.host);
    return db;
  } catch (error) {
    console.error("❌ MongoDB connection error:", error);
    process.exit(1);
  }
};

// Handle connection events
mongoose.connection.on("disconnected", () => {
  console.log("⚠️ MongoDB disconnected");
});

mongoose.connection.on("error", (err) => {
  console.error("❌ MongoDB error:", err);
});

export default connectDB;
