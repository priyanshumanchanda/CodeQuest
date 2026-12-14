# CodeQuest

CodeQuest is an algorithm-practice app with a React/Vite frontend and an Express/MongoDB backend. The applications live in separate `frontend/` and `backend/` folders.

## Project structure

- `frontend/`: React UI, Vite, Tailwind CSS, and Monaco Editor
- `backend/`: Express API, Mongoose models, authentication, and progress storage
- `.env`: local backend configuration, kept at the repository root

## Setup

1. Install workspace dependencies from the repository root:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env` and configure `MONGODB_URI` and `JWT_SECRET`. The secret must be at least 32 characters long. `JUDGE0_API_URL` defaults to the public Judge0 CE endpoint; for a managed Judge0 endpoint, set its URL and optional `JUDGE0_API_KEY` / `JUDGE0_API_HOST`.

3. Start MongoDB, then run both applications from the repository root:

   ```bash
   npm run dev
   ```

   The frontend waits for the backend health endpoint before starting. Open `http://localhost:5173/`.

## Run applications separately

Run either command from the repository root:

```bash
npm run dev:backend
npm run dev:frontend
```

The backend listens on port `4000`. The frontend runs on port `5173` and proxies `/api` requests to the backend.

For production, build the frontend with `npm run build` and start the API with `npm run start:backend`.

## Production deployment

The repository includes a Render Blueprint (`render.yaml`) for the Express API and Vercel configuration (`vercel.json`) for the Vite frontend. Connect the GitHub repository to each platform and deploy the API first.

Configure these backend environment variables in Render:

- `MONGODB_URI`: MongoDB Atlas connection string (allow the Render service to connect in the Atlas network access rules).
- `JWT_SECRET`: generated automatically by the Render Blueprint; keep it private.
- `CLIENT_ORIGIN`: the exact deployed Vercel origin, such as `https://your-project.vercel.app` (no trailing slash).
- `JUDGE0_API_URL`: defaults to the public Judge0 CE endpoint. Set `JUDGE0_API_KEY` and optionally `JUDGE0_API_HOST` only when using a managed Judge0 service.

Configure `VITE_API_BASE_URL` in the Vercel project to the deployed Render API origin, such as `https://codequest-api.onrender.com` (no trailing slash), then redeploy the frontend. The frontend and API use credentialed cross-origin requests; the API's production session cookie is secure and cross-site compatible. Never commit production credentials or `.env` files.

For Vercel, keep the project root at the repository root so the npm workspace lockfile is used. For Render, deploy the repository root so `npm ci` installs the backend workspace dependencies. Render injects the API `PORT` at runtime.

## Features

- MongoDB-backed signup, login, profiles, complete code submission history (including rejected attempts), test-case results, and solved-problem progress
- Bcrypt password hashes and HTTP-only session cookies
- Curated data-structures and algorithms problem catalog with filters
- Java and C++ code editor
- Java and C++ LeetCode-style function execution through Judge0, with example tests on Run and additional server-side validation tests on Submit
- Dashboard, study plan, and a global submission history with status, language, problem, difficulty, and date filters

Run and Submit compile the selected problem's function snippet with a generated language-specific harness. Run checks the visible example cases; Submit also checks server-side cases and records the real result. Judge0 receives the generated harness and solution code.

No demo users or default passwords are created. Create an account through the signup page.
