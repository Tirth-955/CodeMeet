import pinoHttp from "pino-http";
import { randomUUID } from "crypto";
import { logger } from "../lib/logger.js";

export const requestLogger = pinoHttp({
    logger,

    genReqId: () => randomUUID(),

    autoLogging: {
        ignore: (req) => req.method === "OPTIONS",
    },

    customReceivedMessage(req) {
        return `Incoming ${req.method} ${req.url}`;
    },

    customSuccessMessage(req, res) {
        return `${req.method} ${req.url} -> ${res.statusCode}`;
    },

    customErrorMessage(req, res) {
        return `${req.method} ${req.url} -> ${res.statusCode}`;
    },

    customProps(req) {
        return {
            requestId: req.id,

            userId: req.user?._id,

            clerkId: req.user?.clerkId,

            ip: req.ip,

            userAgent: req.headers["user-agent"],
        };
    },

    serializers: {
        req(req) {
            return {
                id: req.id,
                method: req.method,
                url: req.url,
                query: req.query,
                params: req.params,
                ip: req.ip,
            };
        },

        res(res) {
            return {
                statusCode: res.statusCode,
            };
        },
    },

    customLogLevel(req, res, err) {
        if (err || res.statusCode >= 500) return "error";
        if (res.statusCode >= 400) return "warn";
        return "info";
    },
});