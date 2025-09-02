"use strict";
// import cron from 'node-cron';
// import { OTP } from '../models/OTP.model';
// import { Session } from '../models/Session.model';
// import { cleanupRateLimitEntries } from '../middleware/rateLimiter.middleware';
// export function startScheduledJobs(): void {
//   console.log('📅 Starting scheduled jobs...');
//   // Clean up expired OTPs every hour
//   cron.schedule('0 * * * *', async () => {
//     try {
//       const result = await OTP.cleanupExpiredOTPs();
//       console.log(`Cleaned up expired OTPs: ${result.deletedCount}`);
//     } catch (error) {
//       console.error('OTP cleanup error:', error);
//     }
//   });
//   // Clean up expired sessions every day at 2 AM
//   cron.schedule('0 2 * * *', async () => {
//     try {
//       const result = await Session.cleanupExpiredSessions();
//       console.log(`Cleaned up expired sessions: ${result.deletedCount}`);
//     } catch (error) {
//       console.error('Session cleanup error:', error);
//     }
//   });
//   // Clean up rate limit entries every hour
//   cron.schedule('0 * * * *', async () => {
//     try {
//       await cleanupRateLimitEntries();
//       console.log('Cleaned up rate limit entries');
//     } catch (error) {
//       console.error('Rate limit cleanup error:', error);
//     }
//   });
//   // Database optimization every Sunday at 3 AM
//   cron.schedule('0 3 * * 0', async () => {
//     try {
//       // Run database optimization tasks
//       console.log('Running database optimization...');
//     } catch (error) {
//       console.error('Database optimization error:', error);
//     }
//   });
// }
