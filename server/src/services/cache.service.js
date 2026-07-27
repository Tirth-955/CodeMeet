import { redis } from "../lib/redis.js";
import { logger } from "../lib/logger.js";

const cacheLogger = logger.child({
    service: "cache",
});

class CacheService {
    async get(key) {
        try {
            return await redis.get(key);
        } catch (error) {
            // console.error("Redis GET Error:", error.message);
            logger.error(error.message, "Redis GET Error:");
            return null;
        }
    }

    async set(key, value, ttl = 30) {
        try {
            await redis.set(key, value, {
                ex: ttl,
            });
        } catch (error) {
            // console.error("Redis SET Error:", error.message);
            logger.error(error.message, "Redis SET Error:");
        }
    }

    async del(key) {
        try {
            await redis.del(key);
        } catch (error) {
            // console.error("Redis DEL Error:", error.message);
            logger.error(error.message, "Redis DEL Error:");
        }
    }

    async getOrSet(key, ttl, callback) {
        // Check cache first
        const cachedData = await this.get(key);

        if (cachedData) {
            // console.log(`Cache HIT: ${key}`);
            cacheLogger.info({ cacheKey: key, }, "Cache hit");
            return cachedData;
        }

        // console.log(`Cache MISS: ${key}`);
        cacheLogger.info({ cacheKey: key, }, "Cache miss");

        // Fetch fresh data
        const freshData = await callback();

        // Store in Redis
        await this.set(key, freshData, ttl);

        return freshData;
    }
}

export const cache = new CacheService();