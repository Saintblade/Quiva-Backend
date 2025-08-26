// import { ethers } from 'ethers';
// import { SiweMessage } from '@spruceid/siwe';
// import Redis from 'ioredis';
// import crypto from 'crypto';
// import { User } from '../../models/User.model';
// import { Session } from '../../models/Session.model';
// import { JWTService } from './jwt.service';
// import { WalletProvider } from '../../types';

// export class WalletService {
//   private redis: Redis;
//   private jwtService: JWTService;
//   private readonly NONCE_EXPIRY_SECONDS = 300; // 5 minutes

//   constructor() {
//     this.redis = new Redis(process.env.REDIS_URL!);
//     this.jwtService = new JWTService();
//   }

//   /**
//    * Generate authentication challenge for wallet
//    */
//   async generateChallenge(params: {
//     walletAddress: string;
//     provider: WalletProvider;
//     chainId?: number;
//   }): Promise<{
//     message: string;
//     nonce: string;
//     expiresAt: number;
//   }> {
//     const { walletAddress, provider, chainId = 1 } = params;

//     // Validate address format
//     if (!ethers.isAddress(walletAddress)) {
//       throw new Error('Invalid wallet address format');
//     }

//     // Generate nonce
//     const nonce = this.generateNonce();
//     const normalizedAddress = walletAddress.toLowerCase();

//     // Store nonce in Redis
//     const nonceKey = `wallet:nonce:${normalizedAddress}:${nonce}`;
//     await this.redis.setex(nonceKey, this.NONCE_EXPIRY_SECONDS, JSON.stringify({
//       provider,
//       chainId,
//       timestamp: Date.now()
//     }));

//     // Create SIWE message
//     const domain = process.env.SIWE_DOMAIN || 'quiva.io';
//     const uri = process.env.SIWE_URI || `https://${domain}`;
//     const issuedAt = new Date().toISOString();
//     const expirationTime = new Date(Date.now() + this.NONCE_EXPIRY_SECONDS * 1000).toISOString();

//     const siweMessage = new SiweMessage({
//       domain,
//       address: walletAddress,
//       statement: `Sign in to Quiva with your ${this.getProviderName(provider)} wallet`,
//       uri,
//       version: '1',
//       chainId,
//       nonce,
//       issuedAt,
//       expirationTime,
//       resources: [`${uri}/terms`, `${uri}/privacy`]
//     });

//     const message = siweMessage.prepareMessage();

//     return {
//       message,
//       nonce,
//       expiresAt: Date.now() + this.NONCE_EXPIRY_SECONDS * 1000
//     };
//   }

//   /**
//    * Verify wallet signature
//    */
//   async verifySignature(
//     params: {
//       walletAddress: string;
//       signature: string;
//       message: string;
//       nonce: string;
//       provider: WalletProvider;
//     },
//     ipAddress: string,
//     userAgent: string
//   ): Promise<{
//     accessToken: string;
//     refreshToken: string;
//     user: any;
//     expiresIn: number;
//     isNewUser: boolean;
//     requiresOnboarding: boolean;
//   }> {
//     const { walletAddress, signature, message, nonce, provider } = params;
//     const normalizedAddress = walletAddress.toLowerCase();

//     // Verify nonce exists and is valid
//     const nonceKey = `wallet:nonce:${normalizedAddress}:${nonce}`;
//     const nonceData = await this.redis.get(nonceKey);

//     if (!nonceData) {
//       throw new Error('Invalid or expired nonce');
//     }

//     // Delete nonce (single use)
//     await this.redis.del(nonceKey);

//     // Verify signature using SIWE
//     let verificationResult;
//     try {
//       const siweMessage = new SiweMessage(message);
//       verificationResult = await siweMessage.verify({ signature });

//       if (!verificationResult.success) {
//         throw new Error('Signature verification failed');
//       }

//       if (verificationResult.data.address.toLowerCase() !== normalizedAddress) {
//         throw new Error('Address mismatch');
//       }
//     } catch (error: any) {
//       // Fallback to ethers verification for non-SIWE messages
//       const recoveredAddress = ethers.verifyMessage(message, signature);
//       if (recoveredAddress.toLowerCase() !== normalizedAddress) {
//         throw new Error('Invalid signature');
//       }
//     }

//     // Find or create user
//     let user = await User.findOne({ walletAddress: normalizedAddress });
//     let isNewUser = false;
//     let requiresOnboarding = false;

//     if (!user) {
//       // Create new user
//       isNewUser = true;
//       requiresOnboarding = true;

//       user = new User({
//         walletAddress: normalizedAddress,
//         role: 'reader',
//         username: `user_${normalizedAddress.slice(2, 8)}`, // Temporary username
//         authMethods: [{
//           type: 'wallet',
//           identifier: normalizedAddress,
//           verifiedAt: new Date()
//         }],
//         createdAt: new Date()
//       });

//       await user.save();
//     } else {
//       // Update existing user
//       const authMethod = user.authMethods.find(
//         m => m.type === 'wallet' && m.identifier === normalizedAddress
//       );

//       if (!authMethod) {
//         user.authMethods.push({
//           type: 'wallet',
//           identifier: normalizedAddress,
//           verifiedAt: new Date()
//         });
//       } else {
//         authMethod.lastUsedAt = new Date();
//       }

//       user.lastActiveAt = new Date();
//       await user.save();

//       // Check if onboarding is needed
//       requiresOnboarding = !user.username || user.username.startsWith('user_');
//     }

//     // Generate tokens
//     const sessionId = crypto.randomBytes(32).toString('hex');
//     const tokens = this.jwtService.generateTokenPair({
//       userId: user._id.toString(),
//       authMethod: 'wallet',
//       identifier: normalizedAddress,
//       sessionId
//     });

//     // Create session
//     const session = new Session({
//       userId: user._id,
//       authMethod: 'wallet',
//       identifier: normalizedAddress,
//       sessionToken: tokens.accessToken,
//       refreshToken: tokens.refreshToken,
//       deviceInfo: {
//         ipAddress,
//         userAgent,
//         platform: this.detectPlatform(userAgent)
//       },
//       isActive: true,
//       expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days
//     });

//     await session.save();

//     // Update wallet connection info
//     const walletIndex = user.wallets?.findIndex(w => w.address === normalizedAddress);
//     if (walletIndex >= 0) {
//       user.wallets[walletIndex].lastUsedAt = new Date();
//       user.wallets[walletIndex].provider = provider;
//     } else {
//       if (!user.wallets) user.wallets = [];
//       user.wallets.push({
//         address: normalizedAddress,
//         provider,
//         chainId: 1,
//         isPrimary: user.wallets.length === 0,
//         connectedAt: new Date(),
//         lastUsedAt: new Date()
//       });
//     }
//     await user.save();

//     return {
//       accessToken: tokens.accessToken,
//       refreshToken: tokens.refreshToken,
//       user: this.formatUserResponse(user),
//       expiresIn: 15 * 60, // 15 minutes
//       isNewUser,
//       requiresOnboarding
//     };
//   }

//   /**
//    * Verify wallet ownership for existing user
//    */
//   async verifyOwnership(userId: string, walletAddress: string): Promise<boolean> {
//     const user = await User.findById(userId);
//     if (!user) return false;

//     return user.walletAddress === walletAddress.toLowerCase() ||
//            user.wallets?.some(w => w.address === walletAddress.toLowerCase()) || false;
//   }

//   /**
//    * Add additional wallet to user account
//    */
//   async addWallet(
//     userId: string,
//     walletAddress: string,
//     provider: WalletProvider,
//     signature: string,
//     message: string
//   ): Promise<void> {
//     // Verify signature
//     const recoveredAddress = ethers.verifyMessage(message, signature);
//     if (recoveredAddress.toLowerCase() !== walletAddress.toLowerCase()) {
//       throw new Error('Invalid signature');
//     }

//     const user = await User.findById(userId);
//     if (!user) throw new Error('User not found');

//     // Check if wallet already exists
//     const existingWallet = user.wallets?.find(
//       w => w.address === walletAddress.toLowerCase()
//     );

//     if (existingWallet) {
//       throw new Error('Wallet already connected to this account');
//     }

//     // Check if wallet is used by another account
//     const otherUser = await User.findOne({ 
//       walletAddress: walletAddress.toLowerCase() 
//     });

//     if (otherUser) {
//       throw new Error('Wallet is already associated with another account');
//     }

//     // Add wallet
//     if (!user.wallets) user.wallets = [];
//     user.wallets.push({
//       address: walletAddress.toLowerCase(),
//       provider,
//       chainId: 1,
//       isPrimary: false,
//       connectedAt: new Date(),
//       lastUsedAt: new Date()
//     });

//     // Add auth method
//     user.authMethods.push({
//       type: 'wallet',
//       identifier: walletAddress.toLowerCase(),
//       verifiedAt: new Date()
//     });

//     await user.save();
//   }

//   /**
//    * Remove wallet from user account
//    */
//   async removeWallet(userId: string, walletAddress: string): Promise<void> {
//     const user = await User.findById(userId);
//     if (!user) throw new Error('User not found');

//     // Can't remove primary wallet if it's the only auth method
//     const walletAuthMethods = user.authMethods.filter(m => m.type === 'wallet');
//     const emailAuthMethods = user.authMethods.filter(m => m.type === 'email');

//     if (walletAuthMethods.length === 1 && emailAuthMethods.length === 0) {
//       throw new Error('Cannot remove the only authentication method');
//     }

//     // Remove wallet
//     user.wallets = user.wallets?.filter(
//       w => w.address !== walletAddress.toLowerCase()
//     ) || [];

//     // Remove auth method
//     user.authMethods = user.authMethods.filter(
//       m => !(m.type === 'wallet' && m.identifier === walletAddress.toLowerCase())
//     );

//     // If removed primary wallet, set another as primary
//     if (user.wallets.length > 0 && !user.wallets.some(w => w.isPrimary)) {
//       user.wallets[0].isPrimary = true;
//     }

//     await user.save();
//   }

//   /**
//    * Switch primary wallet
//    */
//   async setPrimaryWallet(userId: string, walletAddress: string): Promise<void> {
//     const user = await User.findById(userId);
//     if (!user) throw new Error('User not found');

//     const wallet = user.wallets?.find(
//       w => w.address === walletAddress.toLowerCase()
//     );

//     if (!wallet) {
//       throw new Error('Wallet not found');
//     }

//     // Update primary status
//     user.wallets?.forEach(w => {
//       w.isPrimary = w.address === walletAddress.toLowerCase();
//     });

//     user.walletAddress = walletAddress.toLowerCase();
//     await user.save();
//   }

//   /**
//    * Helper methods
//    */
//   private generateNonce(): string {
//     return crypto.randomBytes(16).toString('hex');
//   }

//   private getProviderName(provider: WalletProvider): string {
//     const providerNames: Record<WalletProvider, string> = {
//       metamask: 'MetaMask',
//       walletconnect: 'WalletConnect',
//       coinbase: 'Coinbase Wallet',
//       trust: 'Trust Wallet',
//       rainbow: 'Rainbow',
//       other: 'Web3'
//     };
//     return providerNames[provider] || 'Web3';
//   }

//   private detectPlatform(userAgent: string): string {
//     if (/mobile/i.test(userAgent)) return 'mobile';
//     if (/tablet/i.test(userAgent)) return 'tablet';
//     return 'desktop';
//   }

//   private formatUserResponse(user: any): any {
//     return {
//       id: user._id.toString(),
//       walletAddress: user.walletAddress,
//       wallets: user.wallets,
//       role: user.role,
//       username: user.username,
//       displayName: user.displayName,
//       avatar: user.avatar,
//       bio: user.bio,
//       creatorProfile: user.role === 'creator' ? user.creatorProfile : undefined,
//       readerStats: user.role === 'reader' ? user.readerStats : undefined,
//       createdAt: user.createdAt
//     };
//   }
// }