import mongoose from "mongoose";
import { logger } from "./logger.js";

import { ENV } from "./env.js";

const dbLogger = logger.child({
    service: "database",
});

export const connectDB = async () => {
    try {
        if (!ENV.DB_URL) {
            throw new Error("DB_URL is not defined in environment variables");
        }

        const conn = await mongoose.connect(ENV.DB_URL);

        dbLogger.info(
            { host: conn.connection.host },
            "Connected to MongoDB"
        );
    } catch (error) {
        dbLogger.error(error, "Failed to connect to MongoDB");
        process.exit(1); // 0 means success, 1 means failure
    }
};