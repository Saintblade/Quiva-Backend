import swaggerJsdoc, { Options } from "swagger-jsdoc";

const options: Options = {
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
    security: [
      {
        bearerAuth: [],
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
        UserCreate: {
          type: "object",
          required: ["role"],
          properties: {
            email: {
              type: "string",
              format: "email",
              example: "user@example.com",
            },
            walletAddress: {
              type: "string",
              example: "0x00F8965CB51DB64276230F43602589941B9c8C5F",
            },
            username: {
              type: "string",
              example: "comicfan123",
            },
            displayName: {
              type: "string",
              example: "Comic Fan",
            },
            bio: {
              type: "string",
              example: "I love reading and creating comics!",
            },
            avatar: {
              type: "string",
              format: "uri",
              example: "https://example.com/avatar.png",
            },
            role: {
              type: "array",
              items: {
                type: "string",
                enum: ["reader", "creator", "admin", "superadmin"],
              },
              example: ["reader", "creator"],
            },
            creatorProfile: {
              type: "object",
              properties: {
                penName: { type: "string", example: "CoolCreator" },
                genres: {
                  type: "array",
                  items: { type: "string" },
                  example: ["Action", "Adventure"],
                },
                verified: { type: "boolean", example: true },
              },
            },
            emailVerified: {
              type: "boolean",
              description: "Optional override (default false)",
              example: true,
            },
            onboardingCompleted: {
              type: "boolean",
              description: "Optional override (default false)",
              example: false,
            },
          },
        },

        // ===================== TRANSACTION =====================
        Transaction: {
          type: "object",
          properties: {
            _id: { type: "string" },
            buyerId: {
              type: "string",
              description: "Reference to the User who made the purchase",
            },
            comicId: {
              type: "string",
              description: "Reference to the Comic being purchased",
            },
            walletAddress: { type: "string" },
            txHash: { type: "string" },
            nftId: { type: "string" },
            price: { type: "number" },
            currency: { type: "string", example: "ETH" },
            status: { type: "string", enum: ["PENDING", "SUCCESS", "FAILED"] },
            purchasedAt: { type: "string", format: "date-time" },
            createdAt: { type: "string", format: "date-time" },
            updatedAt: { type: "string", format: "date-time" },
          },
          example: {
            _id: "64ff1a2b3c4d5e6789f01234",
            buyerId: "64ff1a2b3c4d5e6789f05678",
            comicId: "64ff1a2b3c4d5e6789f09876",
            walletAddress: "0x00F8965CB51DB64276230F43602589941B9c8C5F",
            txHash: "0xABCDEF1234567890",
            nftId: "64ff1a2b3c4d5e6789f04321",
            price: 0.1,
            currency: "ETH",
            status: "SUCCESS",
            purchasedAt: "2025-10-18T12:34:56.789Z",
            createdAt: "2025-10-18T12:34:56.789Z",
            updatedAt: "2025-10-18T12:34:56.789Z",
          },
        },

        // ===================== COMIC =====================
        NFTCreate: {
          type: "object",
          required: ["comicId"],
          properties: {
            comicId: {
              type: "string",
              example: "64ff1a2b3c4d5e6789f01234",
            },
            mintStatus: {
              type: "string",
              enum: ["PENDING", "MINTED", "FAILED"],
              default: "PENDING",
            },
            tokenId: { type: "string", example: "12345" },
            contractAddress: { type: "string", example: "0xABCDEF123456" },
            maxSupply: { type: "number", example: 1000 },
            currentSupply: { type: "number", example: 0 },
            royaltyPercentage: { type: "number", example: 10 },
          },
        },
        NFTDetails: {
          type: "object",
          required: ["comicId"],
          properties: {
            comicId: {
              type: "string",
              example: "64ff1a2b3c4d5e6789f01234",
            },
            mintStatus: {
              type: "string",
              enum: ["pending", "minted"],
              example: "pending",
            },
            tokenId: { type: "string", example: "12345" },
            contractAddress: { type: "string", example: "0xABCDEF123456" },
            maxSupply: { type: "number", example: 100 },
            price: { type: "number", example: 0.1 },
            currentSupply: { type: "number", example: 0 },
            royaltyPercentage: { type: "number", example: 10 },
          },
        },
        NFTUpdate: {
          type: "object",
          properties: {
            mintStatus: {
              type: "string",
              enum: ["PENDING", "MINTED", "FAILED"],
            },
            tokenId: { type: "string" },
            contractAddress: { type: "string" },
            maxSupply: { type: "number" },
            currentSupply: { type: "number" },
            royaltyPercentage: { type: "number" },
            price: { type: "number", example: 0.1 },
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
            publishType: { type: "string", enum: ["free", "nft"] },
            // price: { type: "number" },
            // nftDetails: { $ref: "#/components/schemas/NFTDetails" },
            nftDetails: { $ref: "#/components/schemas/NFTCreate" },
            views: { type: "number" },
            likes: { type: "number" },
            publishedAt: { type: "string", format: "date-time" },
            createdAt: { type: "string", format: "date-time" },
            updatedAt: { type: "string", format: "date-time" },
          },
        },

        ComicCreate: {
          oneOf: [
            {
              type: "object",
              required: ["title", "description", "genre", "publishType"],
              properties: {
                title: { type: "string", example: "Free Comic" },
                description: { type: "string" },
                genre: { type: "array", items: { type: "string" } },
                publishType: { type: "string", enum: ["free"] },
                tags: { type: "array", items: { type: "string" } },
              },
            },
            {
              type: "object",
              required: [
                "title",
                "description",
                "genre",
                "publishType",
                "nftDetails",
              ],
              properties: {
                title: { type: "string", example: "NFT Comic" },
                description: { type: "string" },
                genre: { type: "array", items: { type: "string" } },
                publishType: { type: "string", enum: ["nft"] },
                tags: { type: "array", items: { type: "string" } },
                nftDetails: { $ref: "#/components/schemas/NFTCreate" },
              },
            },
          ],
        },
        ComicUpdate: {
          type: "object",
          properties: {
            title: { type: "string" },
            description: { type: "string" },
            genre: { type: "array", items: { type: "string" } },
            tags: { type: "array", items: { type: "string" } },
            status: { type: "string", enum: ["draft", "published"] },
            nftDetails: { $ref: "#/components/schemas/NFTUpdate" },
            // description: { type: "string" },
            // genre: { type: "array", items: { type: "string" } },
            // tags: { type: "array", items: { type: "string" } },
            // status: { type: "string", enum: ["draft", "published"] },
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

const swaggerSpec = swaggerJsdoc(options);
export default swaggerSpec;

// import swaggerJsdoc, { Options } from "swagger-jsdoc";

// const options: Options = {
//   definition: {
//     openapi: "3.0.0",
//     info: {
//       title: "Quiva API documentation",
//       version: "1.0.0",
//       description: "API documentation for Quiva marketplace backend",
//     },
//     servers: [
//       {
//         url: process.env.SWAGGER_BASE_URL || "http://localhost:5000",
//       },
//     ],
//     components: {
//       securitySchemes: {
//         bearerAuth: {
//           type: "http",
//           scheme: "bearer",
//           bearerFormat: "JWT",
//         },
//       },
//       security: [
//         {
//           bearerAuth: [],
//         },
//       ],
// schemas: {
//   // ===================== USER =====================
//   UserRegister: {
//     type: "object",
//     required: ["username", "email", "password"],
//     properties: {
//       username: { type: "string" },
//       email: { type: "string", format: "email" },
//       password: { type: "string", format: "password" },
//       // role: { type: "string", enum: ["reader", "creator", "admin"] },
//     },
//   },
//   UserUpdate: {
//     type: "object",
//     properties: {
//       username: { type: "string", example: "follyb" },
//       email: {
//         type: "string",
//         format: "email",
//         example: "follyb2810@gmail.com",
//       },
//       role: { type: "string", enum: ["reader", "creator", "admin"] },
//     },
//   },
//   UserLogin: {
//     type: "object",
//     required: ["email", "password"],
//     properties: {
//       email: { type: "string", format: "email" },
//       password: { type: "string", format: "password" },
//     },
//   },
//   UserResponse: {
//     type: "object",
//     properties: {
//       id: { type: "string" },
//       username: { type: "string" },
//       email: { type: "string" },
//       role: { type: "string" },
//     },
//   },
//   UserCreate: {
//     type: "object",
//     required: ["role"],
//     properties: {
//       email: {
//         type: "string",
//         format: "email",
//         example: "user@example.com",
//       },
//       walletAddress: {
//         type: "string",
//         example: "0x00F8965CB51DB64276230F43602589941B9c8C5F",
//       },
//       username: {
//         type: "string",
//         example: "comicfan123",
//       },
//       displayName: {
//         type: "string",
//         example: "Comic Fan",
//       },
//       bio: {
//         type: "string",
//         example: "I love reading and creating comics!",
//       },
//       avatar: {
//         type: "string",
//         format: "uri",
//         example: "https://example.com/avatar.png",
//       },
//       role: {
//         type: "array",
//         items: {
//           type: "string",
//           enum: ["reader", "creator", "admin", "superadmin"],
//         },
//         example: ["reader", "creator"],
//       },
//       creatorProfile: {
//         type: "object",
//         properties: {
//           penName: { type: "string", example: "CoolCreator" },
//           genres: {
//             type: "array",
//             items: { type: "string" },
//             example: ["Action", "Adventure"],
//           },
//           verified: { type: "boolean", example: true },
//         },
//       },
//       emailVerified: {
//         type: "boolean",
//         description: "Optional override (default false)",
//         example: true,
//       },
//       onboardingCompleted: {
//         type: "boolean",
//         description: "Optional override (default false)",
//         example: false,
//       },
//     },
//   },

//   // ===================== TRANSACTION =====================
//   Transaction: {
//     type: "object",
//     properties: {
//       _id: { type: "string" },
//       buyerId: {
//         type: "string",
//         description: "Reference to the User who made the purchase",
//       },
//       comicId: {
//         type: "string",
//         description: "Reference to the Comic being purchased",
//       },
//       walletAddress: { type: "string" },
//       txHash: { type: "string" },
//       nftId: { type: "string" },
//       price: { type: "number" },
//       currency: { type: "string", example: "ETH" },
//       status: { type: "string", enum: ["PENDING", "SUCCESS", "FAILED"] },
//       purchasedAt: { type: "string", format: "date-time" },
//       createdAt: { type: "string", format: "date-time" },
//       updatedAt: { type: "string", format: "date-time" },
//     },
//     example: {
//       _id: "64ff1a2b3c4d5e6789f01234",
//       buyerId: "64ff1a2b3c4d5e6789f05678",
//       comicId: "64ff1a2b3c4d5e6789f09876",
//       walletAddress: "0x00F8965CB51DB64276230F43602589941B9c8C5F",
//       txHash: "0xABCDEF1234567890",
//       nftId: "64ff1a2b3c4d5e6789f04321",
//       price: 0.1,
//       currency: "ETH",
//       status: "SUCCESS",
//       purchasedAt: "2025-10-18T12:34:56.789Z",
//       createdAt: "2025-10-18T12:34:56.789Z",
//       updatedAt: "2025-10-18T12:34:56.789Z",
//     },
//   },

//   // ===================== COMIC =====================
//   NFTCreate: {
//     type: "object",
//     required: ["comicId"],
//     properties: {
//       comicId: {
//         type: "string",
//         example: "64ff1a2b3c4d5e6789f01234",
//       },
//       mintStatus: {
//         type: "string",
//         enum: ["PENDING", "MINTED", "FAILED"],
//         default: "PENDING",
//       },
//       tokenId: { type: "string", example: "12345" },
//       contractAddress: { type: "string", example: "0xABCDEF123456" },
//       maxSupply: { type: "number", example: 1000 },
//       currentSupply: { type: "number", example: 0 },
//       royaltyPercentage: { type: "number", example: 10 },
//     },
//   },
//   NFTDetails: {
//     type: "object",
//     required: ["comicId"],
//     properties: {
//       comicId: {
//         type: "string",
//         example: "64ff1a2b3c4d5e6789f01234",
//       },
//       mintStatus: {
//         type: "string",
//         enum: ["pending", "minted"],
//         example: "pending",
//       },
//       tokenId: { type: "string", example: "12345" },
//       contractAddress: { type: "string", example: "0xABCDEF123456" },
//       maxSupply: { type: "number", example: 100 },
//       price: { type: "number", example: 0.1 },
//       currentSupply: { type: "number", example: 0 },
//       royaltyPercentage: { type: "number", example: 10 },
//     },
//   },
//   NFTUpdate: {
//     type: "object",
//     properties: {
//       mintStatus: {
//         type: "string",
//         enum: ["PENDING", "MINTED", "FAILED"],
//       },
//       tokenId: { type: "string" },
//       contractAddress: { type: "string" },
//       maxSupply: { type: "number" },
//       currentSupply: { type: "number" },
//       royaltyPercentage: { type: "number" },
//       price: { type: "number", example: 0.1 },
//     },
//   },
//   ComicPage: {
//     type: "object",
//     properties: {
//       _id: { type: "string" },
//       pageNumber: { type: "number" },
//       contentType: { type: "string", enum: ["image", "text"] },
//       imageUrl: { type: "string" },
//       textContent: { type: "string" },
//       designTemplate: { type: "string" },
//     },
//   },
//   ComicChapter: {
//     type: "object",
//     properties: {
//       _id: { type: "string" },
//       chapterNumber: { type: "number" },
//       title: { type: "string" },
//       pages: {
//         type: "array",
//         items: { $ref: "#/components/schemas/ComicPage" },
//       },
//     },
//   },
//   ComicCreator: {
//     type: "object",
//     properties: {
//       _id: { type: "string" },
//       username: { type: "string" },
//       avatar: { type: "string" },
//     },
//   },
//   Comic: {
//     type: "object",
//     properties: {
//       _id: { type: "string" },
//       creatorId: { $ref: "#/components/schemas/ComicCreator" },
//       title: { type: "string" },
//       description: { type: "string" },
//       coverImage: { type: "string" },
//       genre: { type: "array", items: { type: "string" } },
//       tags: { type: "array", items: { type: "string" } },
//       chapters: {
//         type: "array",
//         items: { $ref: "#/components/schemas/ComicChapter" },
//       },
//       totalPages: { type: "number" },
//       status: { type: "string", enum: ["draft", "published"] },
//       publishType: { type: "string", enum: ["free", "nft"] },
//       // price: { type: "number" },
//       // nftDetails: { $ref: "#/components/schemas/NFTDetails" },
//       nftDetails: { $ref: "#/components/schemas/NFTCreate" },
//       views: { type: "number" },
//       likes: { type: "number" },
//       publishedAt: { type: "string", format: "date-time" },
//       createdAt: { type: "string", format: "date-time" },
//       updatedAt: { type: "string", format: "date-time" },
//     },
//   },

//   ComicCreate: {
//     oneOf: [
//       {
//         type: "object",
//         required: ["title", "description", "genre", "publishType"],
//         properties: {
//           title: { type: "string", example: "Free Comic" },
//           description: { type: "string" },
//           genre: { type: "array", items: { type: "string" } },
//           publishType: { type: "string", enum: ["free"] },
//           tags: { type: "array", items: { type: "string" } },
//         },
//       },
//       {
//         type: "object",
//         required: [
//           "title",
//           "description",
//           "genre",
//           "publishType",
//           "nftDetails",
//         ],
//         properties: {
//           title: { type: "string", example: "NFT Comic" },
//           description: { type: "string" },
//           genre: { type: "array", items: { type: "string" } },
//           publishType: { type: "string", enum: ["nft"] },
//           tags: { type: "array", items: { type: "string" } },
//           nftDetails: { $ref: "#/components/schemas/NFTCreate" },
//         },
//       },
//     ],
//   },
//   ComicUpdate: {
//     type: "object",
//     properties: {
//       title: { type: "string" },
//       description: { type: "string" },
//       genre: { type: "array", items: { type: "string" } },
//       tags: { type: "array", items: { type: "string" } },
//       status: { type: "string", enum: ["draft", "published"] },
//       nftDetails: { $ref: "#/components/schemas/NFTUpdate" },
//       // description: { type: "string" },
//       // genre: { type: "array", items: { type: "string" } },
//       // tags: { type: "array", items: { type: "string" } },
//       // status: { type: "string", enum: ["draft", "published"] },
//     },
//   },

//   ComicChapterCreate: {
//     type: "object",
//     required: ["chapterNumber", "title", "comicId"],
//     properties: {
//       comicId: { type: "string" },
//       chapterNumber: { type: "integer" },
//       title: { type: "string" },
//       pages: {
//         type: "array",
//         items: { $ref: "#/components/schemas/ComicPageCreate" },
//       },
//     },
//   },
//   ComicPageCreate: {
//     type: "object",
//     required: ["comicId", "chapterId", "pageNumber", "contentType"],
//     properties: {
//       comicId: { type: "string" },
//       chapterId: { type: "string" },
//       pageNumber: { type: "integer" },
//       contentType: { type: "string", enum: ["image", "text"] },
//       imageFile: { type: "string", format: "binary" },
//       textContent: { type: "string" },
//       designTemplate: { type: "string" },
//     },
//   },
// },
//     },
//   },
//   apis: ["src/features/**/*.ts"],
// };

// const swaggerSpec = swaggerJsdoc(options);

// export default swaggerSpec;
