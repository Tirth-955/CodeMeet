import { StreamChat } from "stream-chat";
import { StreamClient } from "@stream-io/node-sdk";
import { ENV } from "./env.js";
import { logger } from "./logger.js";

const apiKey = ENV.STREAM_API_KEY;
const apiSecret = ENV.STREAM_API_SECRET;

if (!apiKey || !apiSecret) {
    logger.error("STREAM_API_KEY or STREAM_API_SECRET is missing");
}

export const chatClient = StreamChat.getInstance(apiKey, apiSecret); // will be used for chat features
export const streamClient = new StreamClient(apiKey, apiSecret); // will be used for video calls

export const upsertStreamUser = async (userData) => {
    try {
        await chatClient.upsertUser(userData);
        logger.info({ userId: userData?.id }, "Stream user upserted successfully");
    } catch (error) {
        logger.error({ err: error, userId: userData?.id }, "Error upserting Stream user");
    }
};

export const deleteStreamUser = async (userId) => {
    try {
        await chatClient.deleteUser(userId);
        logger.info({ userId }, "Stream user deleted successfully");
    } catch (error) {
        logger.error({ err: error, userId }, "Error deleting the Stream user");
    }
};