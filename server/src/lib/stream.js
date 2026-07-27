import { StreamChat } from "stream-chat";
import { StreamClient } from "@stream-io/node-sdk";
import { ENV } from "./env.js";
import { logger } from "./logger.js";

const apiKey = ENV.STREAM_API_KEY;
const apiSecret = ENV.STREAM_API_SECRET;

if (!apiKey || !apiSecret) {
    // console.error("STREAM_API_KEY or STREAM_API_SECRET is missing");
    logger.error("STREAM_API_KEY or STREAM_API_SECRET is missing");
}

export const chatClient = StreamChat.getInstance(apiKey, apiSecret); // will be used for chat features
export const streamClient = new StreamClient(apiKey, apiSecret); // will be used for video calls

export const upsertStreamUser = async (userData) => {
    try {
        await chatClient.upsertUser(userData);
        // console.log("Stream user upserted successfully:", userData);
        logger.info({ USER_DATA: userData }, "Stream user upserted successfully:");
    } catch (error) {
        // console.error("Error upserting Stream user:", error);
        logger.error(error, "Error upserting Stream user:");
    }
};

export const deleteStreamUser = async (userId) => {
    try {
        await chatClient.deleteUser(userId);
        // console.log("Stream user deleted successfully:", userId);
        logger.info({ USER_ID: userId }, "Stream user deleted successfully:");
    } catch (error) {
        console.error("Error deleting the Stream user:", error);
        logger.error(error, "Error deleting the Stream user:");
    }
};