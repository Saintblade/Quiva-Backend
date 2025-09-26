"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const swagger_jsdoc_1 = __importDefault(require("swagger-jsdoc"));
const options = {
    definition: {
        openapi: "3.0.0",
        info: {
            title: "Quiva API documentation",
            version: "1.0.0",
            description: "API documentation for Quiva marketplace backend",
        },
        servers: [
            {
                url: process.env.SWAGGER_BASE_URL || "http://localhost:5000",
            }
        ],
    },
    apis: ["src/routes/*.ts"],
};
const swaggerSpec = (0, swagger_jsdoc_1.default)(options);
exports.default = swaggerSpec;
