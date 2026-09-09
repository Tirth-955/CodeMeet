import pinoHttp from "pino-http";
import { randomUUID } from "crypto";
import { logger } from "../lib/logger.js";
import { parseUserAgent } from "../lib/clientInfo.js";

const isEmpty = (obj) => !obj || (typeof obj === "object" && Object.keys(obj).length === 0);

export const requestLogger = pinoHttp({
    logger,

    genReqId: () => randomUUID(),

    autoLogging: {
        ignore: (req) =>
            req.method === "OPTIONS" || req.url === "/health" || req.url?.startsWith("/health?"),
    },

    customReceivedMessage(req) {
        return `-> Incoming ${req.method} ${req.url}`;
    },

    customSuccessMessage(req, res) {
        const ms = res.responseTime;
        const suffix = typeof ms === "number" ? ` ${Math.round(ms)}ms` : "";
        return `<- ${req.method} ${req.url} ${res.statusCode}${suffix}`;
    },

    customErrorMessage(req, res, err) {
        const ms = res.responseTime;
        const suffix = typeof ms === "number" ? ` ${Math.round(ms)}ms` : "";
        const reason = err?.message ? ` : ${err.message}` : "";
        return `<- ${req.method} ${req.url} ${res.statusCode}${suffix}${reason}`;
    },

    customProps(req) {
        const props = {};
        const userId = req.user?._id?.toString?.() ?? req.user?._id;
        if (userId) props.userId = userId;

        const client = parseUserAgent(req.headers["user-agent"]);
        if (client) props.client = client;

        return props;
    },

    serializers: {
        req(req) {
            const out = {
                method: req.method,
                url: req.url,
                ip: req.ip,
            };
            if (!isEmpty(req.query)) out.query = req.query;
            if (!isEmpty(req.params)) out.params = req.params;
            return out;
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
