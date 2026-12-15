
import client from "./redis.js";
import { recordRequest, getAnalytics } from "./analytics.js";

try {
    await recordRequest("HIT", 100);
    await recordRequest("MISS", 500);
    await recordRequest("HIT", 120);

    const stats = await getAnalytics();

    console.log("Analytics:", stats);

} finally {
    await client.quit();
}
