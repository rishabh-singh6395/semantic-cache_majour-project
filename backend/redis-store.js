import client from "./src/redis.js";
import { generateEmbedding } from "./src/index.js";

function toFloat32Buffer(embedding) {
    const float32Array = new Float32Array(embedding);
    return Buffer.from(float32Array.buffer);
}

const question = "What is a binary tree?";

const answer =
    "A binary tree is a tree data structure in which each node has at most two children.";


const embedding = await generateEmbedding(question);
const embeddingBuffer = toFloat32Buffer(embedding);

await client.hSet("cache:2", {
    question,
    answer,
    embedding: embeddingBuffer
});



console.log("Embedding dimensions:", embedding.length);
console.log("Buffer size:", embeddingBuffer.length);
console.log("Successfully stored in Redis!");

await client.quit();
