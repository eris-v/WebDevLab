const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware to parse incoming JSON request bodies
app.use(express.json());

// In-memory storage using JavaScript arrays and objects
const posts = [
  {
    id: 1,
    name: "Hello",
    content: "I am making a rest api",
  },
  {
    id: 2,
    name: "Hi",
    content: "I am creating a web application",
  },
];

// Comments grouped by post ID
const commentsByPostId = {
  1: [
    { comment: "This is a great start!" },
    { comment: "Keep up the good work!" },
  ],
  2: [],
};

let nextId = 3;

// Serve the interactive frontend page at "/"
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "lab8.html"));
});

// 1. GET /posts - Retrieve all posts
app.get("/posts", (req, res) => {
  res.status(200).json(posts);
});

// 2. GET /posts/:id - Retrieve a single post by ID
app.get("/posts/:id", (req, res) => {
  const id = Number(req.params.id);
  const post = posts.find((p) => p.id === id);

  if (!post) {
    return res.status(404).json({ error: "Post not found" });
  }

  res.status(200).json(post);
});

// 3. POST /posts - Create a new post
// Accepts {"name": "...", "content": "..."} or {"title": "...", "content": "..."}
app.post("/posts", (req, res) => {
  const name = req.body.name ?? req.body.title;
  const content = req.body.content;

  if (!name || !content) {
    return res
      .status(400)
      .json({ error: "Both 'name' (or 'title') and 'content' are required" });
  }

  const newPost = {
    id: nextId++,
    name,
    content,
  };

  posts.push(newPost);
  commentsByPostId[newPost.id] = [];

  console.log(`Added new post: ${JSON.stringify(newPost)}`);
  res.status(201).json(newPost);
});

// 4. PUT /posts/:id - Update an existing post by ID
app.put("/posts/:id", (req, res) => {
  const id = Number(req.params.id);
  const post = posts.find((p) => p.id === id);

  if (!post) {
    return res.status(404).json({ error: "Post not found" });
  }

  const updatedName = req.body.name ?? req.body.title;
  const updatedContent = req.body.content;

  if (updatedName === undefined && updatedContent === undefined) {
    return res
      .status(400)
      .json({ error: "Provide 'name' (or 'title') and/or 'content' to update" });
  }

  if (updatedName !== undefined) {
    post.name = updatedName;
  }
  if (updatedContent !== undefined) {
    post.content = updatedContent;
  }

  console.log(`Updated post ${id}: ${JSON.stringify(post)}`);
  res.status(200).json(post);
});

// 5. DELETE /posts/:id - Delete a post and its comments by ID
app.delete("/posts/:id", (req, res) => {
  const id = Number(req.params.id);
  const index = posts.findIndex((p) => p.id === id);

  if (index === -1) {
    return res.status(404).json({ error: "Post not found" });
  }

  const [deletedPost] = posts.splice(index, 1);
  delete commentsByPostId[id];

  console.log(`Deleted post ${id}: ${JSON.stringify(deletedPost)}`);
  res.status(200).json({ message: "Post deleted", post: deletedPost });
});

// 6. GET /posts/:id/comments - Retrieve all comments for a post
app.get("/posts/:id/comments", (req, res) => {
  const id = Number(req.params.id);
  const post = posts.find((p) => p.id === id);

  if (!post) {
    return res.status(404).json({ error: "Post not found" });
  }

  res.status(200).json(commentsByPostId[id] || []);
});

// 7. POST /posts/:id/comments - Add a comment to a post
// Accepts {"comment": "..."}
app.post("/posts/:id/comments", (req, res) => {
  const id = Number(req.params.id);
  const post = posts.find((p) => p.id === id);

  if (!post) {
    return res.status(404).json({ error: "Post not found" });
  }

  const { comment } = req.body;
  if (!comment) {
    return res.status(400).json({ error: "'comment' is required" });
  }

  const newComment = { comment };
  if (!commentsByPostId[id]) {
    commentsByPostId[id] = [];
  }
  commentsByPostId[id].push(newComment);

  console.log(`Added comment to post ${id}: ${JSON.stringify(newComment)}`);
  res.status(201).json(newComment);
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
