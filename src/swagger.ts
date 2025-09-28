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
            status: {
              type: "string",
              enum: ["draft", "published"],
            },
          },
        },

        // ===================== CHAPTER =====================
        ComicChapterCreate: {
          type: "object",
          required: ["chapterNumber", "title"],
          properties: {
            chapterNumber: { type: "integer" },
            title: { type: "string" },
            pages: {
              type: "array",
              items: { $ref: "#/components/schemas/ComicPageCreate" },
            },
          },
        },
        ComicChapterUpdate: {
          type: "object",
          properties: {
            chapterNumber: { type: "integer" },
            title: { type: "string" },
            status: {
              type: "string",
              enum: ["draft", "published"],
            },
          },
        },

        // ===================== PAGE =====================
        ComicPageCreate: {
          type: "object",
          required: ["pageNumber", "contentType"],
          properties: {
            pageNumber: { type: "integer" },
            contentType: {
              type: "string",
              enum: ["image", "text"],
            },
            imageUrl: { type: "string" },
            textContent: { type: "string" },
            designTemplate: { type: "string" },
          },
        },
        ComicPageUpdate: {
          type: "object",
          properties: {
            pageNumber: { type: "integer" },
            contentType: {
              type: "string",
              enum: ["image", "text"],
            },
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
//       }

//     ],
//   },
//   apis: ["src/routes/*.ts"],
// };

// const swaggerSpec = swaggerJsdoc(options);

// export default swaggerSpec;
