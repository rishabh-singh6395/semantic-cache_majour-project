
import client from "./src/redis.js";

const ANALYTICS_KEY = "analytics:global";

// Record one completed API request.
export async function recordRequest(outcome, latencyMs) {
    const latency = Math.max(0, Math.round(latencyMs));

    const transaction = client.multi();

    transaction.hIncrBy(ANALYTICS_KEY, "total_requests", 1);

    if (outcome === "HIT") {
        transaction.hIncrBy(ANALYTICS_KEY, "cache_hits", 1);
        transaction.hIncrBy(ANALYTICS_KEY, "total_hit_latency_ms", latency);
        transaction.hIncrBy(ANALYTICS_KEY, "hit_count", 1);

    } else if (outcome === "MISS") {
        transaction.hIncrBy(ANALYTICS_KEY, "cache_misses", 1);
        transaction.hIncrBy(ANALYTICS_KEY, "total_miss_latency_ms", latency);
        transaction.hIncrBy(ANALYTICS_KEY, "miss_count", 1);

    } else if (outcome === "FAILED") {
        transaction.hIncrBy(ANALYTICS_KEY, "failed_requests", 1);
    } else {
        throw new Error(`Invalid analytics outcome: ${outcome}`);
    }

    await transaction.exec();
}

// Read analytics.
export async function getAnalytics() {
    const stats = await client.hGetAll(ANALYTICS_KEY);

    const totalRequests = Number(stats.total_requests || 0);
    const cacheHits = Number(stats.cache_hits || 0);
    const cacheMisses = Number(stats.cache_misses || 0);
    const failedRequests = Number(stats.failed_requests || 0);

    const hitCount = Number(stats.hit_count || 0);
    const missCount = Number(stats.miss_count || 0);

    const successfulRequests = cacheHits + cacheMisses;

    const hitRate = successfulRequests > 0
        ? (cacheHits / successfulRequests) * 100
        : 0;

    const averageHitLatency = hitCount > 0
        ? Number(stats.total_hit_latency_ms || 0) / hitCount
        : 0;

    const averageMissLatency = missCount > 0
        ? Number(stats.total_miss_latency_ms || 0) / missCount
        : 0;

    const speedup = averageHitLatency > 0
        ? averageMissLatency / averageHitLatency
        : 0;

    return {
        totalRequests,
        successfulRequests,
        cacheHits,
        cacheMisses,
        failedRequests,
        hitRate: Number(hitRate.toFixed(2)),
        averageHitLatency: Number(averageHitLatency.toFixed(2)),
        averageMissLatency: Number(averageMissLatency.toFixed(2)),
        speedup: Number(speedup.toFixed(2))
    };
}
