# Lab 9 — Course Management API (Express.js, MongoDB & Routers)

Udemy-style Course Management REST API built with **Express.js**, **Mongoose (MongoDB)**, **Express Router**, and static file serving (`express.static`).

## Project Structure

```text
lab9/
├── server.js
├── routes/
│   └── courseRouter.js
├── models/
│   └── Course.js
├── public/
│   ├── index.html
│   ├── style.css
│   └── script.js
├── test/
│   └── api.test.js
├── .env.example
└── package.json
```

## Setup & Run

1. Install dependencies:
   ```bash
   cd lab9
   npm install
   ```

2. Configure MongoDB connection:
   Copy `.env.example` to `.env` and set `MONGO_URI` to your MongoDB Atlas connection string (or local MongoDB URI):
   ```env
   MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/courses_db
   PORT=5000
   ```

3. Start the server:
   ```bash
   npm start
   ```
   The server runs at `http://localhost:5000` (with an interactive UI at `/`).

4. Run the automated endpoint test suite:
   ```bash
   # Runs schema & Express endpoint tests with sample data (no external DB needed)
   npm test

   # Or run against your configured MONGO_URI in .env
   node test/api.test.js --live
   ```

## Course Schema (`Courses`)

| Field | Type | Required | Default |
| --- | --- | --- | --- |
| `title` | `String` | Yes | — |
| `description` | `String` | Yes | — |
| `instructorName` | `String` | Yes | — |
| `price` | `Number` (`>= 0`) | Yes | — |
| `category` | `String` | Yes | — |
| `enrolledStudents` | `Number` (`>= 0`) | No | `0` |

## Endpoints

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/courses` | Get all courses (optional `?category=` / `?instructorName=` query filters) |
| `GET` | `/courses/:id` | Get a single course by ID |
| `POST` | `/courses` | Create a new course |
| `PUT` | `/courses/:id` | Update an existing course by ID |
| `PATCH` | `/courses/:id/enroll` | Increment `enrolledStudents` by 1 |
| `DELETE` | `/courses/:id` | Delete a course by ID |

## Example `curl` Tests

```bash
# Create a course
curl -X POST http://localhost:5000/courses \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Complete Node.js & Express Bootcamp",
    "description": "Learn backend web development with Node.js, Express, and MongoDB.",
    "instructorName": "Ahmed Hassan",
    "price": 49.99,
    "category": "Web Development"
  }'

# List all courses
curl http://localhost:5000/courses

# Filter by category
curl "http://localhost:5000/courses?category=Web%20Development"

# Get a single course by ID
curl http://localhost:5000/courses/<COURSE_ID>

# Update a course
curl -X PUT http://localhost:5000/courses/<COURSE_ID> \
  -H "Content-Type: application/json" \
  -d '{"price": 39.99, "enrolledStudents": 12}'

# Enroll a student (+1)
curl -X PATCH http://localhost:5000/courses/<COURSE_ID>/enroll

# Delete a course
curl -X DELETE http://localhost:5000/courses/<COURSE_ID>
```
