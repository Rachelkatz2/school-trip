import { useCallback, useEffect, useMemo, useState } from "react";
import {
  addPerson,
  getPeople,
  getSetupStatus,
  getTeacherStudents,
  loginTeacher,
  updateLocation,
} from "./api";
import MapComponent from "./MapComponent";
import { CLASS_OPTIONS, MAX_ALLOWED_DISTANCE_KM, PERSON_TYPES } from "./constants";
import AddPersonForm from "./components/AddPersonForm";
import LoginForm from "./components/LoginForm";
import PersonCard from "./components/PersonCard";
import { createRandomLocationPayload, getDistanceKm, hasLocation } from "./utils/location";

const LOGGED_IN_TEACHER_KEY = "hadasim.loggedInTeacher";

// UI text is kept in one object so the JSX stays shorter and cleaner.
const text = {
  setupStatusError: "\u05d0\u05d9\u05e8\u05e2\u05d4 \u05e9\u05d2\u05d9\u05d0\u05d4 \u05d1\u05d1\u05d3\u05d9\u05e7\u05ea \u05de\u05e6\u05d1 \u05d4\u05de\u05e2\u05e8\u05db\u05ea",
  loginRequired: "\u05d9\u05e9 \u05dc\u05d4\u05ea\u05d7\u05d1\u05e8 \u05db\u05de\u05d5\u05e8\u05d4 \u05db\u05d3\u05d9 \u05dc\u05e6\u05e4\u05d5\u05ea \u05d1\u05de\u05d0\u05d2\u05e8",
  loadError: "\u05d0\u05d9\u05e8\u05e2\u05d4 \u05e9\u05d2\u05d9\u05d0\u05d4 \u05d1\u05d8\u05e2\u05d9\u05e0\u05ea \u05d4\u05e0\u05ea\u05d5\u05e0\u05d9\u05dd",
  fillAllFields: "\u05e0\u05d0 \u05dc\u05de\u05dc\u05d0 \u05d0\u05ea \u05db\u05dc \u05d4\u05e9\u05d3\u05d5\u05ea",
  invalidId: "\u05ea\u05e2\u05d5\u05d3\u05ea \u05d6\u05d4\u05d5\u05ea \u05d7\u05d9\u05d9\u05d1\u05ea \u05dc\u05d4\u05db\u05d9\u05dc 9 \u05e1\u05e4\u05e8\u05d5\u05ea",
  shortPassword: "\u05dc\u05de\u05d5\u05e8\u05d4 \u05d9\u05e9 \u05dc\u05d4\u05d6\u05d9\u05df \u05e1\u05d9\u05e1\u05de\u05d4 \u05d1\u05d0\u05d5\u05e8\u05da 4 \u05ea\u05d5\u05d5\u05d9\u05dd \u05dc\u05e4\u05d7\u05d5\u05ea",
  added: "\u05e0\u05d5\u05e1\u05e3 \u05d1\u05d4\u05e6\u05dc\u05d7\u05d4",
  duplicateId: "\u05ea\u05e2\u05d5\u05d3\u05ea \u05d6\u05d4\u05d5\u05ea \u05d6\u05d5 \u05db\u05d1\u05e8 \u05e7\u05d9\u05d9\u05de\u05ea \u05d1\u05de\u05e2\u05e8\u05db\u05ea",
  addError: "\u05d0\u05d9\u05e8\u05e2\u05d4 \u05e9\u05d2\u05d9\u05d0\u05d4 \u05d1\u05d4\u05d5\u05e1\u05e4\u05ea \u05d4\u05e0\u05ea\u05d5\u05df",
  loginMissing: "\u05e0\u05d0 \u05dc\u05d4\u05d6\u05d9\u05df \u05ea\u05e2\u05d5\u05d3\u05ea \u05d6\u05d4\u05d5\u05ea \u05d5\u05e1\u05d9\u05e1\u05de\u05d4",
  loginError: "\u05e4\u05e8\u05d8\u05d9 \u05d4\u05d4\u05ea\u05d7\u05d1\u05e8\u05d5\u05ea \u05e9\u05d2\u05d5\u05d9\u05d9\u05dd \u05d0\u05d5 \u05e9\u05d0\u05d9\u05e0\u05da \u05de\u05d5\u05e8\u05d4 \u05e8\u05e9\u05d5\u05de\u05d4",
  logout: "\u05d4\u05ea\u05e0\u05ea\u05e7\u05ea \u05de\u05d4\u05de\u05e2\u05e8\u05db\u05ea",
  locationError: "\u05d0\u05d9\u05e8\u05e2\u05d4 \u05e9\u05d2\u05d9\u05d0\u05d4 \u05d1\u05e2\u05d3\u05db\u05d5\u05df \u05d4\u05de\u05d9\u05e7\u05d5\u05dd",
  title: "\u05de\u05e2\u05e8\u05db\u05ea \u05d8\u05d9\u05d5\u05dc \u05e9\u05e0\u05ea\u05d9",
  kicker: "\u05e0\u05d9\u05d4\u05d5\u05dc \u05d5\u05d0\u05d9\u05db\u05d5\u05df \u05ea\u05dc\u05de\u05d9\u05d3\u05d5\u05ea",
  school: "\u05d1\u05d9\u05ea \u05e1\u05e4\u05e8 \u05d1\u05e0\u05d5\u05ea \u05de\u05e9\u05d4",
  subtitle: "\u05de\u05de\u05e9\u05e7 \u05dc\u05de\u05d5\u05e8\u05d5\u05ea \u05dc\u05e8\u05d9\u05e9\u05d5\u05dd \u05ea\u05dc\u05de\u05d9\u05d3\u05d5\u05ea \u05d5\u05de\u05d5\u05e8\u05d5\u05ea, \u05e2\u05d3\u05db\u05d5\u05df \u05de\u05d9\u05e7\u05d5\u05de\u05d9\u05dd \u05d1\u05d6\u05de\u05df \u05d0\u05de\u05ea \u05d5\u05d6\u05d9\u05d4\u05d5\u05d9 \u05d7\u05e8\u05d9\u05d2\u05d5\u05ea \u05de\u05e8\u05d7\u05e7",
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
  sendLocation: "\u05e9\u05dc\u05d7\u05d9 \u05d0\u05d9\u05db\u05d5\u05df",
  updateLocation: "\u05e2\u05d3\u05db\u05e0\u05d9 \u05de\u05d9\u05e7\u05d5\u05dd",
};

function getSavedTeacher() {
  // Keeps the teacher logged in after refreshing the browser.
  const savedTeacher = localStorage.getItem(LOGGED_IN_TEACHER_KEY);
  return savedTeacher ? JSON.parse(savedTeacher) : null;
}

function App() {
  // Form fields for adding a teacher or student.
  const [selectedClass, setSelectedClass] = useState("");
  const [personType, setPersonType] = useState(PERSON_TYPES.TEACHER);
  const [fullName, setFullName] = useState("");
  const [idNumber, setIdNumber] = useState("");
  const [className, setClassName] = useState("");
  const [password, setPassword] = useState("");

  const [loginIdNumber, setLoginIdNumber] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loggedInTeacher, setLoggedInTeacher] = useState(getSavedTeacher);

  // Main data loaded from the server.
  const [hasExistingTeachers, setHasExistingTeachers] = useState(Boolean(loggedInTeacher));
  const [people, setPeople] = useState([]);
  const [myClassStudents, setMyClassStudents] = useState([]);
  const [message, setMessage] = useState("");

  // Shows one temporary status/error message at the top of the screen.
  const showMessage = useCallback((value) => {
    setMessage(value);
  }, []);

  // Checks whether the system already has a teacher.
  // If not, the app allows creating the first teacher without login.
  const fetchSetupStatus = useCallback(async () => {
    try {
      const status = await getSetupStatus();
      setHasExistingTeachers(status.hasTeachers);
    } catch (error) {
      console.error("Error fetching setup status:", error);
      showMessage(text.setupStatusError);
    }
  }, [showMessage]);

  // Loads the full database from the protected API.
  // After setup, the teacher ID is required by the server.
  const fetchPeople = useCallback(
    async (teacherIdNumber = loggedInTeacher?.idNumber) => {
      if (hasExistingTeachers && !teacherIdNumber) return;

      try {
        const data = await getPeople(teacherIdNumber);
        setPeople(data);
      } catch (error) {
        console.error("Error fetching people:", error);

        if (error.status === 401) {
          setLoggedInTeacher(null);
          localStorage.removeItem(LOGGED_IN_TEACHER_KEY);
          showMessage(text.loginRequired);
          return;
        }

        showMessage(text.loadError);
      }
    },
    [hasExistingTeachers, loggedInTeacher, showMessage]
  );

  // Uses the dedicated API endpoint required by the exercise:
  // each teacher can retrieve the students in her own class.
  const fetchMyClassStudents = useCallback(
    async (teacherIdNumber = loggedInTeacher?.idNumber) => {
      if (!teacherIdNumber) {
        setMyClassStudents([]);
        return;
      }

      try {
        const data = await getTeacherStudents(teacherIdNumber);
        setMyClassStudents(data);
      } catch (error) {
        console.error("Error fetching teacher class students:", error);
        setMyClassStudents([]);
      }
    },
    [loggedInTeacher]
  );

  // Initial setup check runs when the app starts.
  useEffect(() => {
    const setupStatusFetch = setTimeout(fetchSetupStatus, 0);
    return () => clearTimeout(setupStatusFetch);
  }, [fetchSetupStatus]);

  // Polling keeps the map and lists updated while the app is open.
  useEffect(() => {
    const initialFetch = setTimeout(() => {
      fetchPeople();
      fetchMyClassStudents();
    }, 0);

    const interval = setInterval(() => {
      fetchPeople();
      fetchMyClassStudents();
    }, 5000);

    return () => {
      clearTimeout(initialFetch);
      clearInterval(interval);
    };
  }, [fetchPeople, fetchMyClassStudents]);

  // Automatically clears success/error messages after a short delay.
  useEffect(() => {
    if (!message) return;

    const timer = setTimeout(() => {
      setMessage("");
    }, 2200);

    return () => clearTimeout(timer);
  }, [message]);

  // Split the server data into students and teachers for easier rendering.
  const students = useMemo(
    () => people.filter((person) => person.type === PERSON_TYPES.STUDENT),
    [people]
  );

  const teachers = useMemo(
    () => people.filter((person) => person.type === PERSON_TYPES.TEACHER),
    [people]
  );

  // Derived lists are memoized because they are recalculated from the same people array.
  const filteredStudents = useMemo(
    () =>
      selectedClass
        ? students.filter((student) => student.className === selectedClass)
        : students,
    [selectedClass, students]
  );

  // A student is far only if no teacher from the same class is within the allowed distance.
  const farStudents = useMemo(
    () =>
      students.filter((student) => {
        if (!hasLocation(student)) return false;

        const teachersInSameClass = teachers.filter(
          (teacher) => teacher.className === student.className && hasLocation(teacher)
        );

        if (teachersInSameClass.length === 0) return false;

        const isNearTeacherInClass = teachersInSameClass.some((teacher) => {
          const distance = getDistanceKm(
            teacher.lat,
            teacher.lng,
            student.lat,
            student.lng
          );

          return distance <= MAX_ALLOWED_DISTANCE_KM;
        });

        return !isNearTeacherInClass;
      }),
    [students, teachers]
  );

  const farStudentIds = useMemo(
    () => farStudents.map((student) => student.id),
    [farStudents]
  );

  const resetAddPersonForm = () => {
    setFullName("");
    setIdNumber("");
    setClassName("");
    setPassword("");
  };

  // Sends the add-person form to the server and refreshes the displayed data.
  const handleAddPerson = async () => {
    if (!fullName || !idNumber || !className) {
      showMessage(text.fillAllFields);
      return;
    }

    if (!/^\d{9}$/.test(idNumber)) {
      showMessage(text.invalidId);
      return;
    }

    if (personType === PERSON_TYPES.TEACHER && password.length < 4) {
      showMessage(text.shortPassword);
      return;
    }

    try {
      await addPerson(
        {
          type: personType,
          fullName,
          idNumber,
          className,
          password: personType === PERSON_TYPES.TEACHER ? password : undefined,
        },
        loggedInTeacher?.idNumber
      );

      showMessage(text.added);
      resetAddPersonForm();
      await fetchSetupStatus();
      await fetchPeople();
      await fetchMyClassStudents();
    } catch (error) {
      console.error("Error adding person:", error);
      showMessage(error.status === 409 ? text.duplicateId : text.addError);
    }
  };

  // Logs a teacher in, stores her locally, and loads protected data.
  const handleLogin = async () => {
    if (!loginIdNumber || !loginPassword) {
      showMessage(text.loginMissing);
      return;
    }

    try {
      const data = await loginTeacher({
        idNumber: loginIdNumber,
        password: loginPassword,
      });

      setLoggedInTeacher(data.teacher);
      setHasExistingTeachers(true);
      localStorage.setItem(LOGGED_IN_TEACHER_KEY, JSON.stringify(data.teacher));
      showMessage(`\u05e9\u05dc\u05d5\u05dd ${data.teacher.fullName}, \u05d4\u05ea\u05d7\u05d1\u05e8\u05ea \u05d1\u05d4\u05e6\u05dc\u05d7\u05d4`);
      setLoginIdNumber("");
      setLoginPassword("");
      await fetchPeople(data.teacher.idNumber);
      await fetchMyClassStudents(data.teacher.idNumber);
    } catch (error) {
      console.error("Error logging in:", error);
      showMessage(text.loginError);
    }
  };

  // Clears the saved teacher and hides protected data.
  const handleLogout = () => {
    setLoggedInTeacher(null);
    setPeople([]);
    setMyClassStudents([]);
    localStorage.removeItem(LOGGED_IN_TEACHER_KEY);
    showMessage(text.logout);
  };

  // Simulates a tracker device sending a new location to the server.
  const handleSendLocation = async (person) => {
    try {
      await updateLocation(createRandomLocationPayload(person));
      showMessage(`\u05de\u05d9\u05e7\u05d5\u05dd \u05e2\u05d5\u05d3\u05db\u05df \u05e2\u05d1\u05d5\u05e8 ${person.fullName}`);
      await fetchPeople();
      await fetchMyClassStudents();
    } catch (error) {
      console.error("Error sending location:", error);
      showMessage(text.locationError);
    }
  };

  return (
    <div className="app-page">
      <header className="app-header">
        <h1 className="main-title">{text.title}</h1>
        <p className="header-kicker">{text.kicker}</p>
        <p className="school-badge">{text.school}</p>
        <p className="header-subtitle">{text.subtitle}</p>
      </header>

      <section className="stats-wrapper">
        <div className="stat-card">
          <span className="stat-card__number">{students.length}</span>
          <span className="stat-card__label">{text.students}</span>
        </div>

        <div className="stat-card">
          <span className="stat-card__number">{teachers.length}</span>
          <span className="stat-card__label">{text.teachers}</span>
        </div>

        <div className={`stat-card ${farStudents.length > 0 ? "stat-card--danger" : ""}`}>
          <span className="stat-card__number">{farStudents.length}</span>
          <span className="stat-card__label">{text.distanceAlerts}</span>
        </div>
      </section>

      {message && <div className="message">{message}</div>}

      <section className="top-forms-wrapper">
        {(loggedInTeacher || !hasExistingTeachers) && (
          <div className="form-card">
            <AddPersonForm
              personType={personType}
              setPersonType={setPersonType}
              fullName={fullName}
              setFullName={setFullName}
              idNumber={idNumber}
              setIdNumber={setIdNumber}
              className={className}
              setClassName={setClassName}
              password={password}
              setPassword={setPassword}
              classOptions={CLASS_OPTIONS}
              handleAddPerson={handleAddPerson}
              teachers={teachers}
            />
          </div>
        )}

        <div className="form-card">
          <LoginForm
            loggedInTeacher={loggedInTeacher}
            loginIdNumber={loginIdNumber}
            setLoginIdNumber={setLoginIdNumber}
            loginPassword={loginPassword}
            setLoginPassword={setLoginPassword}
            handleLogin={handleLogin}
            handleLogout={handleLogout}
          />
        </div>
      </section>

      {!loggedInTeacher && hasExistingTeachers && (
        <div className="locked-notice">{text.locked}</div>
      )}

      {loggedInTeacher && (
        <>
          <section className="teacher-class-summary">
            <strong>
              {text.myClassStudents} ({loggedInTeacher.className}):
            </strong>
            <span>{myClassStudents.length}</span>
          </section>

          {farStudents.length > 0 && (
            <div className="distance-alert">
              <strong>{text.farStudents}</strong>
              <div className="distance-alert__names">
                {farStudents.map((student) => (
                  <span key={student.id} className="distance-alert__name">
                    {student.fullName}
                  </span>
                ))}
              </div>
            </div>
          )}

          <section className="filter-box">
            <label className="filter-box__label">{text.filterByClass}</label>

            <select
              value={selectedClass}
              onChange={(event) => setSelectedClass(event.target.value)}
              className="filter-box__input"
            >
              <option value="">{text.allClasses}</option>
              {CLASS_OPTIONS.map((classItem) => (
                <option key={classItem} value={classItem}>
                  {classItem}
                </option>
              ))}
            </select>
          </section>

          <section className="lists-wrapper">
            <div className="list-panel">
              <div className="panel-header">
                <h2 className="section-title">{text.studentList}</h2>
                <span className="count-badge">{filteredStudents.length}</span>
              </div>

              <div className="cards-grid">
                {filteredStudents.length === 0 ? (
                  <p className="empty-text">{text.noStudents}</p>
                ) : (
                  filteredStudents.map((student) => (
                    <PersonCard
                      key={student.id}
                      person={student}
                      isFar={farStudentIds.includes(student.id)}
                      buttonText={text.sendLocation}
                      handleSendLocation={handleSendLocation}
                    />
                  ))
                )}
              </div>
            </div>

            <div className="list-panel">
              <div className="panel-header">
                <h2 className="section-title">{text.teacherList}</h2>
                <span className="count-badge">{teachers.length}</span>
              </div>

              <div className="teacher-list">
                {teachers.length === 0 ? (
                  <p className="empty-text">{text.noTeachers}</p>
                ) : (
                  teachers.map((teacher) => (
                    <PersonCard
                      key={teacher.id}
                      person={teacher}
                      buttonText={text.updateLocation}
                      handleSendLocation={handleSendLocation}
                    />
                  ))
                )}
              </div>
            </div>
          </section>

          <section className="map-section">
            <MapComponent locations={students} farStudentIds={farStudentIds} />
          </section>
        </>
      )}
    </div>
  );
}

export default App;
