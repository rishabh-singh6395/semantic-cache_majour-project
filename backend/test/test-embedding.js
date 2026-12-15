import { generateEmbedding } from "../index.js";

const question = "What is machine learning?";

const embedding = await generateEmbedding(question);

console.log("Embedding dimensions:", embedding.length);
console.log("First 5 values:", embedding.slice(0, 5));