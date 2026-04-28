import L from "leaflet";
import "./index.css";
import {
  addPerson,
  getPeople,
  getSetupStatus,
  getTeacherStudents,
  loginTeacher,
  updateLocation,
} from "./api";
import { CLASS_OPTIONS, MAX_ALLOWED_DISTANCE_KM, PERSON_TYPES } from "./constants";
import { createRandomLocationPayload, getDistanceKm, hasLocation } from "./utils/location";

const LOGGED_IN_TEACHER_KEY = "hadasim.loggedInTeacher";

const text = {
  setupStatusError: "\u05d0\u05d9\u05e8\u05e2\u05d4 \u05e9\u05d2\u05d9\u05d0\u05d4 \u05d1\u05d1\u05d3\u05d9\u05e7\u05ea \u05de\u05e6\u05d1 \u05d4\u05de\u05e2\u05e8\u05db\u05ea",
  loginRequired: "\u05d9\u05e9 \u05dc\u05d4\u05ea\u05d7\u05d1\u05e8 \u05db\u05de\u05d5\u05e8\u05d4 \u05db\u05d3\u05d9 \u05dc\u05e6\u05e4\u05d5\u05ea \u05d1\u05de\u05d0\u05d2\u05e8",
  loadError: "\u05d0\u05d9\u05e8\u05e2\u05d4 \u05e9\u05d2\u05d9\u05d0\u05d4 \u05d1\u05d8\u05e2\u05d9\u05e0\u05ea \u05d4\u05e0\u05ea\u05d5\u05e0\u05d9\u05dd",
  fillAllFields: "\u05e0\u05d0 \u05dc\u05de\u05dc\u05d0 \u05d0\u05ea \u05db\u05dc \u05d4\u05e9\u05d3\u05d5\u05ea",
  invalidId: "\u05ea\u05e2\u05d5\u05d3\u05ea \u05d6\u05d4\u05d5\u05ea \u05d7\u05d9\u05d9\u05d1\u05ea \u05dc\u05d4\u05db\u05d9\u05dc 9 \u05e1\u05e4\u05e8\u05d5\u05ea",
  shortPassword: "\u05dc\u05de\u05d5\u05e8\u05d4 \u05d9\u05e9 \u05dc\u05d4\u05d6\u05d9\u05df \u05e1\u05d9\u05e1\u05de\u05d4 \u05d1\u05d0\u05d5\u05e8\u05da 4 \u05ea\u05d5\u05d5\u05d9\u05dd \u05dc\u05e4\u05d7\u05d5\u05ea",
  added: "\u05e0\u05d5\u05e1\u05e3 \u05d1\u05d4\u05e6\u05dc\u05d7\u05d4",
  duplicateId: "\u05ea\u05e2\u05d5\u05d3\u05ea \u05d6\u05d4\u05d5\u05ea \u05d6\u05d5 \u05db\u05d1\u05e8 \u05e7\u05d9\u05d9\u05de\u05ea \u05d1\u05de\u05e2\u05e8\u05db\u05ea",
  teacherFirst: "\u05d9\u05e9 \u05dc\u05d4\u05d5\u05e1\u05d9\u05e3 \u05de\u05d5\u05e8\u05d4 \u05e8\u05d0\u05e9\u05d5\u05e0\u05d4 \u05dc\u05e4\u05e0\u05d9 \u05d4\u05d5\u05e1\u05e4\u05ea \u05ea\u05dc\u05de\u05d9\u05d3\u05d5\u05ea",
  addError: "\u05d0\u05d9\u05e8\u05e2\u05d4 \u05e9\u05d2\u05d9\u05d0\u05d4 \u05d1\u05d4\u05d5\u05e1\u05e4\u05ea \u05d4\u05e0\u05ea\u05d5\u05df",
  loginMissing: "\u05e0\u05d0 \u05dc\u05d4\u05d6\u05d9\u05df \u05ea\u05e2\u05d5\u05d3\u05ea \u05d6\u05d4\u05d5\u05ea \u05d5\u05e1\u05d9\u05e1\u05de\u05d4",
  loginError: "\u05e4\u05e8\u05d8\u05d9 \u05d4\u05d4\u05ea\u05d7\u05d1\u05e8\u05d5\u05ea \u05e9\u05d2\u05d5\u05d9\u05d9\u05dd \u05d0\u05d5 \u05e9\u05d0\u05d9\u05e0\u05da \u05de\u05d5\u05e8\u05d4 \u05e8\u05e9\u05d5\u05de\u05d4",
  logout: "\u05d4\u05ea\u05e0\u05ea\u05e7\u05ea \u05de\u05d4\u05de\u05e2\u05e8\u05db\u05ea",
  locationError: "\u05d0\u05d9\u05e8\u05e2\u05d4 \u05e9\u05d2\u05d9\u05d0\u05d4 \u05d1\u05e2\u05d3\u05db\u05d5\u05df \u05d4\u05de\u05d9\u05e7\u05d5\u05dd",
  title: "\u05de\u05e2\u05e8\u05db\u05ea \u05d8\u05d9\u05d5\u05dc \u05e9\u05e0\u05ea\u05d9",
  kicker: "\u05e0\u05d9\u05d4\u05d5\u05dc \u05d5\u05d0\u05d9\u05db\u05d5\u05df \u05ea\u05dc\u05de\u05d9\u05d3\u05d5\u05ea",
  school: "\u05d1\u05d9\u05ea \u05e1\u05e4\u05e8 \u05d1\u05e0\u05d5\u05ea \u05de\u05e9\u05d4",
  subtitle: "\u05de\u05de\u05e9\u05e7 \u05dc\u05de\u05d5\u05e8\u05d5\u05ea \u05dc\u05e8\u05d9\u05e9\u05d5\u05dd \u05ea\u05dc\u05de\u05d9\u05d3\u05d5\u05ea \u05d5\u05de\u05d5\u05e8\u05d5\u05ea, \u05e2\u05d3\u05db\u05d5\u05df \u05de\u05d9\u05e7\u05d5\u05de\u05d9\u05dd \u05d5\u05d6\u05d9\u05d4\u05d5\u05d9 \u05d7\u05e8\u05d9\u05d2\u05d5\u05ea \u05de\u05e8\u05d7\u05e7",
  students: "\u05ea\u05dc\u05de\u05d9\u05d3\u05d5\u05ea",
  teachers: "\u05de\u05d5\u05e8\u05d5\u05ea",
  distanceAlerts: "\u05d7\u05e8\u05d9\u05d2\u05d5\u05ea \u05de\u05e8\u05d7\u05e7",
  locked: "\u05d4\u05de\u05d0\u05d2\u05e8, \u05d4\u05de\u05e4\u05d4 \u05d5\u05d4\u05d0\u05d9\u05db\u05d5\u05df \u05d6\u05de\u05d9\u05e0\u05d9\u05dd \u05dc\u05de\u05d5\u05e8\u05d5\u05ea \u05d1\u05dc\u05d1\u05d3. \u05d9\u05e9 \u05dc\u05d4\u05ea\u05d7\u05d1\u05e8 \u05db\u05de\u05d5\u05e8\u05d4 \u05db\u05d3\u05d9 \u05dc\u05e6\u05e4\u05d5\u05ea \u05d1\u05e0\u05ea\u05d5\u05e0\u05d9\u05dd.",
  myClassStudents: "\u05ea\u05dc\u05de\u05d9\u05d3\u05d5\u05ea \u05d1\u05db\u05d9\u05ea\u05d4 \u05e9\u05dc\u05da",
  farStudents: "\u05d9\u05e9 \u05ea\u05dc\u05de\u05d9\u05d3\u05d5\u05ea \u05e8\u05d7\u05d5\u05e7\u05d5\u05ea \u05de\u05d4\u05de\u05d5\u05e8\u05d4:",
  filterByClass: "\u05e1\u05d9\u05e0\u05d5\u05df \u05ea\u05dc\u05de\u05d9\u05d3\u05d5\u05ea \u05dc\u05e4\u05d9 \u05db\u05d9\u05ea\u05d4",
  allClasses: "\u05db\u05dc \u05d4\u05db\u05d9\u05ea\u05d5\u05ea",
  studentList: "\u05e8\u05e9\u05d9\u05de\u05ea \u05ea\u05dc\u05de\u05d9\u05d3\u05d5\u05ea",
  teacherList: "\u05e8\u05e9\u05d9\u05de\u05ea \u05de\u05d5\u05e8\u05d5\u05ea",
  noStudents: "\u05e2\u05d3\u05d9\u05d9\u05df \u05dc\u05d0 \u05e0\u05d5\u05e1\u05e4\u05d5 \u05ea\u05dc\u05de\u05d9\u05d3\u05d5\u05ea",
  noTeachers: "\u05e2\u05d3\u05d9\u05d9\u05df \u05dc\u05d0 \u05e0\u05d5\u05e1\u05e4\u05d5 \u05de\u05d5\u05e8\u05d5\u05ea",
  addPerson: "\u05d4\u05d5\u05e1\u05e4\u05ea \u05ea\u05dc\u05de\u05d9\u05d3\u05d4",
  addTeacher: "\u05d4\u05d5\u05e1\u05e4\u05ea \u05de\u05d5\u05e8\u05d4",
  loginTitle: "\u05db\u05e0\u05d9\u05e1\u05ea \u05de\u05d5\u05e8\u05d4",
  connectedAs: "\u05de\u05d7\u05d5\u05d1\u05e8\u05ea \u05db\u05de\u05d5\u05e8\u05d4:",
  disconnect: "\u05d4\u05ea\u05e0\u05ea\u05e7\u05d5\u05ea",
  fullName: "\u05e9\u05dd \u05de\u05dc\u05d0",
  idNumber: "\u05ea\u05e2\u05d5\u05d3\u05ea \u05d6\u05d4\u05d5\u05ea",
  className: "\u05db\u05d9\u05ea\u05d4",
  password: "\u05e1\u05d9\u05e1\u05de\u05d4",
  chooseClass: "\u05d1\u05d7\u05e8\u05d9 \u05db\u05d9\u05ea\u05d4",
  personType: "\u05e1\u05d5\u05d2 \u05de\u05e9\u05ea\u05de\u05e9",
  student: "\u05ea\u05dc\u05de\u05d9\u05d3\u05d4",
  teacher: "\u05de\u05d5\u05e8\u05d4",
  submitStudent: "\u05d4\u05d5\u05e1\u05e4\u05ea \u05ea\u05dc\u05de\u05d9\u05d3\u05d4",
  submitTeacher: "\u05d4\u05d5\u05e1\u05e4\u05ea \u05de\u05d5\u05e8\u05d4",
  login: "\u05d4\u05ea\u05d7\u05d1\u05e8\u05d5\u05ea",
  sendLocation: "\u05e9\u05dc\u05d7\u05d9 \u05d0\u05d9\u05db\u05d5\u05df",
  updateLocation: "\u05e2\u05d3\u05db\u05e0\u05d9 \u05de\u05d9\u05e7\u05d5\u05dd",
  locationExists: "\u05d9\u05e9 \u05de\u05d9\u05e7\u05d5\u05dd",
  noLocation: "\u05d0\u05d9\u05df \u05de\u05d9\u05e7\u05d5\u05dd",
  far: "\u05e8\u05d7\u05d5\u05e7\u05d4",
  lastUpdate: "\u05e2\u05d3\u05db\u05d5\u05df \u05d0\u05d7\u05e8\u05d5\u05df:",
  mapTitle: "\u05de\u05e4\u05ea \u05de\u05d9\u05e7\u05d5\u05de\u05d9\u05dd",
  noUpdate: "\u05d0\u05d9\u05df \u05e2\u05d3\u05d9\u05d9\u05df",
  status: "\u05e1\u05d8\u05d8\u05d5\u05e1:",
  ok: "\u05ea\u05e7\u05d9\u05df",
};

const state = {
  selectedClass: "",
  personType: PERSON_TYPES.TEACHER,
  fullName: "",
  idNumber: "",
  className: "",
  password: "",
  loginIdNumber: "",
  loginPassword: "",
  loggedInTeacher: getSavedTeacher(),
  hasExistingTeachers: false,
  people: [],
  myClassStudents: [],
  message: "",
};

let map;
let messageTimer;

function getSavedTeacher() {
  const savedTeacher = localStorage.getItem(LOGGED_IN_TEACHER_KEY);
  return savedTeacher ? JSON.parse(savedTeacher) : null;
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function getStudents() {
  return state.people.filter((person) => person.type === PERSON_TYPES.STUDENT);
}

function getTeachers() {
  return state.people.filter((person) => person.type === PERSON_TYPES.TEACHER);
}

function getFilteredStudents() {
  const students = getStudents();
  return state.selectedClass
    ? students.filter((student) => student.className === state.selectedClass)
    : students;
}

function getFarStudents() {
  const teachers = getTeachers();

  return getStudents().filter((student) => {
    if (!hasLocation(student)) return false;

    const teachersInClass = teachers.filter(
      (teacher) => teacher.className === student.className && hasLocation(teacher)
    );

    if (teachersInClass.length === 0) return false;

    const hasNearbyTeacher = teachersInClass.some((teacher) => {
      const distance = getDistanceKm(teacher.lat, teacher.lng, student.lat, student.lng);
      return distance <= MAX_ALLOWED_DISTANCE_KM;
    });

    return !hasNearbyTeacher;
  });
}

function showMessage(message) {
  state.message = message;
  render();

  clearTimeout(messageTimer);
  messageTimer = setTimeout(() => {
    state.message = "";
    render();
  }, 2200);
}

async function fetchSetupStatus() {
  try {
    const status = await getSetupStatus();
    state.hasExistingTeachers = status.hasTeachers;
    render();
  } catch (error) {
    console.error("Error fetching setup status:", error);
    showMessage(text.setupStatusError);
  }
}

async function fetchPeople(token = state.loggedInTeacher?.token) {
  if (!token) return;

  try {
    state.people = await getPeople(token);
    render();
  } catch (error) {
    console.error("Error fetching people:", error);

    if (error.status === 401) {
      state.loggedInTeacher = null;
      localStorage.removeItem(LOGGED_IN_TEACHER_KEY);
      showMessage(text.loginRequired);
      return;
    }

    showMessage(text.loadError);
  }
}

async function fetchMyClassStudents(teacher = state.loggedInTeacher) {
  if (!teacher?.idNumber || !teacher?.token) {
    state.myClassStudents = [];
    render();
    return;
  }

  try {
    state.myClassStudents = await getTeacherStudents(teacher.idNumber, teacher.token);
    render();
  } catch (error) {
    console.error("Error fetching teacher class students:", error);
    state.myClassStudents = [];
    render();
  }
}

function resetAddPersonForm() {
  state.fullName = "";
  state.idNumber = "";
  state.className = "";
  state.password = "";
}

async function handleAddPerson(event) {
  event.preventDefault();
  const typeToAdd = state.hasExistingTeachers
    ? state.personType
    : PERSON_TYPES.TEACHER;

  if (!state.fullName || !state.idNumber || !state.className) {
    showMessage(text.fillAllFields);
    return;
  }

  if (!/^\d{9}$/.test(state.idNumber)) {
    showMessage(text.invalidId);
    return;
  }

  if (typeToAdd === PERSON_TYPES.TEACHER && state.password.length < 4) {
    showMessage(text.shortPassword);
    return;
  }

  try {
    await addPerson(
      {
        type: typeToAdd,
        fullName: state.fullName,
        idNumber: state.idNumber,
        className: state.className,
        password: typeToAdd === PERSON_TYPES.TEACHER ? state.password : undefined,
      },
      state.loggedInTeacher?.token
    );

    resetAddPersonForm();
    showMessage(text.added);
    await fetchSetupStatus();
    await fetchPeople();
    await fetchMyClassStudents();
  } catch (error) {
    console.error("Error adding person:", error);
    showMessage(error.status === 409 ? text.duplicateId : text.addError);
  }
}

async function handleLogin(event) {
  event.preventDefault();

  if (!state.loginIdNumber || !state.loginPassword) {
    showMessage(text.loginMissing);
    return;
  }

  try {
    const data = await loginTeacher({
      idNumber: state.loginIdNumber,
      password: state.loginPassword,
    });

    state.loggedInTeacher = {
      ...data.teacher,
      token: data.token,
    };
    state.hasExistingTeachers = true;
    state.loginIdNumber = "";
    state.loginPassword = "";
    localStorage.setItem(LOGGED_IN_TEACHER_KEY, JSON.stringify(state.loggedInTeacher));
    showMessage(`\u05e9\u05dc\u05d5\u05dd ${data.teacher.fullName}, \u05d4\u05ea\u05d7\u05d1\u05e8\u05ea \u05d1\u05d4\u05e6\u05dc\u05d7\u05d4`);
    await fetchPeople(data.token);
    await fetchMyClassStudents(state.loggedInTeacher);
  } catch (error) {
    console.error("Error logging in:", error);
    showMessage(text.loginError);
  }
}

function handleLogout() {
  state.loggedInTeacher = null;
  state.people = [];
  state.myClassStudents = [];
  localStorage.removeItem(LOGGED_IN_TEACHER_KEY);
  showMessage(text.logout);
}

async function handleSendLocation(personId) {
  const person = state.people.find((item) => String(item.id) === String(personId));
  if (!person) return;

  try {
    await updateLocation(createRandomLocationPayload(person));
    showMessage(`\u05de\u05d9\u05e7\u05d5\u05dd \u05e2\u05d5\u05d3\u05db\u05df \u05e2\u05d1\u05d5\u05e8 ${person.fullName}`);
    await fetchPeople();
    await fetchMyClassStudents();
  } catch (error) {
    console.error("Error sending location:", error);
    showMessage(text.locationError);
  }
}

function renderClassOptions(selectedValue = "", includeAllOption = false) {
  const firstOption = includeAllOption
    ? `<option value="">${text.allClasses}</option>`
    : `<option value="">${text.chooseClass}</option>`;

  return (
    firstOption +
    CLASS_OPTIONS.map((classItem) => {
      const selected = selectedValue === classItem ? "selected" : "";
      return `<option value="${escapeHtml(classItem)}" ${selected}>${escapeHtml(classItem)}</option>`;
    }).join("")
  );
}

function renderAddPersonForm() {
  const isInitialSetup = !state.hasExistingTeachers;
  const isTeacher = isInitialSetup || state.personType === PERSON_TYPES.TEACHER;

  return `
    <form id="add-person-form">
      <h2 class="form-title">${isTeacher ? text.addTeacher : text.addPerson}</h2>

      ${
        isInitialSetup
          ? `<p class="form-note">${text.teacherFirst}</p>`
          : `
            <label class="form-label" for="person-type">${text.personType}</label>
            <select id="person-type" class="form-input">
              <option value="${PERSON_TYPES.STUDENT}" ${!isTeacher ? "selected" : ""}>${text.student}</option>
              <option value="${PERSON_TYPES.TEACHER}" ${isTeacher ? "selected" : ""}>${text.teacher}</option>
            </select>
          `
      }

      <label class="form-label" for="full-name">${text.fullName}</label>
      <input id="full-name" class="form-input" value="${escapeHtml(state.fullName)}" placeholder="${text.fullName}" />

      <label class="form-label" for="id-number">${text.idNumber}</label>
      <input id="id-number" class="form-input" value="${escapeHtml(state.idNumber)}" placeholder="${text.idNumber}" />

      <label class="form-label" for="class-name">${text.className}</label>
      <select id="class-name" class="form-input">
        ${renderClassOptions(state.className)}
      </select>

      ${
        isTeacher
          ? `
            <label class="form-label" for="password">${text.password}</label>
            <input id="password" type="password" class="form-input" value="${escapeHtml(state.password)}" placeholder="${text.password}" />
          `
          : ""
      }

      <button class="primary-button" type="submit">
        ${isTeacher ? text.submitTeacher : text.submitStudent}
      </button>
    </form>
  `;
}

function renderLoginForm() {
  if (state.loggedInTeacher) {
    return `
      <div>
        <h2 class="form-title">${text.loginTitle}</h2>
        <div class="logged-in-box">
          ${text.connectedAs} <strong>${escapeHtml(state.loggedInTeacher.fullName)}</strong>
        </div>
        <button id="logout-button" class="primary-button primary-button--muted">${text.disconnect}</button>
      </div>
    `;
  }

  return `
    <form id="login-form">
      <h2 class="form-title">${text.loginTitle}</h2>

      <label class="form-label" for="login-id-number">${text.idNumber}</label>
      <input id="login-id-number" class="form-input" value="${escapeHtml(state.loginIdNumber)}" placeholder="${text.idNumber}" />

      <label class="form-label" for="login-password">${text.password}</label>
      <input id="login-password" type="password" class="form-input" value="${escapeHtml(state.loginPassword)}" placeholder="${text.password}" />

      <button class="primary-button" type="submit">${text.login}</button>
    </form>
  `;
}

function renderPersonCard(person, farStudentIds, buttonText) {
  const isFar = farStudentIds.includes(person.id);
  const statusClass = isFar
    ? "status-badge--danger"
    : hasLocation(person)
      ? "status-badge--success"
      : "status-badge--neutral";
  const statusText = isFar ? text.far : hasLocation(person) ? text.locationExists : text.noLocation;

  return `
    <article class="person-card ${isFar ? "person-card--danger" : ""}">
      <div class="person-card__header">
        <strong class="person-card__name">${escapeHtml(person.fullName)}</strong>
        <span class="status-badge ${statusClass}">${statusText}</span>
      </div>
      <p class="person-card__text">${text.idNumber}: ${escapeHtml(person.idNumber)}</p>
      <p class="person-card__text">${text.className}: ${escapeHtml(person.className)}</p>
      <p class="person-card__small-text">${text.lastUpdate} ${escapeHtml(person.lastUpdate || text.noUpdate)}</p>
      <button class="location-button" data-person-id="${person.id}">${buttonText}</button>
    </article>
  `;
}

function renderProtectedContent() {
  const teachers = getTeachers();
  const filteredStudents = getFilteredStudents();
  const farStudents = getFarStudents();
  const farStudentIds = farStudents.map((student) => student.id);

  return `
    <section class="teacher-class-summary">
      <strong>${text.myClassStudents} (${escapeHtml(state.loggedInTeacher.className)}):</strong>
      <span>${state.myClassStudents.length}</span>
    </section>

    ${
      farStudents.length > 0
        ? `
          <div class="distance-alert">
            <strong>${text.farStudents}</strong>
            <div class="distance-alert__names">
              ${farStudents
                .map((student) => `<span class="distance-alert__name">${escapeHtml(student.fullName)}</span>`)
                .join("")}
            </div>
          </div>
        `
        : ""
    }

    <section class="filter-box">
      <label class="filter-box__label" for="class-filter">${text.filterByClass}</label>
      <select id="class-filter" class="filter-box__input">
        ${renderClassOptions(state.selectedClass, true)}
      </select>
    </section>

    <section class="lists-wrapper">
      <div class="list-panel">
        <div class="panel-header">
          <h2 class="section-title">${text.studentList}</h2>
          <span class="count-badge">${filteredStudents.length}</span>
        </div>
        <div class="cards-grid">
          ${
            filteredStudents.length === 0
              ? `<p class="empty-text">${text.noStudents}</p>`
              : filteredStudents
                  .map((student) => renderPersonCard(student, farStudentIds, text.sendLocation))
                  .join("")
          }
        </div>
      </div>

      <div class="list-panel">
        <div class="panel-header">
          <h2 class="section-title">${text.teacherList}</h2>
          <span class="count-badge">${teachers.length}</span>
        </div>
        <div class="teacher-list">
          ${
            teachers.length === 0
              ? `<p class="empty-text">${text.noTeachers}</p>`
              : teachers.map((teacher) => renderPersonCard(teacher, farStudentIds, text.updateLocation)).join("")
          }
        </div>
      </div>
    </section>

    <section class="map-section">
      <div class="map-wrapper">
        <h2 class="map-title">${text.mapTitle}</h2>
        <div id="map" class="map-canvas"></div>
      </div>
    </section>
  `;
}

function render() {
  const root = document.querySelector("#root");
  const students = getStudents();
  const teachers = getTeachers();
  const farStudents = getFarStudents();

  if (map) {
    map.remove();
    map = null;
  }

  root.innerHTML = `
    <div class="app-page">
      <header class="app-header">
        <h1 class="main-title">${text.title}</h1>
        <p class="header-kicker">${text.kicker}</p>
        <p class="school-badge">${text.school}</p>
        <p class="header-subtitle">${text.subtitle}</p>
      </header>

      <section class="stats-wrapper">
        <div class="stat-card">
          <span class="stat-card__number">${students.length}</span>
          <span class="stat-card__label">${text.students}</span>
        </div>
        <div class="stat-card">
          <span class="stat-card__number">${teachers.length}</span>
          <span class="stat-card__label">${text.teachers}</span>
        </div>
        <div class="stat-card ${farStudents.length > 0 ? "stat-card--danger" : ""}">
          <span class="stat-card__number">${farStudents.length}</span>
          <span class="stat-card__label">${text.distanceAlerts}</span>
        </div>
      </section>

      ${state.message ? `<div class="message">${escapeHtml(state.message)}</div>` : ""}

      <section class="top-forms-wrapper">
        ${
          state.loggedInTeacher || !state.hasExistingTeachers
            ? `<div class="form-card">${renderAddPersonForm()}</div>`
            : ""
        }
        <div class="form-card">${renderLoginForm()}</div>
      </section>

      ${
        !state.loggedInTeacher && state.hasExistingTeachers
          ? `<div class="locked-notice">${text.locked}</div>`
          : ""
      }

      ${state.loggedInTeacher ? renderProtectedContent() : ""}
    </div>
  `;

  connectEvents();

  if (state.loggedInTeacher) {
    renderMap(students, farStudents.map((student) => student.id));
  }
}

function connectEvents() {
  document.querySelector("#add-person-form")?.addEventListener("submit", handleAddPerson);
  document.querySelector("#login-form")?.addEventListener("submit", handleLogin);
  document.querySelector("#logout-button")?.addEventListener("click", handleLogout);

  document.querySelector("#person-type")?.addEventListener("change", (event) => {
    state.personType = event.target.value;
    render();
  });

  document.querySelector("#full-name")?.addEventListener("input", (event) => {
    state.fullName = event.target.value.trim();
  });

  document.querySelector("#id-number")?.addEventListener("input", (event) => {
    state.idNumber = event.target.value.trim();
  });

  document.querySelector("#class-name")?.addEventListener("change", (event) => {
    state.className = event.target.value;
  });

  document.querySelector("#password")?.addEventListener("input", (event) => {
    state.password = event.target.value;
  });

  document.querySelector("#login-id-number")?.addEventListener("input", (event) => {
    state.loginIdNumber = event.target.value.trim();
  });

  document.querySelector("#login-password")?.addEventListener("input", (event) => {
    state.loginPassword = event.target.value;
  });

  document.querySelector("#class-filter")?.addEventListener("change", (event) => {
    state.selectedClass = event.target.value;
    render();
  });

  document.querySelectorAll(".location-button").forEach((button) => {
    button.addEventListener("click", () => handleSendLocation(button.dataset.personId));
  });
}

function renderMap(students, farStudentIds) {
  const mapElement = document.querySelector("#map");
  if (!mapElement) return;

  const defaultCenter = [31.7683, 35.2137];
  const validLocations = students.filter(
    (student) =>
      typeof student.lat === "number" &&
      typeof student.lng === "number" &&
      !Number.isNaN(student.lat) &&
      !Number.isNaN(student.lng)
  );

  map = L.map(mapElement).setView(defaultCenter, 11);

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "&copy; OpenStreetMap contributors",
  }).addTo(map);

  const blueIcon = new L.Icon({
    iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
    iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
    shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41],
  });

  const redIcon = new L.Icon({
    iconRetinaUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png",
    iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png",
    shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41],
  });

  validLocations.forEach((student) => {
    const isFar = farStudentIds.includes(student.id);

    L.marker([student.lat, student.lng], { icon: isFar ? redIcon : blueIcon })
      .addTo(map)
      .bindPopup(`
        <strong>${escapeHtml(student.fullName)}</strong><br />
        ${text.className}: ${escapeHtml(student.className)}<br />
        ${text.lastUpdate} ${escapeHtml(student.lastUpdate || text.noUpdate)}<br />
        ${text.status} ${isFar ? text.far : text.ok}
      `);
  });

  if (validLocations.length === 1) {
    map.setView([validLocations[0].lat, validLocations[0].lng], 13);
  }

  if (validLocations.length > 1) {
    const bounds = L.latLngBounds(
      validLocations.map((location) => [location.lat, location.lng])
    );
    map.fitBounds(bounds, { padding: [50, 50] });
  }
}

async function startApp() {
  state.hasExistingTeachers = Boolean(state.loggedInTeacher);
  render();
  await fetchSetupStatus();

  if (state.loggedInTeacher?.token) {
    await fetchPeople();
    await fetchMyClassStudents();
  }

  setInterval(() => {
    if (!state.loggedInTeacher?.token) return;

    fetchPeople();
    fetchMyClassStudents();
  }, 5000);
}

startApp();
