require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const path = require("path");
const courseRouter = require("./routes/courseRouter");

const app = express();
const PORT = process.env.PORT || 5000;
const DEFAULT_MONGO_URI = "mongodb://127.0.0.1:27017/courses_db";

// Built-in middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

// Application-level logger middleware
function logger(req, res, next) {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
}
app.use(logger);

// Mount Courses Router
app.use("/courses", courseRouter);

// 404 handler for unmatched routes
app.use((req, res) => {
  res.status(404).json({ error: "Page or route not found" });
});

// Connect to MongoDB via Mongoose
const databaseConnect = async (uri = process.env.MONGO_URI || DEFAULT_MONGO_URI) => {
  try {
    await mongoose.connect(uri);
    console.log("Successful Connection to MongoDB");
  } catch (error) {
    console.error("Failed to connect to MongoDB:", error.message);
    throw error;
  }
};

// Start server only when run directly (allows importing `app` in tests)
if (require.main === module) {
  databaseConnect()
    .then(() => {
      app.listen(PORT, () => {
        console.log(`Server is running on http://localhost:${PORT}`);
        console.log("Press Ctrl+C to stop the server");
      });
    })
    .catch(() => {
      process.exit(1);
    });
}

module.exports = { app, databaseConnect };
