const configuredApiUrl = (import.meta.env.VITE_API_URL || "")
    .trim()
    .replace(/\/+$/, "");
const apiBaseUrl = configuredApiUrl.replace(/\/api$/i, "");

export async function apiRequest(path, options) {
    if (import.meta.env.PROD && !apiBaseUrl) {
        throw new Error(
            "The API URL is not configured. Set VITE_API_URL in Vercel to your deployed backend's public URL, then redeploy."
        );
    }

    let response;
    const requestUrl = `${apiBaseUrl}${path}`;

    try {
        response = await fetch(requestUrl, options);
    } catch {
        throw new Error(
            "Could not connect to the API. Check VITE_API_URL and the backend CORS configuration."
        );
    }

    const body = await response.text();
    let data;

    try {
        data = JSON.parse(body);
    } catch {
        const detail = body.trim().replace(/\s+/g, " ").slice(0, 160);
        const reason = detail
            ? ` Response: ${detail}`
            : "";

        if (!response.ok) {
            throw new Error(
                `API endpoint ${response.url || requestUrl} returned HTTP ${response.status}.${reason}`
            );
        }

        throw new Error(
            `API endpoint ${response.url || requestUrl} returned a non-JSON response.${reason}`
        );
    }

    if (!response.ok) {
        throw new Error(
            data.message ||
            `API endpoint ${response.url || requestUrl} returned HTTP ${response.status}.`
        );
    }

    return data;
}
