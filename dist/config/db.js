"use strict";
// import mongoose from "mongoose";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
// import { hashPwd } from "../utils/bcrypt";
// import { Roles } from "../types/IUser";
// export const connectDb = async (): Promise<any> => {
//   try {
//     mongoose.set("strictQuery", true);
//     const db = await mongoose.connect(process.env.MONGO_URI as string);
//     console.log("Connected to MongoDB");
// // // delee
// //     if (process.env.NODE_ENV === "test" || process.env.NODE_ENV === "development") {
// //       console.log(`Purging database as NODE_ENV is ${process.env.NODE_ENV}`);
// //       await Promise.all([
// //         User.deleteMany({}),
// //         Category.deleteMany({}),
// //         Product.deleteMany({}),
// //         Order.deleteMany({}),
// //         Cart.deleteMany({})
// //       ]);
// //       console.log("All collections cleared.");
// //     }
// // // drop db
// //     try {
// //       await mongoose?.connection?.db?.dropCollection("users");
// //       console.log("Dropped users collection.");
// //     } catch (err: any) {
// //       if (err.code === 26) {
// //         console.log("Users collection not found or already dropped.");
// //       } else {
// //         console.error("Error dropping users collection:", err.message);
// //       }
// //     }
// //     try {
// //       await mongoose?.connection?.db?.collection("users").dropIndex("email_1");
// //       console.log("Dropped index email_1.");
// //     } catch (err: any) {
// //       if (err.code === 27) {
// //         console.log("Index email_1 not found or already dropped.");
// //       } else {
// //         console.error("Error dropping index email_1:", err.message);
// //       }
// //     }
// //     try {
// //       const dropMnemonic = await User.collection.dropIndex("mnemonic_1");
// //       if (dropMnemonic) {
// //         console.log("Dropped index mnemonic_1.");
// //       }
// //     } catch (err: any) {
// //       if (err.code === 27) {
// //         console.log("Index mnemonic_1 not found or already dropped.");
// //       } else {
// //         console.error("Error dropping index mnemonic_1:", err.message);
// //       }
// //     }
// // Seed Categories (If Empty)
//     const existingCategories = await Category.find();
//     if (existingCategories.length === 0) {
//       await Category.insertMany(categoriesSeed);
//       console.log("Categories seeded successfully.");
//     }
// //  Seed Super Admin (If Not Exists)
//     const email = "superadmin@chaincart.com";
//     const existingUser = await User.findOne({ email });
//     if (!existingUser) {
//       const hashedPassword = await hashPwd("Chaincart123");
//       const superAdmin = new User({
//         username: "superadmin123",
//         email,
//         password: hashedPassword,
//         isVerified: true,
//         isEmailVerified: true,
//         isAuthenticated: true,
//         walletAddress:"xion15rdntqgppzvgvcngs3e592wt6fhwfmctqxppv2qrhv7s47zxy9ksfe5g9r",
//         role: [Roles.ADMIN, Roles.SUPERADMIN, Roles.BUYER, Roles.SELLER],
//         profile: {
//           name: "Super Admin",
//           bio: "System administrator with all permissions",
//         },
//       });
//       await superAdmin.save();
//       console.log("Super admin user created successfully.");
//     } else {
//       console.log("Super admin already exists.");
//     }
//     // const users = await User.collection.find().toArray();
//     // console.log("Current Users:", users);
//     // const indexes = await User.collection.getIndexes();
//     // console.log("User Indexes:", indexes);
//     return db;
//   } catch (error) {
//     console.error("Database connection error:", error);
//     process.exit(1);
//   }
// };
// import mongoose from 'mongoose';
// const connectDB = async (): Promise<void> => {
//   try {
//      mongoose.set("strictQuery", true);
//     await mongoose.connect(process.env.MONGODB_URI as string);
//     console.log('✅ MongoDB Connected');
//   } catch (error) {
//     console.error('❌ MongoDB connection error:', error);
//     process.exit(1);
//   }
// };
// export default connectDB;
// src/config/database.ts
const mongoose_1 = __importDefault(require("mongoose"));
const connectDB = () => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const mongoUri = process.env.MONGODB_URI;
        console.log('Attempting to connect to MongoDB...', `${mongoUri}`);
        if (!mongoUri) {
            throw new Error('MONGODB_URI is not defined in environment variables');
        }
        const options = {
            serverSelectionTimeoutMS: 5000, // Timeout after 5s
            socketTimeoutMS: 45000, // Close sockets after 45s
        };
        yield mongoose_1.default.connect(mongoUri, options);
        console.log('✅ MongoDB Connected Successfully');
        console.log('📍 Connected to:', mongoose_1.default.connection.host);
    }
    catch (error) {
        console.error('❌ MongoDB connection error:', error);
        process.exit(1);
    }
});
// Handle connection events
mongoose_1.default.connection.on('disconnected', () => {
    console.log('⚠️ MongoDB disconnected');
});
mongoose_1.default.connection.on('error', (err) => {
    console.error('❌ MongoDB error:', err);
});
exports.default = connectDB;
