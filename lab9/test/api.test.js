require("dotenv").config();
const assert = require("assert");
const http = require("http");
const mongoose = require("mongoose");
const Courses = require("../models/Course");
const { app, databaseConnect } = require("../server");

const sampleCourses = [
  {
    title: "Complete Node.js & Express Bootcamp",
    description: "Build scalable REST APIs with Express.js and MongoDB.",
    instructorName: "Ahmed Hassan",
    price: 49.99,
    category: "Web Development",
  },
  {
    title: "UI/UX Design Essentials",
    description: "Master wireframing, prototyping, and visual design in Figma.",
    instructorName: "Sara Mohamed",
    price: 34.99,
    category: "Design",
    enrolledStudents: 25,
  },
  {
    title: "Digital Marketing Masterclass",
    description: "SEO, content strategy, and social media growth.",
    instructorName: "Mazen Ali",
    price: 29.99,
    category: "Marketing",
  },
];

// Lightweight in-memory fallback when running without an external MongoDB instance
function attachInMemoryCourseModel() {
  const store = [];
  const originals = {
    find: Courses.find,
    findById: Courses.findById,
    create: Courses.create,
    findByIdAndUpdate: Courses.findByIdAndUpdate,
    findByIdAndDelete: Courses.findByIdAndDelete,
  };

  Courses.find = (filter = {}) => {
    const matches = store.filter((doc) =>
      Object.entries(filter).every(([key, val]) => doc[key] === val)
    );
    return {
      sort: async () => [...matches].reverse(),
    };
  };

  Courses.findById = async (id) => store.find((doc) => String(doc._id) === String(id)) || null;

  Courses.create = async (data) => {
    const doc = new Courses(data);
    await doc.validate();
    const obj = doc.toObject();
    store.push(obj);
    return obj;
  };

  Courses.findByIdAndUpdate = async (id, update = {}, options = {}) => {
    const idx = store.findIndex((doc) => String(doc._id) === String(id));
    if (idx === -1) return null;

    const current = { ...store[idx] };
    if (update.$set) {
      Object.assign(current, update.$set);
    }
    if (update.$inc) {
      for (const [k, v] of Object.entries(update.$inc)) {
        current[k] = (current[k] || 0) + v;
      }
    }

    if (options.runValidators) {
      const validated = new Courses(current);
      await validated.validate();
    }

    store[idx] = current;
    return current;
  };

  Courses.findByIdAndDelete = async (id) => {
    const idx = store.findIndex((doc) => String(doc._id) === String(id));
    if (idx === -1) return null;
    const [removed] = store.splice(idx, 1);
    return removed;
  };

  return () => {
    Object.assign(Courses, originals);
  };
}

async function runTests() {
  const useLiveDb = process.argv.includes("--live");
  let restoreModel = null;

  if (useLiveDb) {
    console.log("Mode: Live MongoDB (--live)");
    await databaseConnect();
  } else {
    console.log("Mode: Schema validation + Express HTTP integration (pass --live to test against MONGO_URI)");
    restoreModel = attachInMemoryCourseModel();
  }

  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;
  const createdIds = [];

  try {
    console.log(`\nRunning Lab 9 API tests against ${baseUrl}...\n`);

    // 0. Mongoose Schema check
    const defaultDoc = new Courses(sampleCourses[0]);
    assert.strictEqual(defaultDoc.enrolledStudents, 0);
    await defaultDoc.validate();
    const negPriceDoc = new Courses({ ...sampleCourses[0], price: -5 });
    await assert.rejects(() => negPriceDoc.validate(), { name: "ValidationError" });
    console.log("PASS: Mongoose Courses schema validates fields and defaults enrolledStudents = 0");

    // 1. Static file serving (GET /, /style.css, /script.js)
    const homeRes = await fetch(`${baseUrl}/`);
    assert.strictEqual(homeRes.status, 200);
    assert.ok((await homeRes.text()).includes("Course Management"));

    const cssRes = await fetch(`${baseUrl}/style.css`);
    assert.strictEqual(cssRes.status, 200);

    const jsRes = await fetch(`${baseUrl}/script.js`);
    assert.strictEqual(jsRes.status, 200);
    console.log("PASS: express.static serves /, /style.css, and /script.js");

    // 2. POST /courses — create sample courses
    const created = [];
    for (const course of sampleCourses) {
      const res = await fetch(`${baseUrl}/courses`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(course),
      });
      assert.strictEqual(res.status, 201);
      const data = await res.json();
      assert.ok(data._id);
      assert.strictEqual(data.title, course.title);
      assert.strictEqual(data.enrolledStudents, course.enrolledStudents ?? 0);
      created.push(data);
      createdIds.push(data._id);
    }
    console.log(`PASS: POST /courses created ${created.length} sample courses`);

    // 3. POST /courses validation error on missing fields
    const invalidRes = await fetch(`${baseUrl}/courses`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: "Incomplete Course" }),
    });
    assert.strictEqual(invalidRes.status, 400);
    console.log("PASS: POST /courses returns 400 for missing required fields");

    // 4. GET /courses — list all courses
    const listRes = await fetch(`${baseUrl}/courses`);
    assert.strictEqual(listRes.status, 200);
    const allCourses = await listRes.json();
    assert.ok(allCourses.length >= 3);
    console.log(`PASS: GET /courses returned ${allCourses.length} courses`);

    // 5. GET /courses?category=Design — filter by category
    const filterRes = await fetch(`${baseUrl}/courses?category=Design`);
    assert.strictEqual(filterRes.status, 200);
    const designCourses = await filterRes.json();
    assert.ok(designCourses.some((c) => c.title === "UI/UX Design Essentials"));
    console.log("PASS: GET /courses?category=Design filtered correctly");

    // 6. GET /courses/:id — single course
    const targetId = created[0]._id;
    const singleRes = await fetch(`${baseUrl}/courses/${targetId}`);
    assert.strictEqual(singleRes.status, 200);
    const singleCourse = await singleRes.json();
    assert.strictEqual(singleCourse.title, sampleCourses[0].title);
    console.log("PASS: GET /courses/:id returned matching course");

    // 7. GET /courses/:id with invalid ID
    const badIdRes = await fetch(`${baseUrl}/courses/not-a-valid-id`);
    assert.strictEqual(badIdRes.status, 400);
    console.log("PASS: GET /courses/:id returns 400 for invalid ObjectId");

    // 8. PUT /courses/:id — update course
    const updateRes = await fetch(`${baseUrl}/courses/${targetId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ price: 39.99, description: "Updated course description." }),
    });
    assert.strictEqual(updateRes.status, 200);
    const updatedPayload = await updateRes.json();
    assert.strictEqual(updatedPayload.course.price, 39.99);
    assert.strictEqual(updatedPayload.course.description, "Updated course description.");
    console.log("PASS: PUT /courses/:id updated price and description");

    // 9. PATCH /courses/:id/enroll — enroll a student
    const enrollRes = await fetch(`${baseUrl}/courses/${targetId}/enroll`, {
      method: "PATCH",
    });
    assert.strictEqual(enrollRes.status, 200);
    const enrolledPayload = await enrollRes.json();
    assert.strictEqual(enrolledPayload.course.enrolledStudents, 1);
    console.log("PASS: PATCH /courses/:id/enroll incremented enrolledStudents to 1");

    // 10. DELETE /courses/:id — delete course
    const deleteRes = await fetch(`${baseUrl}/courses/${targetId}`, {
      method: "DELETE",
    });
    assert.strictEqual(deleteRes.status, 200);
    const afterDeleteRes = await fetch(`${baseUrl}/courses/${targetId}`);
    assert.strictEqual(afterDeleteRes.status, 404);
    console.log("PASS: DELETE /courses/:id removed course and subsequent GET returned 404");

    // 11. Unknown route returns 404
    const notFoundRes = await fetch(`${baseUrl}/unknown-route`);
    assert.strictEqual(notFoundRes.status, 404);
    console.log("PASS: Unknown route returns 404");

    console.log("\nAll Lab 9 endpoint tests passed!");
  } finally {
    if (useLiveDb && createdIds.length > 0) {
      await Courses.deleteMany({ _id: { $in: createdIds } });
    }
    if (restoreModel) restoreModel();
    await new Promise((resolve) => server.close(resolve));
    if (useLiveDb) {
      await mongoose.disconnect();
    }
  }
}

runTests().catch((err) => {
  console.error("Test failed:", err);
  process.exit(1);
});
