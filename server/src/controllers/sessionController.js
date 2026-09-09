import { chatClient, streamClient } from "../lib/stream.js";
import Session from "../models/Session.js";
import { asyncHandler } from "../middlewares/asyncHandler.js";
import { cache } from "../services/cache.service.js";
import { CACHE_KEYS } from "../constants/cacheKeys.js";
import { ApiError } from "../utils/ApiError.js";
import crypto from "crypto";

export const createSession = asyncHandler(async (req, res) => {
    const { problem, difficulty } = req.body;
    const userId = req.user._id;
    const clerkId = req.user.clerkId;

    if (!problem || !difficulty) {
        throw new ApiError(400, "Problem and difficulty are required");
    }

    // generate a unique call id for stream video
    const callId = `session_${crypto.randomUUID()}`;

    // create session in db
    const session = await Session.create({ problem, difficulty, host: userId, callId });

    // create stream video call
    await streamClient.video.call("default", callId).getOrCreate({
        data: {
            created_by_id: clerkId,
            custom: { problem, difficulty, sessionId: session._id.toString() },
        },
    });

    // chat messaging
    const channel = chatClient.channel("messaging", callId, {
        name: `${problem} Session`,
        created_by_id: clerkId,
        members: [clerkId],
    });

    await channel.create();

    await cache.del(CACHE_KEYS.ACTIVE_SESSIONS);

    req.log.info(
        {
            requestId: req.id,
            sessionId: session._id,
            callId,
            hostId: clerkId,
            difficulty,
            problem,
        },
        "Session created"
    );

    res.status(201).json({ session });
});

export const getActiveSessions = asyncHandler(async (req, res) => {
    // console.log(`Request URL: ${req.url}`);

    const sessions = await cache.getOrSet(CACHE_KEYS.ACTIVE_SESSIONS, 30, async () => {
        return await Session.find({ status: "active" })
            .populate("host", "name profileImage email clerkId")
            .populate("participant", "name profileImage email clerkId")
            .sort({ createdAt: -1 })
            .limit(20)
            .lean();
    });

    req.log.debug(
        {
            requestId: req.id,
            cacheKey: CACHE_KEYS.ACTIVE_SESSIONS,
            totalSessions: sessions.length,
        },
        "Fetched active sessions"
    );

    res.status(200).json({ sessions });
});

export const getMyRecentSessions = asyncHandler(async (req, res) => {
    const userId = req.user._id;

    // get sessions where user is either host or participant
    const sessions = await Session.find({
        status: "completed",
        $or: [{ host: userId }, { participant: userId }],
    })
        .sort({ createdAt: -1 })
        .limit(20)
        .lean();

    req.log.debug(
        {
            requestId: req.id,
            userId,
            totalSessions: sessions.length,
        },
        "Fetched recent sessions"
    );

    res.status(200).json({ sessions });
});

export const getSessionById = asyncHandler(async (req, res) => {
    const { id } = req.params;

    const session = await Session.findById(id)
        .populate("host", "name email profileImage clerkId")
        .populate("participant", "name email profileImage clerkId")
        .lean();

    if (!session) {
        throw new ApiError(404, "Session not found");
    }

    req.log.debug(
        {
            requestId: req.id,
            sessionId: id,
        },
        "Fetched session"
    );

    res.status(200).json({ session });
});

export const joinSession = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const userId = req.user._id;
    const clerkId = req.user.clerkId;

    const existingSession = await Session.findById(id);

    if (!existingSession) {
        throw new ApiError(404, "Session not found");
    }

    if (existingSession.host.equals(userId)) {
        throw new ApiError(400, "Host cannot join their own session");
    }

    if (existingSession.status !== "active") {
        throw new ApiError(400, "Session has ended");
    }

    const session = await Session.findOneAndUpdate(
        {
            _id: id,
            participant: null,
            status: "active",
        },
        {
            participant: userId,
        },
        {
            new: true,
        }
    );

    if (!session) {
        throw new ApiError(409, "Session is already full");
    }

    req.log.info(
        {
            requestId: req.id,
            sessionId: id,
            participantId: userId,
            clerkId,
        },
        "Joined session"
    );

    await cache.del(CACHE_KEYS.ACTIVE_SESSIONS);

    const channel = chatClient.channel("messaging", session.callId);
    await channel.addMembers([clerkId]);

    res.status(200).json({ session });
});

export const endSession = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const userId = req.user._id;

    const session = await Session.findById(id);

    if (!session) {
        throw new ApiError(404, "Session not found");
    }

    // check if user is the host
    if (session.host.toString() !== userId.toString()) {
        throw new ApiError(403, "Only the host can end the session");
    }

    // check if session is already completed
    if (session.status === "completed") {
        throw new ApiError(400, "Session is already completed");
    }

    // delete stream video call
    const call = streamClient.video.call("default", session.callId);
    await call.delete({ hard: true });

    // delete stream chat channel
    const channel = chatClient.channel("messaging", session.callId);
    await channel.delete();

    session.status = "completed";
    await session.save();

    req.log.info(
        {
            requestId: req.id,
            sessionId: id,
            hostId: userId,
            callId: session.callId,
        },
        "Ended session"
    );

    await cache.del(CACHE_KEYS.ACTIVE_SESSIONS);

    res.status(200).json({ session, message: "Session ended successfully" });
});
