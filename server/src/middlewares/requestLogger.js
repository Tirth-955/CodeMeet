import pinoHttp from "pino-http";
import { randomUUID } from "crypto";
import { logger } from "../lib/logger.js";

export const requestLogger = pinoHttp({
    logger,

    genReqId: () => randomUUID(),

    autoLogging: {
        ignore: (req) => req.method === "OPTIONS",
    },

    customReceivedMessage: (req) =>
        `-> ${req.method} ${req.url}`,

    customSuccessMessage: (req, res) =>
        `<- ${req.method} ${req.url} ${res.statusCode}`,

    customErrorMessage: (req, res) =>
        `X ${req.method} ${req.url} ${res.statusCode}`,
});