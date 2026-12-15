
import { useEffect, useState } from "react";

function Dashboard() {
    const [stats, setStats] = useState(null);
    const [error, setError] = useState("");

    async function fetchStats() {
        try {
            const response = await fetch("/api/stats");
            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error("Unable to load analytics");
            }

            setStats(data.stats);
            setError("");
        } catch (err) {
            setError(err.message);
        }
    }

    useEffect(() => {
        fetchStats();

        const interval = setInterval(fetchStats, 5000);

        return () => clearInterval(interval);
    }, []);

    if (error) {
        return <p>{error}</p>;
    }

    if (!stats) {
        return <p>Loading analytics...</p>;
    }

    return (
        <section className="dashboard">
            <h2>Cache Analytics</h2>

            <div className="stats-grid">
                <div className="stat-card">
                    <p>Total Requests</p>
                    <h3>{stats.totalRequests}</h3>
                </div>

                <div className="stat-card">
                    <p>Cache Hit Rate</p>
                    <h3>{stats.hitRate}%</h3>
                </div>

                <div className="stat-card">
                    <p>Cache Hits</p>
                    <h3>{stats.cacheHits}</h3>
                </div>

                <div className="stat-card">
                    <p>Cache Misses</p>
                    <h3>{stats.cacheMisses}</h3>
                </div>

                <div className="stat-card">
                    <p>Average Hit Latency</p>
                    <h3>{stats.averageHitLatency} ms</h3>
                </div>

                <div className="stat-card">
                    <p>Average Miss Latency</p>
                    <h3>{stats.averageMissLatency} ms</h3>
                </div>

                <div className="stat-card">
                    <p>Speedup</p>
                    <h3>{stats.speedup}x</h3>
                </div>

                <div className="stat-card">
                    <p>Failed Requests</p>
                    <h3>{stats.failedRequests}</h3>
                </div>
            </div>
        </section>
    );
}

export default Dashboard;
