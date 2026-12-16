# React + Vite

## Deploying to Vercel

The Vite frontend does not host the Express API. Deploy `backend` as a
separate Node.js service, then set `VITE_API_URL` in the Vercel project's
Environment Variables to the backend's public URL (for example,
`https://your-backend.example.com`). The frontend accepts the origin or that
URL with a trailing `/api`. Redeploy the frontend after setting the variable.

Configure the backend service with its Redis and Groq environment variables.
The frontend sends API requests to `/api/ask` and `/api/stats` on that origin.
Locally, leaving `VITE_API_URL` unset continues to use Vite's proxy to
`http://localhost:3000`.

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.
