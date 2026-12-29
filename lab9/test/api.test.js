const assert = require("assert");
const http = require("http");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");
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

async function runTests() {
  const mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  await databaseConnect(uri);

  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    console.log(`\nRunning Lab 9 API tests against ${baseUrl}...\n`);

    // 1. Static file serving (GET /)
    const homeRes = await fetch(`${baseUrl}/`);
    assert.strictEqual(homeRes.status, 200);
    const homeHtml = await homeRes.text();
    assert.ok(homeHtml.includes("Course Management"));
    console.log("PASS: GET / serves static index.html");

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
    }
    console.log(`PASS: POST /courses created ${created.length} sample courses (default enrolledStudents = 0 verified)`);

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
    assert.strictEqual(allCourses.length, 3);
    console.log("PASS: GET /courses returned all 3 courses");

    // 5. GET /courses?category=Design — filter by category
    const filterRes = await fetch(`${baseUrl}/courses?category=Design`);
    assert.strictEqual(filterRes.status, 200);
    const designCourses = await filterRes.json();
    assert.strictEqual(designCourses.length, 1);
    assert.strictEqual(designCourses[0].title, "UI/UX Design Essentials");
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
    await new Promise((resolve) => server.close(resolve));
    await mongoose.disconnect();
    await mongoServer.stop();
  }
}

runTests().catch((err) => {
  console.error("Test failed:", err);
  process.exit(1);
});
