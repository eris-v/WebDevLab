const express = require("express");
const mongoose = require("mongoose");
const Courses = require("../models/Course");

const router = express.Router();

// Router-level middleware: log requests handled by /courses
router.use((req, res, next) => {
  console.log(`[Courses Router] ${req.method} /courses${req.url}`);
  next();
});

// Ensure database is connected before hitting MongoDB
function requireDatabase(req, res, next) {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({
      error: "Database not connected. Check MONGO_URI environment variable.",
    });
  }
  next();
}

// Validate MongoDB ObjectId params
function validateObjectId(req, res, next) {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ error: "Invalid course ID format" });
  }
  next();
}

// Normalize incoming course fields
function extractCourseData(body = {}) {
  const data = {};

  if (body.title !== undefined) data.title = body.title;
  if (body.description !== undefined) data.description = body.description;
  if (body.instructorName !== undefined) {
    data.instructorName = body.instructorName;
  } else if (body.instructor !== undefined) {
    data.instructorName = body.instructor;
  }
  if (body.price !== undefined) data.price = body.price;
  if (body.category !== undefined) data.category = body.category;
  if (body.enrolledStudents !== undefined) {
    data.enrolledStudents = body.enrolledStudents;
  }

  return data;
}

// 1. GET /courses - Retrieve all courses
router.get("/", requireDatabase, async (req, res) => {
  try {
    const filter = {};
    if (req.query.category) {
      filter.category = req.query.category;
    }
    if (req.query.instructorName || req.query.instructor) {
      filter.instructorName = req.query.instructorName || req.query.instructor;
    }

    const courses = await Courses.find(filter).sort({ createdAt: -1 });
    res.status(200).json(courses);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch courses", details: error.message });
  }
});

// 2. GET /courses/:id - Retrieve a single course by ID
router.get("/:id", validateObjectId, requireDatabase, async (req, res) => {
  try {
    const course = await Courses.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ error: "Course not found" });
    }
    res.status(200).json(course);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch course", details: error.message });
  }
});

// 3. POST /courses - Create a new course
router.post("/", requireDatabase, async (req, res) => {
  try {
    const courseData = extractCourseData(req.body);
    const newCourse = await Courses.create(courseData);
    res.status(201).json(newCourse);
  } catch (error) {
    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ error: messages.join(", ") });
    }
    res.status(500).json({ error: "Failed to create course", details: error.message });
  }
});

// 4. PUT /courses/:id - Update a course by ID
router.put("/:id", validateObjectId, requireDatabase, async (req, res) => {
  try {
    const updateData = extractCourseData(req.body);
    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({ error: "Provide at least one field to update" });
    }

    const updatedCourse = await Courses.findByIdAndUpdate(
      req.params.id,
      { $set: updateData },
      { new: true, runValidators: true }
    );

    if (!updatedCourse) {
      return res.status(404).json({ error: "Course not found" });
    }

    res.status(200).json({
      message: "Course updated successfully",
      course: updatedCourse,
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ error: messages.join(", ") });
    }
    res.status(500).json({ error: "Failed to update course", details: error.message });
  }
});

// 5. PATCH /courses/:id/enroll - Increment enrolledStudents by 1
router.patch("/:id/enroll", validateObjectId, requireDatabase, async (req, res) => {
  try {
    const updatedCourse = await Courses.findByIdAndUpdate(
      req.params.id,
      { $inc: { enrolledStudents: 1 } },
      { new: true }
    );

    if (!updatedCourse) {
      return res.status(404).json({ error: "Course not found" });
    }

    res.status(200).json({
      message: "Student enrolled successfully",
      course: updatedCourse,
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to enroll student", details: error.message });
  }
});

// 6. DELETE /courses/:id - Delete a course by ID
router.delete("/:id", validateObjectId, requireDatabase, async (req, res) => {
  try {
    const deletedCourse = await Courses.findByIdAndDelete(req.params.id);
    if (!deletedCourse) {
      return res.status(404).json({ error: "Course not found" });
    }

    res.status(200).json({
      message: "Course deleted successfully",
      course: deletedCourse,
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete course", details: error.message });
  }
});

module.exports = router;
