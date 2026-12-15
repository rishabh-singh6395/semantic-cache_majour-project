import { generateAnswer } from "./llm.js";

const question = "What is a binary search tree?";

const answer = await generateAnswer(question);

console.log("Question:", question);
console.log("Generated Answer:", answer);