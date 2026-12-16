const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;


app.use(express.json());


const posts = [
  {
    id: 1,
    name: "Hello",
    content: "My name is Hagar ",
  },
  {
    id: 2,
    name: "Cat",
    content: "meow",
  },
];


const commentsByPostId = {
  1: [
    { comment: "Hiiii" },
    { comment: "nice." },
  ],
  2: [],
};

let nextId = 3;


app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "lab8.html"));
});

// 1. GET /posts 
app.get("/posts", (req, res) => {
  res.status(200).json(posts);
});

// 2. GET /posts/:id 
app.get("/posts/:id", (req, res) => {
  const id = Number(req.params.id);
  const post = posts.find((p) => p.id === id);

  if (!post) {
    return res.status(404).json({ error: "Post not found" });
  }

  res.status(200).json(post);
});

// 3. POST /posts - Create a new post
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

// 5. DELETE /posts/:id 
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

// 6. GET /posts/:id/comments
app.get("/posts/:id/comments", (req, res) => {
  const id = Number(req.params.id);
  const post = posts.find((p) => p.id === id);

  if (!post) {
    return res.status(404).json({ error: "Post not found" });
  }

  res.status(200).json(commentsByPostId[id] || []);
});

// 7. POST /posts/:id/comments 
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
