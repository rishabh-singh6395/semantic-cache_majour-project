import { validateCachedAnswer } from "./cache-validator.js";
import client from "./src/redis.js";
import { generateEmbedding } from "./src/index.js";
import { hasConceptMismatch } from "./src/validation.js";
import { generateAnswer } from "./src/llm.js";
import { acquireLock, releaseLock } from "./src/lock.js";

const CACHE_TTL_SECONDS = 86400;
const LOCK_TTL_SECONDS = 60;
const LOCK_WAIT_INTERVAL_MS = 500;
const MAX_LOCK_WAIT_MS = 15000;

function toFloat32Buffer(embedding) {
    const float32Array = new Float32Array(embedding);

    return Buffer.from(float32Array.buffer);
}


async function generateAndCacheAnswer(question, embeddingBuffer) {

    console.log("Generating a fresh answer using Groq...");

    const answer = await generateAnswer(question);

    const cacheKey = `cache:${Date.now()}`;

    await client.hSet(cacheKey, {
        question,
        answer,
        embedding: embeddingBuffer
    });

    await client.expire(cacheKey, CACHE_TTL_SECONDS);

    console.log("Cache expiration set to 24 hours.");

    console.log("Fresh answer generated successfully!");
    console.log("Answer:", answer);
    console.log("Answer stored in Redis:", cacheKey);

    return answer;
}




async function findSimilarQuestion(queryBuffer) {
    const results = await client.sendCommand([
        "FT.SEARCH",
        "idx:semantic_cache",
        "*=>[KNN 5 @embedding $BLOB AS distance]",
        "PARAMS",
        "2",
        "BLOB",
        queryBuffer,
        "RETURN",
        "3",
        "question",
        "answer",
        "distance",
        "SORTBY",
        "distance",
        "DIALECT",
        "2"
    ]);

    return results;
}



const SIMILARITY_THRESHOLD = 0.85;





async function getValidCachedAnswer(
    question,
    queryBuffer,
    checkedCandidateIds
) {
    const results = await findSimilarQuestion(queryBuffer);
    const candidates = results.results ?? [];

    console.log("Total candidates returned:", candidates.length);

    for (const candidate of candidates) {
        const cachedQuestion = candidate.extra_attributes.question;
        const cachedAnswer = candidate.extra_attributes.answer;
        const candidateId = candidate.id;

        const distance = Number(candidate.extra_attributes.distance);
        const similarity = 1 - distance;

        console.log("Checking candidate:", cachedQuestion);
        console.log("Similarity:", similarity);

        // Stage 1: Similarity filtering
        if (similarity < SIMILARITY_THRESHOLD) {
            continue;
        }

        // Avoid validating the same Redis record repeatedly.
        if (checkedCandidateIds.has(candidateId)) {
            console.log("Candidate already validated. Skipping.");
            continue;
        }

        // Mark it before making the API call.
        checkedCandidateIds.add(candidateId);

        // Stage 2: AI validation
        console.log("AI validation started...");

        let validation;

        try {
            validation = await validateCachedAnswer(
                question,
                cachedQuestion,
                cachedAnswer
            );
        } catch (error) {
            console.error("AI validation failed:", error.message);

            // Fail closed: never use an unvalidated cached answer.
            return null;
        }

        console.log("AI validation:", validation);

        if (!validation.valid) {
            console.log("CACHE REJECTED:", validation.reason);
            continue;
        }

        console.log("AI VALIDATION PASSED!");
        return cachedAnswer;
    }

    return null;
}







export async function getOrGenerateAnswer(question) {
    const embedding = await generateEmbedding(question);
    const queryBuffer = toFloat32Buffer(embedding);
    const checkedCandidateIds = new Set();

    console.log("Embedding dimensions:", embedding.length);
    console.log("Buffer size:", queryBuffer.length);

    const lockKey = `lock:${question.toLowerCase().trim()}`;

    // First cache check
    const cachedAnswer = await getValidCachedAnswer(
    question,
    queryBuffer,
    checkedCandidateIds
);

    if (cachedAnswer !== null) {
    console.log("CACHE HIT!");

    return {
        answer: cachedAnswer,
        cacheStatus: "HIT"
    };
}

    console.log("CACHE MISS: Trying to acquire lock...");
    const token = await acquireLock(lockKey, LOCK_TTL_SECONDS);

    if (token) {
        console.log("LOCK ACQUIRED!");

        try {
            // Check again because another request may have populated the cache.
            const answerAfterLock = await getValidCachedAnswer(
                question,
                queryBuffer,
                checkedCandidateIds
            );

            if (answerAfterLock !== null) {
                console.log("CACHE HIT AFTER LOCK ACQUISITION!");

                return {
                    answer: answerAfterLock,
                    cacheStatus: "HIT_AFTER_LOCK"
                };
            }

            console.log("Generating fresh answer...");

            const answer = await generateAndCacheAnswer(
                question,
                queryBuffer
            );

            return {
                answer,
                cacheStatus: "MISS"
            };

        } finally {
            try {
                const released = await releaseLock(lockKey, token);
                console.log("Lock released:", released);
            } catch (error) {
                console.error("Failed to release lock:", error.message);
            }
        }
    }

    console.log("Another request owns the lock. Waiting...");

    const startTime = Date.now();

    while (Date.now() - startTime < MAX_LOCK_WAIT_MS) {
        await new Promise(resolve =>
            setTimeout(resolve, LOCK_WAIT_INTERVAL_MS)
        );

        const answer = await getValidCachedAnswer(
            question,
            queryBuffer,
            checkedCandidateIds
        );

        if (answer !== null) {
            console.log("CACHE HIT AFTER WAITING!");

            return {
                answer,
                cacheStatus: "HIT_AFTER_WAITING"
            };
        }
    }

    throw new Error(
        "Timed out waiting for another request to populate the cache."
    );
}
