
import client from "./redis.js";
import { acquireLock, releaseLock } from "./lock.js";

const lockKey = "lock:node-test";

try {
    console.log("Request A trying to acquire lock...");

    const tokenA = await acquireLock(lockKey, 30);

    console.log("Request A:", tokenA ? "LOCK ACQUIRED" : "LOCK DENIED");

    console.log("Request B trying to acquire lock...");

    const tokenB = await acquireLock(lockKey, 30);

    console.log("Request B:", tokenB ? "LOCK ACQUIRED" : "LOCK DENIED");

    if (tokenA) {
        const released = await releaseLock(lockKey, tokenA);
        console.log("Request A released lock:", released);
    }

    console.log("Request B trying again...");

    const tokenB2 = await acquireLock(lockKey, 30);

    console.log("Request B:", tokenB2 ? "LOCK ACQUIRED" : "LOCK DENIED");

    if (tokenB2) {
        await releaseLock(lockKey, tokenB2);
    }

} finally {
    await client.quit();
}
