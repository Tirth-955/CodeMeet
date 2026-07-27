import { chatClient } from "../lib/stream.js";
import { asyncHandler } from "../middlewares/asyncHandler.js";

export const getStreamToken = asyncHandler(async (req, res) => {
    // used clerkId for Stream (not mongodb _id) => it should match the id we have in the stream dashboard
    const token = chatClient.createToken(req.user.clerkId);

    req.log.debug(
        {
            requestId: req.id,
            clerkId: req.user.clerkId
        },
        "Generated Stream token"
    );

    res.status(200).json({
        token,
        userId: req.user.clerkId,
        userName: req.user.name,
        userImage: req.user.image,
    });
});