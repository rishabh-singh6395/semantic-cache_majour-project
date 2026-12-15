
import { hasConceptMismatch } from "../src/validation.js";

const cachedQuestion = "What is a binary tree?";

const newQuestion = "What is a binary search tree?";

const mismatch = hasConceptMismatch(
    cachedQuestion,
    newQuestion
);

console.log("Concept mismatch:", mismatch);
