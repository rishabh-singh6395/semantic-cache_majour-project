const apiBaseUrl = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");

export async function apiRequest(path, options) {
    let response;

    try {
        response = await fetch(`${apiBaseUrl}${path}`, options);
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
        if (body.trimStart().startsWith("<")) {
            throw new Error(
                "The API returned an HTML page instead of JSON. Set VITE_API_URL to your deployed backend URL and redeploy."
            );
        }

        throw new Error(`The API returned an invalid response (HTTP ${response.status}).`);
    }

    if (!response.ok) {
        throw new Error(data.message || `The API request failed (HTTP ${response.status}).`);
    }

    return data;
}
