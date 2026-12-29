# Building and Running Your Application with Docker

## Build and Run Standalone Container

```bash
docker build -t course-api .
docker run -p 5000:5000 --env-file .env course-api
```

Then visit:
- `http://localhost:5000/api/health`
- `http://localhost:5000`

> Note: If connecting from inside a container to MongoDB running on your laptop, use `host.docker.internal` instead of `localhost` in `MONGO_URI` (or use MongoDB Atlas).

## Run Backend + MongoDB Together with Docker Compose

```bash
docker compose up --build
```

Stop and remove containers:
```bash
docker compose down
```
