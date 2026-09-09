import pinoHttp from "pino-http";
import { randomUUID } from "crypto";
import { logger } from "../lib/logger.js";

const isEmpty = (obj) =>
    !obj || (typeof obj === "object" && Object.keys(obj).length === 0);

export const requestLogger = pinoHttp({
    logger,

    genReqId: () => randomUUID(),

    autoLogging: {
        // Detailed by default, but skip noisy preflights and health probes.
        ignore: (req) =>
            req.method === "OPTIONS" ||
            req.url === "/health" ||
            req.url?.startsWith("/health?"),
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
        // Keep requestId top-level for messageFormat; ip already lives in req serializer.
        const props = {};
        if (req.id) props.requestId = req.id;
        if (req.user?._id) props.userId = req.user._id;
        if (req.user?.clerkId) props.clerkId = req.user.clerkId;

        const ua = req.headers["user-agent"];
        if (ua) props.userAgent = ua.length > 80 ? `${ua.slice(0, 80)}…` : ua;

        return props;
    },

    serializers: {
        req(req) {
            const out = {
                id: req.id,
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
