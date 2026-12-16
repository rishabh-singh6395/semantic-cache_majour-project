import { recordRequest, getAnalytics } from "./analytics.js";
import express from "express";
import { getOrGenerateAnswer } from "./redis-search.js";

const app = express();
const PORT = 3000;

// Middleware: parse incoming JSON request bodies
app.use((req, res, next) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");

    if (req.method === "OPTIONS") {
        return res.sendStatus(204);
    }

    next();
});

app.use(express.json());

// Test route
app.get("/", (req, res) => {
    res.send("Semantic Cache API is running!");
});


// Ask endpoint 

app.post("/api/ask", async (req, res) => {
    const startTime = Date.now();

    try {
        const { question } = req.body;

        if (!question || typeof question !== "string" || !question.trim()) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid question."
            });
        }

        const result = await getOrGenerateAnswer(question.trim());

        const latencyMs = Date.now() - startTime;

        // Convert all successful cache-hit variants into HIT.
        const outcome = result.cacheStatus.startsWith("HIT")
            ? "HIT"
            : "MISS";

        try {
            await recordRequest(outcome, latencyMs);
        } catch (analyticsError) {
            console.error("Analytics tracking failed:", analyticsError.message);
        }

        return res.status(200).json({
            success: true,
            question: question.trim(),
            answer: result.answer,
            cacheStatus: result.cacheStatus,
            latencyMs
        });

    } catch (error) {
        console.error("API Error:", error);

        try {
            await recordRequest("FAILED", Date.now() - startTime);
        } catch (analyticsError) {
            console.error("Analytics tracking failed:", analyticsError.message);
        }

        return res.status(500).json({
            success: false,
            message: "Something went wrong while processing your question."
        });
    }
});



app.get("/api/stats", async (req, res) => {
    try {
        const stats = await getAnalytics();

        return res.status(200).json({
            success: true,
            stats
        });

    } catch (error) {
        console.error("Analytics API Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve analytics."
        });
    }
});


// Start server
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
