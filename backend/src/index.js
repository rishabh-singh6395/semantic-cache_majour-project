import { pipeline, env } from "@huggingface/transformers";

env.cacheDir = "/tmp/huggingface-cache";

const extractor = await pipeline(
    "feature-extraction",
    "Xenova/all-mpnet-base-v2"
);

console.log("MPNet model loaded successfully!");

export async function generateEmbedding(text) {
    const output = await extractor(text, {
        pooling: "mean",
        normalize: true
    });

    return Array.from(output.data);
}
