const API_URL = "http://localhost:5000";

function getTeacherHeaders(token) {
  return token ? { "x-teacher-token": token } : {};
}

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

export function getPeople(token) {
  return request("/people", {
    headers: getTeacherHeaders(token),
  });
}

export function getTeacherStudents(teacherIdNumber, token) {
  return request(`/teachers/${teacherIdNumber}/students`, {
    headers: getTeacherHeaders(token),
  });
}

export function addPerson(person, token) {
  return request("/people", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...getTeacherHeaders(token),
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
