import mongoose from "mongoose";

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

    const db = await mongoose.connect(mongoUri, options);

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
