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
            role: {
              type: "string",
              enum: ["reader", "creator", "admin"],
            },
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
        ComicCreate: {
          type: "object",
          required: ["title", "description", "genre"],
          properties: {
            title: { type: "string" },
            publishType: { type: "string", enum: ["free", "nft"] },
            description: { type: "string" },
            genre: {
              type: "array",
              items: { type: "string" },
            },
            tags: {
              type: "array",
              items: { type: "string" },
            },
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
            genre: {
              type: "array",
              items: { type: "string" },
            },
            tags: {
              type: "array",
              items: { type: "string" },
            },
            status: { type: "string", enum: ["draft", "published"] },
          },
        },

        // ===================== CHAPTER =====================
        ComicChapterCreate: {
          type: "object",
          required: ["chapterNumber", "title", "comicId"],
          properties: {
            comicId: {
              type: "string",
              description: "ID of the comic this chapter belongs to",
            },
            chapterNumber: { type: "integer" },
            title: { type: "string" },
            pages: {
              type: "array",
              description:
                "Optional array of pages. Images are uploaded via multipart/form-data.",
              items: { $ref: "#/components/schemas/ComicPageCreate" },
            },
          },
        },
        ComicChapterUpdate: {
          type: "object",
          properties: {
            chapterNumber: { type: "integer" },
            title: { type: "string" },
            status: { type: "string", enum: ["draft", "published"] },
          },
        },

        // ===================== PAGE =====================
        ComicPageCreate: {
          type: "object",
          required: ["comicId", "chapterId", "pageNumber", "contentType"],
          properties: {
            comicId: {
              type: "string",
              description: "The ID of the comic this page belongs to",
            },
            chapterId: {
              type: "string",
              description: "The ID of the chapter this page belongs to",
            },
            pageNumber: { type: "integer" },
            contentType: { type: "string", enum: ["image", "text"] },
            imageFile: {
              type: "string",
              format: "binary",
              description:
                "Image file to upload (if contentType is 'image'). Will be uploaded to Cloudinary.",
            },
            textContent: { type: "string" },
            designTemplate: { type: "string" },
          },
        },
        ComicPageUpdate: {
          type: "object",
          properties: {
            pageNumber: { type: "integer" },
            contentType: { type: "string", enum: ["image", "text"] },
            imageUrl: { type: "string" },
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
//       schemas: {
//         UserRegister: {
//           type: "object",
//           required: ["username", "email", "password"],
//           properties: {
//             username: { type: "string" },
//             email: { type: "string", format: "email" },
//             password: { type: "string", format: "password" },
//             role: {
//               type: "string",
//               enum: ["reader", "creator", "admin"],
//             },
//           },
//         },
//         UserLogin: {
//           type: "object",
//           required: ["email", "password"],
//           properties: {
//             email: { type: "string", format: "email" },
//             password: { type: "string", format: "password" },
//           },
//         },
//         UserResponse: {
//           type: "object",
//           properties: {
//             id: { type: "string" },
//             username: { type: "string" },
//             email: { type: "string" },
//             role: { type: "string" },
//           },
//         },

//         // ===================== COMIC =====================
//         ComicCreate: {
//           type: "object",
//           required: ["title", "description", "genre"],
//           properties: {
//             title: { type: "string" },
//             publishType: { type: "string", enum: ["free", "nft"] },
//             description: { type: "string" },
//             genre: {
//               type: "array",
//               items: { type: "string" },
//             },
//             tags: {
//               type: "array",
//               items: { type: "string" },
//             },
//             chapters: {
//               type: "array",
//               items: { $ref: "#/components/schemas/ComicChapterCreate" },
//             },
//           },
//         },
//         ComicUpdate: {
//           type: "object",
//           properties: {
//             title: { type: "string" },
//             description: { type: "string" },
//             genre: {
//               type: "array",
//               items: { type: "string" },
//             },
//             tags: {
//               type: "array",
//               items: { type: "string" },
//             },
//             status: {
//               type: "string",
//               enum: ["draft", "published"],
//             },
//           },
//         },

//         // ===================== CHAPTER =====================
//         ComicChapterCreate: {
//           type: "object",
//           required: ["chapterNumber", "title", "comicId"],
//           properties: {
//             comicId: {
//               type: "string",
//               description: "ID of the comic this chapter belongs to",
//             },
//             chapterNumber: { type: "integer" },
//             title: { type: "string" },
//             pages: {
//               type: "array",
//               description:
//                 "Optional array of pages. Can be empty or omitted when creating chapter. Images are uploaded via multipart/form-data.",
//               items: {
//                 $ref: "#/components/schemas/ComicPageCreate",
//               },
//             },
//           },
//         },
//         ComicChapterUpdate: {
//           type: "object",
//           properties: {
//             chapterNumber: { type: "integer" },
//             title: { type: "string" },
//             status: {
//               type: "string",
//               enum: ["draft", "published"],
//             },
//           },
//         },

//         // ===================== PAGE =====================
//         ComicPageCreate: {
//           type: "object",
//           required: ["comicId", "chapterId", "pageNumber", "contentType"],
//           properties: {
//             comicId: {
//               type: "string",
//               description: "The ID of the comic this page belongs to",
//             },
//             chapterId: {
//               type: "string",
//               description: "The ID of the chapter this page belongs to",
//             },
//             pageNumber: { type: "integer" },
//             contentType: { type: "string", enum: ["image", "text"] },
//             imageFile: {
//               type: "string",
//               format: "binary",
//               description:
//                 "Image file to upload (if contentType is 'image'). Will be uploaded to Cloudinary.",
//             },
//             textContent: { type: "string" },
//             designTemplate: { type: "string" },
//           },
//         },
//         ComicPageUpdate: {
//           type: "object",
//           properties: {
//             pageNumber: { type: "integer" },
//             contentType: {
//               type: "string",
//               enum: ["image", "text"],
//             },
//             imageUrl: { type: "string" },
//             textContent: { type: "string" },
//             designTemplate: { type: "string" },
//           },
//         },
//       },
//     },
//   },
//   apis: ["src/features/**/*.ts"],
// };

// const swaggerSpec = swaggerJsdoc(options);

// export default swaggerSpec;
