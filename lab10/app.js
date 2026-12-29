const express = require("express");
const cors = require("cors");
const path = require("path");
const courseRouter = require("./routes/courseRouter");

const app = express();

// Built-in & third-party middleware
app.use(
  cors({
    origin: process.env.CLIENT_URL || "*",
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

// Application-level logger middleware (silenced during Jest tests)
if (process.env.NODE_ENV !== "test") {
  app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    next();
  });
}

// Health check endpoint (used by Railway & CI tests)
app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

// Mount Courses Router
app.use("/courses", courseRouter);

// 404 handler for unmatched routes
app.use((req, res) => {
  res.status(404).json({ error: "Page or route not found" });
});

module.exports = app;
