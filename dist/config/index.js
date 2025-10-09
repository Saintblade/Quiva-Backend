"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.config = void 0;
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
exports.config = {
    // Server
    server: {
        port: parseInt(process.env.PORT || '3000'),
        env: process.env.NODE_ENV || 'development',
        apiPrefix: '/api'
    },
    // Database
    database: {
        mongoUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/quiva',
        redisUrl: process.env.REDIS_URL || 'redis://localhost:6379'
    },
    // Authentication
    auth: {
        jwtSecret: process.env.JWT_SECRET || 'development-secret',
        refreshSecret: process.env.REFRESH_TOKEN_SECRET || 'refresh-secret',
        jwtExpiry: '1500d',
        refreshExpiry: '1500d',
        otpExpiry: 10, // minutes
        otpResendCooldown: 60 // seconds
    },
    // Email
    email: {
        provider: process.env.EMAIL_PROVIDER || 'smtp',
        from: process.env.EMAIL_FROM || 'noreply@quiva.io',
        sendgrid: {
            apiKey: process.env.SENDGRID_API_KEY
        },
        smtp: {
            host: process.env.SMTP_HOST || 'smtp.gmail.com',
            port: parseInt(process.env.SMTP_PORT || '587'),
            secure: process.env.SMTP_SECURE === 'true',
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS
        }
    },
    // Web3
    web3: {
        rpcUrl: process.env.RPC_URL,
        privateKey: process.env.PRIVATE_KEY,
        contractAddress: process.env.NFT_CONTRACT_ADDRESS,
        chainId: parseInt(process.env.CHAIN_ID || '1'),
        siweDomain: process.env.SIWE_DOMAIN || 'quiva.io'
    },
    // Storage
    storage: {
        provider: process.env.STORAGE_PROVIDER || 'cloudinary',
        cloudinary: {
            cloudName: process.env.CLOUDINARY_CLOUD_NAME,
            apiKey: process.env.CLOUDINARY_API_KEY,
            apiSecret: process.env.CLOUDINARY_API_SECRET
        },
        s3: {
            accessKeyId: process.env.AWS_ACCESS_KEY_ID,
            secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
            region: process.env.AWS_REGION || 'us-east-1',
            bucketName: process.env.S3_BUCKET_NAME || 'quiva-comics'
        }
    },
    // IPFS
    ipfs: {
        pinataApiKey: process.env.PINATA_API_KEY,
        pinataSecretKey: process.env.PINATA_SECRET_KEY,
        gateway: process.env.IPFS_GATEWAY || 'https://gateway.pinata.cloud'
    },
    // Payment
    payment: {
        stripeSecretKey: process.env.STRIPE_SECRET_KEY,
        stripeWebhookSecret: process.env.STRIPE_WEBHOOK_SECRET
    },
    // Security
    security: {
        bcryptRounds: 10,
        rateLimitWindow: 15 * 60 * 1000, // 15 minutes
        rateLimitMax: 100
    },
    // Features
    features: {
        enableNFT: process.env.ENABLE_NFT === 'true',
        enableStripe: process.env.ENABLE_STRIPE === 'true',
        enableAnalytics: process.env.ENABLE_ANALYTICS === 'true'
    }
};
// Validate required environment variables
const requiredEnvVars = [
    'MONGODB_URI',
    'JWT_SECRET',
    'REFRESH_TOKEN_SECRET'
];
for (const envVar of requiredEnvVars) {
    if (!process.env[envVar]) {
        console.error(`❌ Missing required environment variable: ${envVar}`);
        process.exit(1);
    }
}
