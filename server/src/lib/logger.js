import pino from "pino";

export const logger = pino({
    redact: [
        "req.headers.authorization",
    ],

    level: process.env.NODE_ENV === "production" ? "info" : "debug",

    transport:
        process.env.NODE_ENV !== "production"
            ? {
                target: "pino-pretty",
                options: {
                    colorize: true,
                    translateTime: "SYS:standard",
                    ignore: "pid,hostname",
                },
            }
            : undefined,
});