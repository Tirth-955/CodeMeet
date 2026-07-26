import { getAuth } from "@clerk/express";
import User from "../models/User.js";
import { asyncHandler } from "./asyncHandler.js";

export const protectRoute = asyncHandler(async (req, res, next) => {
    const auth = getAuth(req);
    // req.auth = auth;

    if (!auth.isAuthenticated) {
        return res.status(401).json({
            message: "Unauthorized",
        });
    }

    const user = await User.findOne({
        clerkId: auth.userId,
    });

    if (!user) {
        return res.status(404).json({
            message: "User not found",
        });
    }

    req.user = user;
    
    next();
});