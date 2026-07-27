import express from "express";
import path from "path";
import cors from "cors";
import { serve } from "inngest/express";
import { clerkMiddleware } from "@clerk/express";

import { ENV } from "./lib/env.js";
import { connectDB } from "./lib/db.js";
import { inngest, functions } from "./lib/inngest.js";
import chatRoutes from "./routes/chatRoutes.js";
import sessionRoutes from "./routes/sessionRoutes.js";
import { apiLimiter } from "./middlewares/rateLimit.js";
import { logger } from "./lib/logger.js";
import { requestLogger } from "./middlewares/requestLogger.js";
import { errorHandler } from "./middlewares/errorHandler.js";

const app = express();
const __dirname = path.resolve();

app.use(requestLogger);

app.use(cors({
    origin: ENV.CLIENT_URL,
    credentials: true,
}));

app.use(express.json());

app.use(clerkMiddleware()); // this adds auth field to request object: req.auth()

app.use(apiLimiter);

// Redis Debugging
// import { redis } from "./lib/redis.js";
// await redis.set("test", "Hello Redis!");
// const value = await redis.get("test");
// console.log(value);
app.get("/health", (req, res) => {
    res.status(200).json({
        status: "ok",
        uptime: process.uptime(),
        timestamp: new Date(),
        version: "1.0.0"
    });
});

app.use("/api/inngest", serve({ client: inngest, functions }));

app.use("/api/chat", chatRoutes);
app.use("/api/sessions", sessionRoutes);

if (ENV.NODE_ENV === "production") {
    app.use(express.static(path.join(__dirname, "../client/dist")));

    app.get("/{*any}", (req, res) => {
        res.sendFile(path.join(__dirname, "../client", "dist", "index.html"));
    });
}

app.use(errorHandler);

const startServer = async () => {
    try {
        await connectDB();
        app.listen(ENV.PORT, () => {
            logger.info({ port: ENV.PORT }, "Server is running on port:");
        });
    } catch (error) {
        // console.error("Error starting the server", error);
        logger.error(error, "Error starting the server");
    }
};

startServer();