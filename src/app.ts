import dotenv from "dotenv";
dotenv.config();
import express, { Application, Request, Response, NextFunction } from "express";
import swaggerUi from "swagger-ui-express";
import swaggerSpec from "./swagger";
import cors from "cors";
import connectDB from "./config/db";
import morgan from "morgan";
// import authRoutes from "./routes/authRoutes";
// import userRoutes from "./routes/userRoutes";
// import creatorRoutes from "./routes/creatorRoutes";
// import comicRoutes from "./routes/comicRoutes";
// import waitlistRoutes from "./routes/waitlistRoutes";
import loadRoutes from "./features";
const app: Application = express();

// connectDB();

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    credentials: true,
  })
);
app.use(morgan("tiny"));
app.disable("x-powered-by");
app.set("trust proxy", true);
app.use(express.json());

app.use("/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Routes
// app.use("/api/auth", authRoutes);
// app.use("/api/user", userRoutes);
// app.use("/api/creator", creatorRoutes);
// app.use("/api/comic", comicRoutes);
// app.use("/api/waitlist", waitlistRoutes);

loadRoutes(app);
// Health check
app.get("/", (_req: Request, res: Response) => {
  res.json({ status: "OK", message: "Server is running" });
});

// Error handler
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: "Something went wrong!",
  });
});

// Start server
const PORT = process.env.PORT || 5000;
// app.listen(PORT, () => {
//   console.log(`Running on ${PORT}`);
// });

connectDB()
  .then(() => {
    app.listen(PORT, () => console.log("we are on port " + PORT));
    console.log("database is running succesfull");
  })
  .catch((error) => {
    console.log("Invalid database connection: ", error);
  });

export default app;
