import pino from "pino";

export const logger = pino({
    level: process.env.NODE_ENV === "production" ? "info" : "debug",

    redact: {
        paths: [
            "req.headers.authorization",
            "req.headers.cookie",
            "req.headers['set-cookie']",
        ],
        censor: "[REDACTED]",
    },

    transport:
        process.env.NODE_ENV !== "production"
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