// Graceful degradation: Redis failures fall back to MongoDB source
// and are logged at warn level for observability — never silently swallowed.
import { redis } from "../lib/redis.js";
import { logger } from "../lib/logger.js";

const cacheLogger = logger.child({
    service: "cache",
});

class CacheService {
    async get(key) {
        try {
            return await redis.get(key);
        } catch (err) {
            cacheLogger.warn({ err, key, op: "get" }, "cache get failed, falling back to source");
            return null;
        }
    }

    async set(key, value, ttl = 30) {
        try {
            await redis.set(key, value, {
                ex: ttl,
            });
        } catch (err) {
            cacheLogger.warn(
                { err, key, op: "set" },
                "cache set failed, continuing without caching"
            );
        }
    }

    async del(key) {
        try {
            await redis.del(key);
        } catch (err) {
            cacheLogger.warn(
                { err, key, op: "del" },
                "cache del failed, stale entries may persist until TTL"
            );
        }
    }

    async getOrSet(key, ttl, callback) {
        // Check cache first
        const cachedData = await this.get(key);

        if (cachedData) {
            // console.log(`Cache HIT: ${key}`);
            cacheLogger.info({ cacheKey: key }, "Cache hit");
            return cachedData;
        }

        // console.log(`Cache MISS: ${key}`);
        cacheLogger.info({ cacheKey: key }, "Cache miss");

        // Fetch fresh data
        const freshData = await callback();

        // Store in Redis
        await this.set(key, freshData, ttl);

        return freshData;
    }
}

export const cache = new CacheService();
