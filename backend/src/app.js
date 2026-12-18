
import express from "express";
import cors from "cors";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import errorMiddleware from "./middleware/error.middleware.js";
import imageRoutes from "./routes/image.routes.js";

import config from "./config/env.js";

const app = express();

app.use((req, res, next) => {
    console.log(
        `[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`
    );
    next();
});

app.set("trust proxy", 1);

// Security headers
app.use(helmet());

// Allow requests from our frontend
app.use(cors({
    origin: config.FRONTEND_URL,
    methods: ["GET", "POST"],
    exposedHeaders: [
        "X-Image-Width",
        "X-Image-Height",
        "X-Image-Size",
        "Content-Disposition"
    ]
}));

// Parse JSON requests
app.use(express.json({ limit: "10kb" }));

// Rate limiting
const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 100,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many requests. Please try again later.",
    },
});

app.use("/api", apiLimiter);

app.use("/api/images", imageRoutes);

app.use(errorMiddleware);

// Health check endpoint
app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Niyo Image Optimizer API is running",
        environment: config.NODE_ENV,
    });
});

export default app;
