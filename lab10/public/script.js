const statusEl = document.getElementById("status");
const coursesContainer = document.getElementById("courses-container");
const createForm = document.getElementById("create-course-form");
const filterSelect = document.getElementById("filter-category");

function showStatus(message) {
  statusEl.textContent = message;
}

async function fetchCourses() {
  try {
    const category = filterSelect.value;
    const url = category
      ? `/courses?category=${encodeURIComponent(category)}`
      : "/courses";
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error("Server returned an error");
    }
    const courses = await res.json();
    renderCourses(courses);
  } catch (err) {
    showStatus("Failed to load courses. Make sure server.js and MongoDB are running.");
  }
}

function renderCourses(courses) {
  coursesContainer.innerHTML = "";
  if (!courses.length) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = "No courses found. Add one above!";
    coursesContainer.appendChild(empty);
    return;
  }

  courses.forEach((course) => {
    const card = document.createElement("div");
    card.className = "card";

    const header = document.createElement("div");
    header.className = "course-header";

    const title = document.createElement("h3");
    title.className = "course-title";
    title.textContent = course.title;

    const price = document.createElement("span");
    price.className = "course-price";
    price.textContent = `$${Number(course.price).toFixed(2)}`;

    header.appendChild(title);
    header.appendChild(price);

    const meta = document.createElement("div");
    meta.className = "course-meta";

    const categoryBadge = document.createElement("span");
    categoryBadge.className = "badge";
    categoryBadge.textContent = course.category;

    const instructor = document.createElement("span");
    instructor.textContent = `Instructor: ${course.instructorName}`;

    const enrolled = document.createElement("span");
    enrolled.textContent = `Enrolled: ${course.enrolledStudents}`;

    meta.appendChild(categoryBadge);
    meta.appendChild(instructor);
    meta.appendChild(enrolled);

    const description = document.createElement("p");
    description.className = "course-description";
    description.textContent = course.description;

    const actions = document.createElement("div");
    actions.className = "actions";

    const enrollBtn = document.createElement("button");
    enrollBtn.className = "btn";
    enrollBtn.textContent = "+ Enroll Student";
    enrollBtn.onclick = () => enrollStudent(course._id);

    const editBtn = document.createElement("button");
    editBtn.className = "btn btn-secondary";
    editBtn.textContent = "Edit";

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "btn btn-secondary";
    deleteBtn.textContent = "Delete";
    deleteBtn.onclick = () => deleteCourse(course._id);

    actions.appendChild(enrollBtn);
    actions.appendChild(editBtn);
    actions.appendChild(deleteBtn);

    const editSlot = document.createElement("div");
    editBtn.onclick = () => toggleEdit(course, editSlot);

    card.appendChild(header);
    card.appendChild(meta);
    card.appendChild(description);
    card.appendChild(actions);
    card.appendChild(editSlot);
    coursesContainer.appendChild(card);
  });
}

createForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const payload = {
    title: document.getElementById("course-title").value.trim(),
    description: document.getElementById("course-description").value.trim(),
    instructorName: document.getElementById("course-instructor").value.trim(),
    price: Number(document.getElementById("course-price").value),
    category: document.getElementById("course-category").value,
  };

  const enrolledVal = document.getElementById("course-enrolled").value;
  if (enrolledVal !== "") {
    payload.enrolledStudents = Number(enrolledVal);
  }

  const res = await fetch("/courses", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (res.ok) {
    createForm.reset();
    showStatus("Course created!");
    fetchCourses();
  } else {
    const err = await res.json();
    showStatus(err.error || "Failed to create course.");
  }
});

function toggleEdit(course, slot) {
  if (slot.children.length > 0) {
    slot.innerHTML = "";
    return;
  }

  const box = document.createElement("div");
  box.className = "edit-box";

  const titleInput = document.createElement("input");
  titleInput.type = "text";
  titleInput.value = course.title;

  const descInput = document.createElement("textarea");
  descInput.value = course.description;

  const instructorInput = document.createElement("input");
  instructorInput.type = "text";
  instructorInput.value = course.instructorName;

  const priceInput = document.createElement("input");
  priceInput.type = "number";
  priceInput.min = "0";
  priceInput.step = "0.01";
  priceInput.value = course.price;

  const categoryInput = document.createElement("input");
  categoryInput.type = "text";
  categoryInput.value = course.category;

  const actions = document.createElement("div");
  actions.className = "actions";

  const saveBtn = document.createElement("button");
  saveBtn.className = "btn";
  saveBtn.textContent = "Save Changes";
  saveBtn.onclick = async () => {
    const res = await fetch(`/courses/${course._id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: titleInput.value.trim(),
        description: descInput.value.trim(),
        instructorName: instructorInput.value.trim(),
        price: Number(priceInput.value),
        category: categoryInput.value.trim(),
      }),
    });

    if (res.ok) {
      showStatus("Course updated!");
      fetchCourses();
    } else {
      const err = await res.json();
      showStatus(err.error || "Failed to update course.");
    }
  };

  const cancelBtn = document.createElement("button");
  cancelBtn.className = "btn btn-secondary";
  cancelBtn.textContent = "Cancel";
  cancelBtn.onclick = () => {
    slot.innerHTML = "";
  };

  actions.appendChild(saveBtn);
  actions.appendChild(cancelBtn);

  box.appendChild(titleInput);
  box.appendChild(descInput);
  box.appendChild(instructorInput);
  box.appendChild(priceInput);
  box.appendChild(categoryInput);
  box.appendChild(actions);
  slot.appendChild(box);
}

async function enrollStudent(id) {
  const res = await fetch(`/courses/${id}/enroll`, { method: "PATCH" });
  if (res.ok) {
    showStatus("Student enrolled!");
    fetchCourses();
  }
}

async function deleteCourse(id) {
  const res = await fetch(`/courses/${id}`, { method: "DELETE" });
  if (res.ok) {
    showStatus("Course deleted.");
    fetchCourses();
  }
}

filterSelect.addEventListener("change", fetchCourses);

fetchCourses();
