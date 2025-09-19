import dotenv from 'dotenv';
dotenv.config();

import express, { Application, Request, Response, NextFunction } from 'express';
import swaggerUi from "swagger-ui-express";
import swaggerSpec from "./swagger";
import cors from 'cors';
import connectDB from './config/db';
import authRoutes from './routes/authRoutes';
import userRoutes from './routes/userRoutes'
import creatorRoutes from './routes/creatorRoutes';
import comicRoutes from './routes/comicRoutes';
import waitlistRoutes from './routes/waitlistRoutes';
const app: Application = express();

// Connect to database
connectDB();

// Middleware
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:3000',
  credentials: true
}));
app.use(express.json());

// Swagger docs
app.use("/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/user', userRoutes);
app.use('/api/creator', creatorRoutes);
app.use('/api/comic', comicRoutes);
app.use('/api/waitlist', waitlistRoutes);

// Health check
app.get('/', (_req: Request, res: Response) => {
  res.json({ status: 'OK', message: 'Server is running' });
});

// Error handler
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: 'Something went wrong!'
  });
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════╗
║   🎨 QUIVA AUTH SERVER (MVP)           ║
║   Port: ${PORT}                           ║
║   http://localhost:${PORT}
                                         ║
║   Endpoints:                           ║
║   - Auth: /api/auth                    ║
║   - User: /api/user                    ║
║   - Creator: /api/creator              ║
║   - Comic: /api/comic  
    - Waitlist /api/waitlist             ║
╚════════════════════════════════════════╝
  `);
});

export default app;