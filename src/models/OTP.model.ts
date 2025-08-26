
import mongoose, { Schema, Document } from 'mongoose';
import { IOTP } from '../types';

export interface IOTPDocument extends IOTP, Document {
  _id: mongoose.Types.ObjectId; 
}

const otpSchema = new Schema<IOTPDocument>({
  email: {
    type: String,
    required: true,
    lowercase: true
  },
  code: {
    type: String,
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now,
    expires: 600 // Auto-delete after 10 minutes
  }
});

export default mongoose.model<IOTPDocument>('OTP', otpSchema);