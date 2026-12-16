
import Dashboard from "./Dashboard.jsx";
import { useState } from "react";
import ReactMarkdown from "react-markdown";
import { apiRequest } from "./api.js";
import "./App.css";

function App() {
    const [question, setQuestion] = useState("");
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [activeTab, setActiveTab] = useState("playground");

    async function handleSubmit(event) {
        event.preventDefault();

        const trimmedQuestion = question.trim();

        if (!trimmedQuestion || loading) return;

        setMessages((previous) => [
            ...previous,
            {
                role: "user",
                content: trimmedQuestion
            }
        ]);

        setQuestion("");
        setError("");
        setLoading(true);

        try {
            const data = await apiRequest("/api/ask", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    question: trimmedQuestion
                })
            });

            if (typeof data.answer !== "string" || !data.answer.trim()) {
                throw new Error("The API response is missing an answer.");
            }

            setMessages((previous) => [
                ...previous,
                {
                    role: "assistant",
                    content: data.answer,
                    cacheStatus: data.cacheStatus
                }
            ]);

        } catch (error) {
            setError(error.message);

        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="app">
            <div className="app-frame">

                <header className="header">
                    <div className="brand">
                        <div className="brand-icon">S</div>
                        <div>
                            <h1>Semantic Cache</h1>
                            <p>AI answers, intelligently cached</p>
                        </div>
                    </div>

                    <nav className="navigation" aria-label="Main navigation">
                        <button
                            className={activeTab === "dashboard" ? "active" : ""}
                            onClick={() => setActiveTab("dashboard")}
                        >
                            Dashboard
                        </button>

                        <button
                            className={activeTab === "playground" ? "active" : ""}
                            onClick={() => setActiveTab("playground")}
                        >
                            API Playground
                        </button>
                    </nav>

                    <div className="status">
                        <span className="status-dot"></span>
                        Redis powered
                    </div>
                </header>

                {activeTab === "dashboard" ? (
                    <Dashboard />
                ) : (
                    <main className="main">

                        <section className="welcome">
                            <span className="eyebrow">
                                Your AI, with a memory
                            </span>

                            <h2>Ask anything technical.</h2>

                            <p>
                                Get AI-powered answers with semantic caching
                                to make repeated questions faster.
                            </p>
                        </section>

                        <section className="chat">

                            {messages.length === 0 && (
                                <div className="empty-state">
                                    <div className="empty-icon">✦</div>
                                    <h3>What would you like to learn?</h3>
                                    <p>Ask a question to get started.</p>
                                </div>
                            )}

                            {messages.map((message, index) => (
                                <div
                                    className={`message ${message.role}`}
                                    key={index}
                                >
                                    <div className="message-label">
                                        {message.role === "user"
                                            ? "You"
                                            : "AI Assistant"}
                                    </div>

                                    {message.role === "assistant" && (
                                        <div className="cache-status">
                                            {message.cacheStatus === "HIT" ? (
                                                <span className="hit">
                                                    Redis Cache HIT
                                                </span>
                                            ) : (
                                                <span className="miss">
                                                    {message.cacheStatus === "MISS"
                                                        ? "Cache MISS · Fresh answer"
                                                        : message.cacheStatus}
                                                </span>
                                            )}
                                        </div>
                                    )}

                                    <div className="message-content">
                                        {message.role === "assistant" ? (
                                            <ReactMarkdown>
                                                {message.content}
                                            </ReactMarkdown>
                                        ) : (
                                            message.content
                                        )}
                                    </div>
                                </div>
                            ))}

                            {loading && (
                                <div className="loading">
                                    <span></span>
                                    <span></span>
                                    <span></span>
                                    <p>Thinking...</p>
                                </div>
                            )}

                            {error && (
                                <div className="error">
                                    {error}
                                </div>
                            )}

                        </section>

                        <form
                            className="input-area"
                            onSubmit={handleSubmit}
                        >
                            <input
                                type="text"
                                placeholder="Ask your technical question..."
                                value={question}
                                onChange={(event) =>
                                    setQuestion(event.target.value)
                                }
                                disabled={loading}
                            />

                            <button
                                type="submit"
                                disabled={loading || !question.trim()}
                            >
                                {loading ? "Sending..." : "Send ↑"}
                            </button>
                        </form>

                        <p className="footer-note">
                            Powered by MPNet · Redis · Groq
                        </p>

                    </main>
                )}

            </div>
        </div>
    );
}

export default App;
