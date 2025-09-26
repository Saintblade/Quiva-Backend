"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const express_1 = __importDefault(require("express"));
const swagger_ui_express_1 = __importDefault(require("swagger-ui-express"));
const swagger_1 = __importDefault(require("./swagger"));
const cors_1 = __importDefault(require("cors"));
const db_1 = __importDefault(require("./config/db"));
const authRoutes_1 = __importDefault(require("./routes/authRoutes"));
const userRoutes_1 = __importDefault(require("./routes/userRoutes"));
const creatorRoutes_1 = __importDefault(require("./routes/creatorRoutes"));
const comicRoutes_1 = __importDefault(require("./routes/comicRoutes"));
const waitlistRoutes_1 = __importDefault(require("./routes/waitlistRoutes"));
const app = (0, express_1.default)();
// Connect to database
(0, db_1.default)();
// Middleware
app.use((0, cors_1.default)({
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    credentials: true
}));
app.use(express_1.default.json());
// Swagger docs
app.use("/docs", swagger_ui_express_1.default.serve, swagger_ui_express_1.default.setup(swagger_1.default));
// Routes
app.use('/api/auth', authRoutes_1.default);
app.use('/api/user', userRoutes_1.default);
app.use('/api/creator', creatorRoutes_1.default);
app.use('/api/comic', comicRoutes_1.default);
app.use('/api/waitlist', waitlistRoutes_1.default);
// Health check
app.get('/', (_req, res) => {
    res.json({ status: 'OK', message: 'Server is running' });
});
// Error handler
app.use((err, _req, res, _next) => {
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
exports.default = app;
