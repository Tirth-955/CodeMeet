import pino from "pino";
import { ENV } from "./env.js";

export const logger = pino({
    level: process.env.NODE_ENV === "production" ? "info" : "debug",

    timestamp: pino.stdTimeFunctions.isoTime,

    redact: {
        paths: [
            "req.headers.authorization",
            "req.headers.cookie",
            "req.headers['set-cookie']",
        ],
        censor: "[REDACTED]",
    },

    transport:
        ENV.NODE_ENV !== "production"
            ? {
                target: "pino-pretty",
                options: {
                    colorize: true,
                    translateTime: "SYS:standard",
                    ignore: "pid,hostname",
                    singleLine: false,
                },
            }
            : undefined,
});