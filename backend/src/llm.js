import "dotenv/config";
import Groq from "groq-sdk";

if (!process.env.GROQ_API_KEY) {
    throw new Error("GROQ_API_KEY is missing from .env file");
}

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY
});


export async function generateAnswer(question) {

    const completion = await groq.chat.completions.create({
        messages: [
            {
                role: "system",
                content: "You are a helpful technical assistant. Give accurate and clear answers."
            },
            {
                role: "user",
                content: question
            }
        ],
        model: "openai/gpt-oss-120b"
    });

    const answer = completion.choices[0]?.message?.content;

    if (!answer) {
        throw new Error("Groq returned an empty answer");
    }

    return answer;
}