
import "dotenv/config";
import { validateCachedAnswer } from "../../cache-validator.js";

const result = await validateCachedAnswer(
    "What are the advantages of React?",
    "What is React?",
    "React is a JavaScript library used to build user interfaces."
);

console.log("AI Validation Result:", result);
