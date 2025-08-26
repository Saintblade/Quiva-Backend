// import mongoose, { Schema, Document } from 'mongoose';
// import { AuthMethod } from '../types';

// export interface ISession extends Document {
//   userId: mongoose.Types.ObjectId;
//   authMethod: AuthMethod;
//   identifier: string; // email or wallet address
//   sessionToken: string;
//   refreshToken: string;
//   deviceInfo: {
//     ipAddress: string;
//     userAgent: string;
//     platform?: string;
//     browser?: string;
//     os?: string;
//   };
//   location?: {
//     country?: string;
//     city?: string;
//     timezone?: string;
//   };
//   isActive: boolean;
//   lastActivityAt: Date;
//   expiresAt: Date;
//   revokedAt?: Date;
//   revokedReason?: string;
//   createdAt: Date;
//   updatedAt: Date;
// }

// const SessionSchema = new Schema({
//   userId: {
//     type: Schema.Types.ObjectId,
//     ref: 'User',
//     required: true,
//     index: true
//   },
//   authMethod: {
//     type: String,
//     enum: ['email', 'wallet'],
//     required: true
//   },
//   identifier: {
//     type: String,
//     required: true,
//     lowercase: true
//   },
//   sessionToken: {
//     type: String,
//     required: true,
//     unique: true,
//     index: true
//   },
//   refreshToken: {
//     type: String,
//     required: true,
//     unique: true,
//     index: true
//   },
//   deviceInfo: {
//     ipAddress: { type: String, required: true },
//     userAgent: { type: String, required: true },
//     platform: String,
//     browser: String,
//     os: String
//   },
//   location: {
//     country: String,
//     city: String,
//     timezone: String
//   },
//   isActive: {
//     type: Boolean,
//     default: true,
//     index: true
//   },
//   lastActivityAt: {
//     type: Date,
//     default: Date.now
//   },
//   expiresAt: {
//     type: Date,
//     required: true,
//     index: true
//   },
//   revokedAt: Date,
//   revokedReason: String,
//   createdAt: {
//     type: Date,
//     default: Date.now
//   },
//   updatedAt: {
//     type: Date,
//     default: Date.now
//   }
// });

// // Indexes for performance
// SessionSchema.index({ userId: 1, isActive: 1 });
// SessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 }); // TTL index
// SessionSchema.index({ lastActivityAt: -1 });
// SessionSchema.index({ createdAt: -1 });

// // Middleware
// SessionSchema.pre('save', function(next) {
//   this.updatedAt = new Date();
//   next();
// });

// // Methods
// SessionSchema.methods.revoke = async function(reason?: string) {
//   this.isActive = false;
//   this.revokedAt = new Date();
//   this.revokedReason = reason || 'User action';
//   return this.save();
// };

// SessionSchema.methods.extend = async function(minutes: number = 15) {
//   this.expiresAt = new Date(Date.now() + minutes * 60 * 1000);
//   this.lastActivityAt = new Date();
//   return this.save();
// };

// // Statics
// SessionSchema.statics.findActiveSession = async function(token: string) {
//   return this.findOne({
//     sessionToken: token,
//     isActive: true,
//     expiresAt: { $gt: new Date() }
//   });
// };

// SessionSchema.statics.revokeAllUserSessions = async function(userId: string, except?: string) {
//   const query: any = { userId, isActive: true };
//   if (except) {
//     query.sessionToken = { $ne: except };
//   }
  
//   return this.updateMany(query, {
//     isActive: false,
//     revokedAt: new Date(),
//     revokedReason: 'All sessions revoked'
//   });
// };

// SessionSchema.statics.cleanupExpiredSessions = async function() {
//   const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  
//   return this.deleteMany({
//     $or: [
//       { expiresAt: { $lt: new Date() } },
//       { isActive: false, revokedAt: { $lt: thirtyDaysAgo } }
//     ]
//   });
// };

// export const Session = mongoose.model<ISession>('Session', SessionSchema);