const express = require("express");
const mongoose = require("mongoose");
const Courses = require("../models/Course");

const router = express.Router();

// Router-level middleware: log requests to the courses router
router.use((req, res, next) => {
  console.log(`[Courses Router] ${req.method} ${req.originalUrl}`);
  next();
});

// CREATE: POST /courses
router.post("/", async (req, res) => {
  try {
    const newCourse = await Courses.create({
      title: req.body.title,
      description: req.body.description,
      instructorName: req.body.instructorName,
      price: req.body.price,
      category: req.body.category,
      enrolledStudents: req.body.enrolledStudents,
    });

    res.status(201).json(newCourse);
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({ error: error.message });
    }
    res.status(500).json({ error: "Failed to create course", details: error.message });
  }
});

// READ ALL: GET /courses (supports optional ?category=Web Development filter)
router.get("/", async (req, res) => {
  try {
    const filter = {};
    if (req.query.category) {
      filter.category = req.query.category;
    }

    const allCourses = await Courses.find(filter);
    res.status(200).json(allCourses);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch courses", details: error.message });
  }
});

// READ ONE: GET /courses/:id
router.get("/:id", async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: "Invalid course ID" });
    }

    const course = await Courses.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ error: "Course not found" });
    }

    res.status(200).json(course);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch course", details: error.message });
  }
});

// UPDATE: PUT /courses/:id
router.put("/:id", async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: "Invalid course ID" });
    }

    const updatedCourse = await Courses.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );

    if (!updatedCourse) {
      return res.status(404).json({ error: "Course not found" });
    }

    res.status(200).json(updatedCourse);
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({ error: error.message });
    }
    res.status(500).json({ error: "Failed to update course", details: error.message });
  }
});

// DELETE: DELETE /courses/:id
router.delete("/:id", async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: "Invalid course ID" });
    }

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
