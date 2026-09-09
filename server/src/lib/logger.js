import pino from "pino";
import { ENV } from "./env.js";

export const logger = pino({
    level: ENV.NODE_ENV === "production" ? "info" : "debug",

    timestamp: pino.stdTimeFunctions.isoTime,

    redact: {
        paths: [
            "req.headers.authorization",
            "req.headers.cookie",
            "req.headers['set-cookie']",
        ],
        censor: "[REDACTED]",
    },

    // Pretty in development, raw JSON to stdout in production.
    transport:
        ENV.NODE_ENV !== "production"
            ? {
                target: "pino-pretty",
                options: {
                    colorize: true,
                    translateTime: "SYS:HH:MM:ss",
                    singleLine: false,
                    levelFirst: true,
                    messageFormat:
                        "{if service}[{service}] {end}{if requestId}#{requestId} {end}{msg}",
                    ignore: "pid,hostname",
                    hideObject: false,
                    errorLikeObjectPrint: true,
                },
            }
            : undefined,
});
