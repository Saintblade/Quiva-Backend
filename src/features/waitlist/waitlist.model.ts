import mongoose from 'mongoose';

const waitlistSchema = new mongoose.Schema({
  name: String,
});

export const WaitlistModel = mongoose.model('Waitlist', waitlistSchema);
