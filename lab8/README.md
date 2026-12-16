# Lab 8 — Mini-Twitter REST API (Node.js & Express)

Implements the **mini-twitter** REST API using Express.js with in-memory JavaScript arrays and objects for storage, plus a simple interactive frontend served at `/`.

## Setup & Run

```bash
cd lab8
npm install
npm start
```

The server starts on `http://localhost:3000`.

## Endpoints

| Method | Path | Description | Request Body |
| --- | --- | --- | --- |
| `GET` | `/posts` | Get all posts | — |
| `GET` | `/posts/:id` | Get a single post by ID | — |
| `POST` | `/posts` | Create a new post | `{"name": "...", "content": "..."}` (or `title`) |
| `PUT` | `/posts/:id` | Update a post by ID | `{"name": "...", "content": "..."}` (or `title`) |
| `DELETE` | `/posts/:id` | Delete a post and its comments | — |
| `GET` | `/posts/:id/comments` | Get comments for a post | — |
| `POST` | `/posts/:id/comments` | Add a comment to a post | `{"comment": "..."}` |

## Example `curl` Tests

```bash
# List all posts
curl http://localhost:3000/posts

# Get post #1
curl http://localhost:3000/posts/1

# Create a post
curl -X POST http://localhost:3000/posts \
  -H "Content-Type: application/json" \
  -d '{"name": "New Post", "content": "Hello from Express!"}'

# Update post #1
curl -X PUT http://localhost:3000/posts/1 \
  -H "Content-Type: application/json" \
  -d '{"name": "Updated Title", "content": "Updated content"}'

# Get comments for post #1
curl http://localhost:3000/posts/1/comments

# Add a comment to post #1
curl -X POST http://localhost:3000/posts/1/comments \
  -H "Content-Type: application/json" \
  -d '{"comment": "Nice post!"}'

# Delete post #2
curl -X DELETE http://localhost:3000/posts/2
```
