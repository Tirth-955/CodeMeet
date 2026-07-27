import { ENV } from "../lib/env.js";

export const errorHandler = (err, req, res, next) => {
    const statusCode = err.statusCode || 500;

    req.log.error(
        {
            err,

            requestId: req.id,

            userId: req.user?._id,

            clerkId: req.user?.clerkId,

            method: req.method,

            url: req.originalUrl,

            params: req.params,

            query: req.query,

            body: req.body,

            ip: req.ip,
        },
        err.message
    );

    res.status(statusCode).json({
        success: false,

        requestId: req.id,

        error: {
            message:
                ENV.NODE_ENV === "production"
                    ? "Internal Server Error"
                    : err.message,

            ...(ENV.NODE_ENV !== "production" && {
                stack: err.stack,
            }),
        },
    });
};