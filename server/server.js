const express = require("express");
const cors = require("cors");
const { CLASS_OPTIONS } = require("./constants");
const { loadPeople, savePeople } = require("./storage");

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

let people = [];

// Returns all teachers from the list loaded from the JSON file.
function getTeachers() {
  return people.filter((person) => person.type === "teacher");
}

// Finds the teacher used for simple API authorization.
function findTeacherByIdNumber(idNumber) {
  return people.find(
    (person) => person.type === "teacher" && person.idNumber === idNumber
  );
}

// Protects routes that should be available only to registered teachers.
function requireTeacher(req, res, next) {
  const teacherIdNumber = req.header("x-teacher-id-number");
  const teacher = findTeacherByIdNumber(teacherIdNumber);

  if (!teacher) {
    return res.status(401).json({ message: "Teacher authorization required" });
  }

  req.teacher = teacher;
  next();
}

// Allows creating the first teacher before any teacher account exists.
function requireTeacherAfterSetup(req, res, next) {
  if (getTeachers().length === 0) {
    return next();
  }

  return requireTeacher(req, res, next);
}

// Converts GPS coordinates from degrees/minutes/seconds to decimal degrees.
function dmsToDecimal(degrees, minutes, seconds) {
  return Number(degrees) + Number(minutes) / 60 + Number(seconds) / 3600;
}

app.get("/", (req, res) => {
  res.send("Server is running");
});

app.get("/setup-status", (req, res) => {
  res.json({ hasTeachers: getTeachers().length > 0 });
});

// The full database is exposed only after teacher authorization.
app.get("/people", requireTeacherAfterSetup, (req, res) => {
  res.json(people);
});

app.get("/students", requireTeacher, (req, res) => {
  res.json(people.filter((person) => person.type === "student"));
});

app.get("/teachers", requireTeacher, (req, res) => {
  res.json(getTeachers());
});

// Lets a teacher retrieve only the students in her own class.
app.get("/teachers/:idNumber/students", requireTeacher, (req, res) => {
  const { idNumber } = req.params;

  if (req.teacher.idNumber !== idNumber) {
    return res.status(403).json({ message: "Teachers can only access their own class" });
  }

  const teacher = findTeacherByIdNumber(idNumber);

  if (!teacher) {
    return res.status(404).json({ message: "Teacher not found" });
  }

  const studentsInClass = people.filter(
    (person) =>
      person.type === "student" && person.className === teacher.className
  );

  res.json(studentsInClass);
});

app.get("/students/class/:className", requireTeacher, (req, res) => {
  const className = req.params.className.trim();

  const studentsInClass = people.filter(
    (person) => person.type === "student" && person.className === className
  );

  res.json(studentsInClass);
});

app.get("/people/:idNumber", requireTeacher, (req, res) => {
  const { idNumber } = req.params;

  const person = people.find((person) => person.idNumber === idNumber);

  if (!person) {
    return res.status(404).json({ message: "Person not found" });
  }

  res.json(person);
});

// Adds a teacher or student and persists the updated list to disk.
app.post("/people", requireTeacherAfterSetup, async (req, res) => {
  const { type, fullName, idNumber, className, password } = req.body;

  if (!type || !fullName || !idNumber || !className) {
    return res.status(400).json({ message: "Missing required fields" });
  }

  if (!["student", "teacher"].includes(type)) {
    return res.status(400).json({ message: "Invalid type" });
  }

  if (getTeachers().length === 0 && type !== "teacher") {
    return res.status(400).json({ message: "Create a teacher before adding students" });
  }

  if (!/^\d{9}$/.test(idNumber)) {
    return res.status(400).json({ message: "Invalid ID number" });
  }

  if (type === "teacher" && (!password || password.length < 4)) {
    return res.status(400).json({
      message: "Teacher password is required and must be at least 4 characters",
    });
  }

  if (!CLASS_OPTIONS.includes(className.trim())) {
    return res.status(400).json({ message: "Invalid class" });
  }

  const existingPerson = people.find((person) => person.idNumber === idNumber);

  if (existingPerson) {
    return res.status(409).json({ message: "ID number already exists" });
  }

  const newPerson = {
    id: Date.now(),
    type,
    fullName,
    idNumber,
    className: className.trim(),
    password: type === "teacher" ? password : null,
    lat: null,
    lng: null,
    lastUpdate: null,
  };

  people.push(newPerson);
  await savePeople(people);

  res.status(201).json(newPerson);
});

// Simple teacher login used by the client before accessing protected routes.
app.post("/login", (req, res) => {
  const { idNumber, password } = req.body;

  if (!idNumber || !password) {
    return res.status(400).json({ message: "Missing login details" });
  }

  const teacher = people.find(
    (person) =>
      person.type === "teacher" &&
      person.idNumber === idNumber &&
      person.password === password
  );

  if (!teacher) {
    return res.status(401).json({ message: "Invalid teacher credentials" });
  }

  res.json({
    message: "Login successful",
    teacher: {
      id: teacher.id,
      fullName: teacher.fullName,
      idNumber: teacher.idNumber,
      className: teacher.className,
    },
  });
});

// Receives location updates in the required JSON format from the simulated tracker.
app.post("/locations", async (req, res) => {
  const { ID, Coordinates, Time } = req.body;

  if (
    !ID ||
    !Coordinates ||
    !Coordinates.Longitude ||
    !Coordinates.Latitude ||
    !Time
  ) {
    return res.status(400).json({ message: "Invalid location payload" });
  }

  const person = people.find((person) => person.idNumber === String(ID));

  if (!person) {
    return res.status(404).json({ message: "Person not found" });
  }

  const lng = dmsToDecimal(
    Coordinates.Longitude.Degrees,
    Coordinates.Longitude.Minutes,
    Coordinates.Longitude.Seconds
  );

  const lat = dmsToDecimal(
    Coordinates.Latitude.Degrees,
    Coordinates.Latitude.Minutes,
    Coordinates.Latitude.Seconds
  );

  person.lat = lat;
  person.lng = lng;
  person.lastUpdate = Time;
  await savePeople(people);

  res.json({
    message: "Location updated successfully",
    person,
  });
});

// Loads persisted data first, then starts the API server.
async function startServer() {
  people = await loadPeople();

  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch((error) => {
  console.error("Failed to start server:", error);
  process.exit(1);
});
