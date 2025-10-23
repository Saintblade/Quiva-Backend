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
const morgan_1 = __importDefault(require("morgan"));
const features_1 = __importDefault(require("./features"));
const app_config_1 = require("./config/app.config");
const errorMiddleware_1 = require("./middleware/errorMiddleware");
const allowedOrigins_1 = require("./config/allowedOrigins");
const app = (0, express_1.default)();
(0, app_config_1.checkConfigs)();
// const corsConfig = {
//   origin: allowedOrigins,
//   credentials: true,
//   methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
// };
const corsConfig = {
    origin: (origin, callback) => {
        console.log("Incoming Origin:", origin || "No Origin Header");
        if (!origin) {
            return callback(null, true);
        }
        if (allowedOrigins_1.allowedOrigins.includes(origin)) {
            callback(null, true);
        }
        else {
            console.warn(`CORS blocked for origin: ${origin}`);
            callback(new Error("Not allowed by CORS"));
        }
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
};
app.use((0, cors_1.default)(corsConfig));
app.use((req, _res, next) => {
    console.log(`[${req.method}] ${req.originalUrl}`);
    console.log(`Origin: ${req.headers.origin || "N/A"}`);
    console.log(`Host: ${req.headers.host}`);
    next();
});
app.use((0, morgan_1.default)("tiny"));
app.disable("x-powered-by");
app.set("trust proxy", true);
app.use(express_1.default.json());
app.use("/docs", swagger_ui_express_1.default.serve, swagger_ui_express_1.default.setup(swagger_1.default));
app.get("/", (req, res) => res.redirect("/docs"));
(0, features_1.default)(app);
app.get("/heath", (_req, res) => {
    res.json({ status: "OK", message: "Server is running" });
});
app.use(errorMiddleware_1.errorMiddleware);
const PORT = process.env.PORT || 5000;
(0, db_1.default)()
    .then(() => {
    app.listen(PORT, () => {
        console.log(`Server running at http://localhost:${PORT}`);
    });
    console.log("Database connected successfully");
})
    .catch((error) => {
    console.error("Invalid database connection: ", error);
});
exports.default = app;
