import express from "express";

import { getStreamToken } from "../controllers/chatController.js";
import { protectRoute } from "../middlewares/protectRoute.js";
import { chatLimiter } from "../middlewares/rateLimit.js";

const router = express.Router();

router.get("/token", protectRoute, chatLimiter, getStreamToken);

export default router;