import rateLimit from "express-rate-limit";

const jsonHandler = (req, res) => {
    res.status(429).json({
        success: false,
        message: "Too many requests. Please try again later.",
    });
};

const authenticatedLimiter = (max) =>
    rateLimit({
        windowMs: 60 * 1000, // 1 minute
        max,

        standardHeaders: true,
        legacyHeaders: false,

        keyGenerator: (req) => req.user.clerkId,

        handler: jsonHandler,
    });

const ipLimiter = (max) =>
    rateLimit({
        windowMs: 60 * 1000,
        max,

        standardHeaders: true,
        legacyHeaders: false,

        handler: jsonHandler,
    });

export const apiLimiter = ipLimiter(100);

export const sessionLimiter = authenticatedLimiter(10);

export const joinLimiter = authenticatedLimiter(20);

export const chatLimiter = authenticatedLimiter(30);