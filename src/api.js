const API_URL = "http://localhost:5000";

// Protected API calls identify the logged-in teacher using this header.
function getTeacherHeaders(teacherIdNumber) {
  return teacherIdNumber ? { "x-teacher-id-number": teacherIdNumber } : {};
}

// Shared fetch helper that turns API errors into thrown JavaScript errors.
async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, options);
  const data = await response.json();

  if (!response.ok) {
    const error = new Error(data.message || "Request failed");
    error.status = response.status;
    throw error;
  }

  return data;
}

export function getSetupStatus() {
  return request("/setup-status");
}

export function getPeople(teacherIdNumber) {
  return request("/people", {
    headers: getTeacherHeaders(teacherIdNumber),
  });
}

export function getTeacherStudents(teacherIdNumber) {
  return request(`/teachers/${teacherIdNumber}/students`, {
    headers: getTeacherHeaders(teacherIdNumber),
  });
}

export function addPerson(person, teacherIdNumber) {
  return request("/people", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...getTeacherHeaders(teacherIdNumber),
    },
    body: JSON.stringify(person),
  });
}

export function loginTeacher({ idNumber, password }) {
  return request("/login", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ idNumber, password }),
  });
}

export function updateLocation(locationPayload) {
  return request("/locations", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(locationPayload),
  });
}
