const request = require("supertest");
const app = require("./app");
const Courses = require("./models/Course");

describe("Lab 10 Course Management API", () => {
  test("GET /api/health returns 200 and { status: 'ok' }", async () => {
    const res = await request(app).get("/api/health");
    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual({ status: "ok" });
  });

  test("GET / serves the static frontend HTML", async () => {
    const res = await request(app).get("/");
    expect(res.statusCode).toBe(200);
    expect(res.text).toContain("Course Management");
  });

  test("GET /courses/:id returns 400 for invalid ObjectId", async () => {
    const res = await request(app).get("/courses/not-a-valid-id");
    expect(res.statusCode).toBe(400);
    expect(res.body).toHaveProperty("error");
  });

  test("GET /unknown-route returns 404", async () => {
    const res = await request(app).get("/unknown-route");
    expect(res.statusCode).toBe(404);
    expect(res.body).toHaveProperty("error");
  });

  test("Courses Mongoose schema defaults enrolledStudents to 0 and validates required fields", async () => {
    const validCourse = new Courses({
      title: "Docker & CI/CD Masterclass",
      description: "Containerize Node.js apps and deploy with Railway.",
      instructorName: "Ahmed Hassan",
      price: 49.99,
      category: "Web Development",
    });

    expect(validCourse.enrolledStudents).toBe(0);
    await expect(validCourse.validate()).resolves.toBeUndefined();

    const invalidCourse = new Courses({ title: "Incomplete Course" });
    await expect(invalidCourse.validate()).rejects.toThrow();
  });
});
