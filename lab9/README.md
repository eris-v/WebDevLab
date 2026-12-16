# Lab 9 — Course Management API (Express.js, MongoDB & Routers)

A Udemy-style Course Management REST API built with **Express.js**, **Express Router**, and **Mongoose (MongoDB)**.

## Project Structure

```text
lab9/
├── server.js
├── routes/
│   └── courseRouter.js
├── models/
│   └── Course.js
├── .env.example
└── package.json
```

## Course Schema (`Courses`)

- `title` (`String`, required)
- `description` (`String`, required)
- `instructorName` (`String`, required)
- `price` (`Number`, required, `>= 0`)
- `category` (`String`, required — e.g., `Web Development`, `Design`, `Marketing`)
- `enrolledStudents` (`Number`, default `0`, `>= 0`)

## Setup & Run

1. Install dependencies:
   ```bash
   cd lab9
   npm install
   ```
2. Create a `.env` file from `.env.example` and paste your MongoDB Atlas (or local MongoDB) connection string:
   ```bash
   cp .env.example .env
   ```
3. Start the server:
   ```bash
   npm start
   ```
   The server runs on `http://localhost:5000` (or the `PORT` set in `.env`).

## Endpoints

| Method | Path | Description |
| --- | --- | --- |
| `POST` | `/courses` | Create a new course |
| `GET` | `/courses` | Get all courses (optional `?category=...` filter) |
| `GET` | `/courses/:id` | Get a single course by ID |
| `PUT` | `/courses/:id` | Update a course by ID |
| `DELETE` | `/courses/:id` | Delete a course by ID |

## Sample `curl` Requests

```bash
# 1. Create a course (enrolledStudents defaults to 0)
curl -X POST http://localhost:5000/courses \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Complete Node.js & Express Bootcamp",
    "description": "Build scalable REST APIs with Node.js, Express, and MongoDB.",
    "instructorName": "Jane Doe",
    "price": 49.99,
    "category": "Web Development"
  }'

# 2. Get all courses
curl http://localhost:5000/courses

# 3. Filter courses by category
curl "http://localhost:5000/courses?category=Web%20Development"

# 4. Get a single course by ID
curl http://localhost:5000/courses/<COURSE_ID>

# 5. Update a course
curl -X PUT http://localhost:5000/courses/<COURSE_ID> \
  -H "Content-Type: application/json" \
  -d '{
    "price": 39.99,
    "enrolledStudents": 15
  }'

# 6. Delete a course
curl -X DELETE http://localhost:5000/courses/<COURSE_ID>
```
