import client from "./redis.js";
import { randomUUID } from "node:crypto";

// Acquire a lock for a particular operation.
export async function acquireLock(lockKey, ttlSeconds = 30) {
    const token = randomUUID();

    const result = await client.set(lockKey, token, {
        NX: true,
        EX: ttlSeconds
    });

    if (result === "OK") {
        return token;
    }

    return null;
}

// Release the lock only if this request owns it.
export async function releaseLock(lockKey, token) {
    const script = `
        if redis.call("GET", KEYS[1]) == ARGV[1] then
            return redis.call("DEL", KEYS[1])
        else
            return 0
        end
    `;

    const result = await client.sendCommand([
        "EVAL",
        script,
        "1",
        lockKey,
        token
    ]);

    return Number(result) === 1;
}
