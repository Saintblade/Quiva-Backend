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
            },
        ],
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: "http",
                    scheme: "bearer",
                    bearerFormat: "JWT",
                },
            },
            schemas: {
                // ===================== USER =====================
                UserRegister: {
                    type: "object",
                    required: ["username", "email", "password"],
                    properties: {
                        username: { type: "string" },
                        email: { type: "string", format: "email" },
                        password: { type: "string", format: "password" },
                        // role: { type: "string", enum: ["reader", "creator", "admin"] },
                    },
                },
                UserUpdate: {
                    type: "object",
                    properties: {
                        username: { type: "string", example: "follyb" },
                        email: {
                            type: "string",
                            format: "email",
                            example: "follyb2810@gmail.com",
                        },
                        role: { type: "string", enum: ["reader", "creator", "admin"] },
                    },
                },
                UserLogin: {
                    type: "object",
                    required: ["email", "password"],
                    properties: {
                        email: { type: "string", format: "email" },
                        password: { type: "string", format: "password" },
                    },
                },
                UserResponse: {
                    type: "object",
                    properties: {
                        id: { type: "string" },
                        username: { type: "string" },
                        email: { type: "string" },
                        role: { type: "string" },
                    },
                },
                // ===================== COMIC =====================
                NFTDetails: {
                    type: "object",
                    properties: {
                        mintStatus: {
                            type: "string",
                            enum: ["pending", "minted"],
                            example: "pending",
                        },
                        tokenId: { type: "string", example: "12345" },
                        contractAddress: { type: "string", example: "0xABCDEF123456" },
                        maxSupply: { type: "number", example: 100 },
                        currentSupply: { type: "number", example: 0 },
                        royaltyPercentage: { type: "number", example: 10 },
                    },
                },
                ComicPage: {
                    type: "object",
                    properties: {
                        _id: { type: "string" },
                        pageNumber: { type: "number" },
                        contentType: { type: "string", enum: ["image", "text"] },
                        imageUrl: { type: "string" },
                        textContent: { type: "string" },
                        designTemplate: { type: "string" },
                    },
                },
                ComicChapter: {
                    type: "object",
                    properties: {
                        _id: { type: "string" },
                        chapterNumber: { type: "number" },
                        title: { type: "string" },
                        pages: {
                            type: "array",
                            items: { $ref: "#/components/schemas/ComicPage" },
                        },
                    },
                },
                ComicCreator: {
                    type: "object",
                    properties: {
                        _id: { type: "string" },
                        username: { type: "string" },
                        avatar: { type: "string" },
                    },
                },
                Comic: {
                    type: "object",
                    properties: {
                        _id: { type: "string" },
                        creatorId: { $ref: "#/components/schemas/ComicCreator" },
                        title: { type: "string" },
                        description: { type: "string" },
                        coverImage: { type: "string" },
                        genre: { type: "array", items: { type: "string" } },
                        tags: { type: "array", items: { type: "string" } },
                        chapters: {
                            type: "array",
                            items: { $ref: "#/components/schemas/ComicChapter" },
                        },
                        totalPages: { type: "number" },
                        status: { type: "string", enum: ["draft", "published"] },
                        publishType: { type: "string", enum: ["free", "paid"] },
                        price: { type: "number" },
                        nftDetails: { $ref: "#/components/schemas/NFTDetails" },
                        views: { type: "number" },
                        likes: { type: "number" },
                        publishedAt: { type: "string", format: "date-time" },
                        createdAt: { type: "string", format: "date-time" },
                        updatedAt: { type: "string", format: "date-time" },
                    },
                },
                // Comic: {
                //   type: "object",
                //   properties: {
                //     _id: { type: "string" },
                //     creatorId: { $ref: "#/components/schemas/ComicCreator" },
                //     title: { type: "string" },
                //     description: { type: "string" },
                //     coverImage: { type: "string" },
                //     genre: { type: "array", items: { type: "string" } },
                //     tags: { type: "array", items: { type: "string" } },
                //     chapters: {
                //       type: "array",
                //       items: { $ref: "#/components/schemas/ComicChapter" },
                //     },
                //     totalPages: { type: "number" },
                //     status: { type: "string", enum: ["draft", "published"] },
                //     publishType: { type: "string", enum: ["free", "paid"] },
                //     price: { type: "number" },
                //     nftDetails: { $ref: "#/components/schemas/NFTDetails" },
                //     views: { type: "number" },
                //     likes: { type: "number" },
                //     publishedAt: { type: "string", format: "date-time" },
                //     createdAt: { type: "string", format: "date-time" },
                //     updatedAt: { type: "string", format: "date-time" },
                //   },
                // },
                // Existing ComicCreate / ComicUpdate
                ComicCreate: {
                    type: "object",
                    required: ["title", "description", "genre"],
                    properties: {
                        title: { type: "string" },
                        publishType: { type: "string", enum: ["free", "nft"] },
                        description: { type: "string" },
                        genre: { type: "array", items: { type: "string" } },
                        tags: { type: "array", items: { type: "string" } },
                        chapters: {
                            type: "array",
                            items: { $ref: "#/components/schemas/ComicChapterCreate" },
                        },
                    },
                },
                ComicUpdate: {
                    type: "object",
                    properties: {
                        title: { type: "string" },
                        description: { type: "string" },
                        genre: { type: "array", items: { type: "string" } },
                        tags: { type: "array", items: { type: "string" } },
                        status: { type: "string", enum: ["draft", "published"] },
                    },
                },
                ComicChapterCreate: {
                    type: "object",
                    required: ["chapterNumber", "title", "comicId"],
                    properties: {
                        comicId: { type: "string" },
                        chapterNumber: { type: "integer" },
                        title: { type: "string" },
                        pages: {
                            type: "array",
                            items: { $ref: "#/components/schemas/ComicPageCreate" },
                        },
                    },
                },
                ComicPageCreate: {
                    type: "object",
                    required: ["comicId", "chapterId", "pageNumber", "contentType"],
                    properties: {
                        comicId: { type: "string" },
                        chapterId: { type: "string" },
                        pageNumber: { type: "integer" },
                        contentType: { type: "string", enum: ["image", "text"] },
                        imageFile: { type: "string", format: "binary" },
                        textContent: { type: "string" },
                        designTemplate: { type: "string" },
                    },
                },
            },
        },
    },
    apis: ["src/features/**/*.ts"],
};
const swaggerSpec = (0, swagger_jsdoc_1.default)(options);
exports.default = swaggerSpec;
