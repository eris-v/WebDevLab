# Lab 10 — Docker, Railway Deployment & GitHub Actions CI/CD

Dockerized Course Management API (Express.js + MongoDB + Mongoose) prepared for **Docker**, **Docker Compose**, **Railway**, and **GitHub Actions CI/CD**.

## Project Structure

```text
WebDevLab/
├── .github/
│   └── workflows/
│       └── ci.yml          # GitHub Actions CI (npm ci, npm test, docker build)
└── lab10/
    ├── app.js              # Express app (/api/health, /courses, static frontend)
    ├── server.js           # Reads PORT & MONGO_URI, listens on 0.0.0.0
    ├── app.test.js         # Jest + Supertest test suite
    ├── Dockerfile          # Production Node 22 Alpine image
    ├── .dockerignore       # Excludes node_modules, .env, git files
    ├── compose.yaml        # Backend + MongoDB multi-container setup
    ├── models/Course.js
    ├── routes/courseRouter.js
    ├── public/             # Static frontend (index.html, style.css, script.js)
    ├── .env.example
    └── package.json
```

## 1. Run Locally & Test with Jest

```bash
cd lab10
npm install
npm test
```

To run locally with MongoDB, copy `.env.example` to `.env`, set `MONGO_URI`, and run:
```bash
npm start
```

## 2. Docker & Docker Compose

### Standalone Container (Task 1)
```bash
docker build -t course-api .
docker run -p 5000:5000 course-api
# Or pass your .env (Atlas or local MongoDB):
docker run --env-file .env -p 5000:5000 course-api
```

### Backend + MongoDB with Docker Compose (Task 2)
```bash
docker compose up --build
```
Check health at `http://localhost:5000/api/health` → `{ "status": "ok" }`.

## 3. Deploy to Railway (Tasks 4–6)

1. Push your repo to GitHub (`git push origin main`).
2. On [railway.com](https://railway.com), click **New Project → Deploy from GitHub repo** and select `WebDevLab`.
3. Open the service → **Settings → Source → Root Directory** → set to `/lab10`.
4. Add MongoDB:
   - **Option A (Railway MongoDB):** Click **+ New → Database → MongoDB**, then in your backend service **Variables**, add:
     ```text
     MONGO_URI=${{MongoDB.MONGO_URL}}
     ```
   - **Option B (MongoDB Atlas):** Add `MONGO_URI` with your Atlas connection string and allow `0.0.0.0/0` in Atlas **Network Access**.
5. Open backend service → **Settings → Networking → Generate Domain** (enter port `5000` if prompted).
6. Verify `https://<your-domain>.up.railway.app/api/health` returns `{ "status": "ok" }`.
7. **Enable Wait for CI:** Open backend service → **Settings → Wait for CI** → toggle **ON**.
8. **Verify CI Gate (Task 6):**
   - Temporarily break the assertion in `lab10/app.test.js` (e.g., expect `500` instead of `200`), commit & push → confirm GitHub Actions fails (red ✗) and Railway skips the deploy.
   - Restore the test, commit & push → confirm GitHub Actions passes (green ✓) and Railway deploys automatically.
