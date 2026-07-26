import express from "express";

import { protectRoute } from "../middlewares/protectRoute.js";
import {
    createSession,
    endSession,
    getActiveSessions,
    getMyRecentSessions,
    getSessionById,
    joinSession,
} from "../controllers/sessionController.js";
import {
    sessionLimiter,
    apiLimiter,
    joinLimiter,
} from "../middlewares/rateLimit.js";

const router = express.Router();

router.post("/", protectRoute, sessionLimiter, createSession);
router.get("/active", protectRoute, apiLimiter, getActiveSessions);
router.get("/my-recent", protectRoute, apiLimiter, getMyRecentSessions);

router.get("/:id", protectRoute, apiLimiter, getSessionById);
router.post("/:id/join", protectRoute, joinLimiter, joinSession);
router.post("/:id/end", protectRoute, joinLimiter, endSession);

export default router;