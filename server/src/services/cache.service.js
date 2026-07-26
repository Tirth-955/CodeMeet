import { redis } from "../lib/redis.js";

class CacheService {
    async get(key) {
        return await redis.get(key);
    }

    async set(key, value, ttl = 30) {
        await redis.set(key, value, {
            ex: ttl,
        });
    }

    async del(key) {
        await redis.del(key);
    }

    async getOrSet(key, ttl, callback) {
        // Check cache first
        const cachedData = await this.get(key);

        if (cachedData) {
            // console.log(`Cache HIT: ${key}`);
            return cachedData;
        }

        // console.log(`Cache MISS: ${key}`);

        // Fetch fresh data
        const freshData = await callback();

        // Store in Redis
        await this.set(key, freshData, ttl);

        return freshData;
    }
}

export const cache = new CacheService();