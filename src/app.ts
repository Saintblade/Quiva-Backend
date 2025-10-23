import dotenv from "dotenv";
dotenv.config();
import express, { Application, Request, Response, NextFunction } from "express";
import swaggerUi from "swagger-ui-express";
import swaggerSpec from "./swagger";
import cors from "cors";
import connectDB from "./config/db";
import morgan from "morgan";
import loadRoutes from "./features";
import { checkConfigs } from "./config/app.config";
import { errorMiddleware } from "./middleware/errorMiddleware";
import { allowedOrigins } from "./config/allowedOrigins";

const app: Application = express();
checkConfigs();

// const corsConfig = {
//   origin: allowedOrigins,
//   credentials: true,
//   methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
// };
const corsConfig = {
  origin: (origin: string | undefined, callback: any) => {
    console.log("Incoming Origin:", origin || "No Origin Header");

    if (!origin) {
      return callback(null, true);
    }

    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      console.warn(`CORS blocked for origin: ${origin}`);
      callback(new Error("Not allowed by CORS"));
    }
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
};

app.use(cors(corsConfig));

app.use((req: Request, _res: Response, next: NextFunction) => {
  console.log(`[${req.method}] ${req.originalUrl}`);
  console.log(`Origin: ${req.headers.origin || "N/A"}`);
  console.log(`Host: ${req.headers.host}`);
  next();
});

app.use(morgan("tiny"));
app.disable("x-powered-by");
app.set("trust proxy", true);
app.use(express.json());

app.use("/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.get("/", (req, res) => res.redirect("/docs"));

loadRoutes(app);

app.get("/heath", (_req: Request, res: Response) => {
  res.json({ status: "OK", message: "Server is running" });
});

app.use(errorMiddleware);

const PORT = process.env.PORT || 5000;

connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`);
    });
    console.log("Database connected successfully");
  })
  .catch((error) => {
    console.error("Invalid database connection: ", error);
  });

export default app;
