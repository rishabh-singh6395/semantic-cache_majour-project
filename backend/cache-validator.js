import "dotenv/config";
import Groq from "groq-sdk";

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY
});

export async function validateCachedAnswer(
    incomingQuestion,
    cachedQuestion,
    cachedAnswer
) {
    const completion = await groq.chat.completions.create({
        model: "openai/gpt-oss-120b",
        messages: [
            {
                role: "system",
                content: `
You are a semantic cache validator.

Your task is to determine whether an existing cached answer
can correctly and completely answer a new incoming question.

Compare:
1. The main intent of both questions.
2. Their concepts and scope.
3. Any important differences in what they ask.
4. Whether the cached answer actually answers the incoming question.

Return "valid" only when reusing the cached answer is appropriate.
If uncertain, return "invalid".

Return ONLY valid JSON in this exact format:
{
    "valid": true,
    "reason": "Brief explanation"
}
`
            },
            {
                role: "user",
                content: JSON.stringify({
                    incomingQuestion,
                    cachedQuestion,
                    cachedAnswer
                })
            }
        ],
        temperature: 0
    });

    const content = completion.choices[0]?.message?.content;

    if (!content) {
        throw new Error("AI cache validation returned an empty response");
    }

    let result;

try {
    const cleanedContent = content
        .replace(/```json/gi, "")
        .replace(/```/g, "")
        .trim();

    result = JSON.parse(cleanedContent);
} catch {
    throw new Error(
        "AI cache validator returned invalid JSON: " + content
    );
}

if (typeof result.valid !== "boolean" ||
    typeof result.reason !== "string") {
    throw new Error("AI cache validator returned an invalid structure");
}

return result;

    if (typeof result.valid !== "boolean") {
        throw new Error("Invalid response from AI cache validator");
    }

    return result;
}
