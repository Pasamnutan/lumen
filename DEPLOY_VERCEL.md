Vercel deployment notes
=======================

This repository contains a Vite + Express fullstack app (client in `client/`, server in `server/`).

Recommended approaches to deploy on Vercel:

1) Deploy frontend (recommended)
   - Host the UI on Vercel as a static site.
   - Host the backend (Express) separately (Render, Railway, Fly, or a small VM) because Vercel's serverless functions need a refactor to work smoothly with existing Express app.

   Steps:
   - Create a Vercel project and connect this Git repository.
   - Set Environment Variables in the Vercel project (e.g., `GEMINI_API_KEY`). Do NOT commit secrets to the repo.
   - Set Build Command: `npm run build` (root) or `cd client && npm run build` depending on your setup.
   - Set Output Directory: `client/dist` (common for Vite when client code lives in `client/`).

2) Fullstack on Vercel (advanced)
   - Refactor the Express API into Vercel Serverless Functions (move API handlers into `/api/` functions).
   - Alternatively convert server code into an Edge Function per endpoint.
   - This requires more changes (moving `server/routes.ts` handlers into separate files under `api/`) and is not automatic.

Environment variables
- Add `GEMINI_API_KEY` in the Vercel project settings (never commit to the repo).

Notes
- I recommend deploying the frontend on Vercel and the Express backend on a small Node host (Render/Railway). This makes integration simpler and avoids refactoring Express to serverless.
