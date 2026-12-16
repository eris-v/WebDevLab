require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const courseRouter = require("./routes/courseRouter");

const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/courses_db";

// Built-in middleware to parse incoming JSON bodies
app.use(express.json());

// Application-level logger middleware
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});

// Root health check route
app.get("/", (req, res) => {
  res.json({
    message: "Course Management API (Lab 9)",
    endpoints: [
      "GET /courses",
      "GET /courses/:id",
      "POST /courses",
      "PUT /courses/:id",
      "DELETE /courses/:id",
    ],
  });
});

// Mount the Courses router at /courses
app.use("/courses", courseRouter);

// Catch-all 404 middleware for unmatched routes
app.use((req, res) => {
  res.status(404).json({ error: "Page not found" });
});

const databaseConnect = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log("Successful Connection to MongoDB");

    app.listen(PORT, () => {
      console.log(`Server is running on http://localhost:${PORT}`);
      console.log("Press Ctrl+C to stop the server");
    });
  } catch (error) {
    console.error("MongoDB connection error:", error.message);
    process.exit(1);
  }
};

if (require.main === module) {
  databaseConnect();
}

module.exports = { app, databaseConnect };
