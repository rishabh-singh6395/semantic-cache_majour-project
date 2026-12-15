
import client from "./redis.js";

await client.set("message", "Hello Redis!");

const result = await client.get("message");

console.log("Redis response:", result);

await client.quit();
