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
      }

    ],
  },
  apis: ["src/routes/*.ts"],
};

const swaggerSpec = swaggerJsdoc(options);

export default swaggerSpec;
