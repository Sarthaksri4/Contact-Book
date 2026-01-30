import express, { Express, Request, Response } from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import "express-async-errors";
import dotenv from "dotenv";
import authRoutes from "./routes/auth";
import taskRoutes from "./routes/task";

dotenv.config();

const app: Express = express();
const PORT = process.env.PORT || 8000;

// Middleware
const corsOptions = {
  origin: [
    "http://localhost:3000",
    "http://contact-book-sarthak.s3-website-us-east-1.amazonaws.com",
  ],
  credentials: true,
};

app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/tasks", taskRoutes);

// Health check
app.get("/", (req: Request, res: Response) => {
  res.status(200).json({ message: "Server running successfully" });
});

// Error handling middleware
app.use((err: any, req: Request, res: Response) => {
  console.error("Error:", err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || "Internal server error",
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
