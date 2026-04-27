import { PERSON_TYPES } from "../constants";

const text = {
  addStudent: "\u05d4\u05d5\u05e1\u05e4\u05ea \u05ea\u05dc\u05de\u05d9\u05d3\u05d4",
  addTeacher: "\u05d4\u05d5\u05e1\u05e4\u05ea \u05de\u05d5\u05e8\u05d4",
  userType: "\u05e1\u05d5\u05d2 \u05de\u05e9\u05ea\u05de\u05e9",
  teacher: "\u05de\u05d5\u05e8\u05d4",
  student: "\u05ea\u05dc\u05de\u05d9\u05d3\u05d4",
  fullName: "\u05e9\u05dd \u05de\u05dc\u05d0",
  fullNamePlaceholder: "\u05e9\u05dd \u05e4\u05e8\u05d8\u05d9 \u05d5\u05de\u05e9\u05e4\u05d7\u05d4",
  idNumber: "\u05ea\u05e2\u05d5\u05d3\u05ea \u05d6\u05d4\u05d5\u05ea",
  idPlaceholder: "\u05de\u05e1\u05e4\u05e8 \u05ea\u05e2\u05d5\u05d3\u05ea \u05d6\u05d4\u05d5\u05ea",
  className: "\u05db\u05d9\u05ea\u05d4",
  chooseClass: "\u05d1\u05d7\u05e8\u05d9 \u05db\u05d9\u05ea\u05d4",
  teacherPassword: "\u05e1\u05d9\u05e1\u05de\u05d4 \u05dc\u05de\u05d5\u05e8\u05d4",
  passwordPlaceholder: "\u05e1\u05d9\u05e1\u05de\u05d4 \u05d1\u05d0\u05d5\u05e8\u05da 4 \u05ea\u05d5\u05d5\u05d9\u05dd \u05dc\u05e4\u05d7\u05d5\u05ea",
};

function AddPersonForm({
  personType,
  setPersonType,
  fullName,
  setFullName,
  idNumber,
  setIdNumber,
  className,
  setClassName,
  password,
  setPassword,
  classOptions,
  handleAddPerson,
  teachers,
}) {
  // This component is controlled by App.jsx:
  // all field values and setter functions arrive through props.
  const isTeacher = personType === PERSON_TYPES.TEACHER;

  return (
    <>
      {/* The title changes according to the selected person type. */}
      <h2 className="form-title">
        {personType === PERSON_TYPES.STUDENT ? text.addStudent : text.addTeacher}
      </h2>

      {/* A student can be added only after at least one teacher exists. */}
      <label className="form-label">{text.userType}</label>
      <select
        value={personType}
        onChange={(event) => {
          setPersonType(event.target.value);
          setPassword("");
        }}
        className="form-input"
      >
        <option value={PERSON_TYPES.TEACHER}>{text.teacher}</option>
        {teachers.length > 0 && (
          <option value={PERSON_TYPES.STUDENT}>{text.student}</option>
        )}
      </select>

      {/* Basic identity fields shared by teachers and students. */}
      <label className="form-label">{text.fullName}</label>
      <input
        type="text"
        placeholder={text.fullNamePlaceholder}
        value={fullName}
        onChange={(event) => setFullName(event.target.value)}
        className="form-input"
      />

      <label className="form-label">{text.idNumber}</label>
      <input
        type="text"
        placeholder={text.idPlaceholder}
        value={idNumber}
        onChange={(event) => setIdNumber(event.target.value)}
        className="form-input"
      />

      {/* Class options come from constants so the client and server match. */}
      <label className="form-label">{text.className}</label>
      <select
        value={className}
        onChange={(event) => setClassName(event.target.value)}
        className="form-input"
      >
        <option value="">{text.chooseClass}</option>
        {classOptions.map((classItem) => (
          <option key={classItem} value={classItem}>
            {classItem}
          </option>
        ))}
      </select>

      {isTeacher && (
        <>
          {/* Teachers need a password because they can log into the protected system. */}
          <label className="form-label">{text.teacherPassword}</label>
          <input
            type="password"
            placeholder={text.passwordPlaceholder}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="form-input"
          />
        </>
      )}

      {/* Validation and saving happen in App.jsx, then the server persists the data. */}
      <button className="primary-button" onClick={handleAddPerson}>
        {text.addTeacher.replace(text.teacher, personType === PERSON_TYPES.STUDENT ? text.student : text.teacher)}
      </button>
    </>
  );
}

export default AddPersonForm;
