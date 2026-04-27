const text = {
  title: "\u05db\u05e0\u05d9\u05e1\u05ea \u05de\u05d5\u05e8\u05d4",
  loggedInPrefix: "\u05de\u05d7\u05d5\u05d1\u05e8\u05ea \u05db\u05de\u05d5\u05e8\u05d4:",
  logout: "\u05d4\u05ea\u05e0\u05ea\u05e7\u05d5\u05ea",
  idNumber: "\u05ea\u05e2\u05d5\u05d3\u05ea \u05d6\u05d4\u05d5\u05ea \u05de\u05d5\u05e8\u05d4",
  idPlaceholder: "\u05ea\u05e2\u05d5\u05d3\u05ea \u05d6\u05d4\u05d5\u05ea",
  password: "\u05e1\u05d9\u05e1\u05de\u05d4",
  login: "\u05db\u05e0\u05d9\u05e1\u05d4 \u05dc\u05de\u05d0\u05d2\u05e8",
};

function LoginForm({
  loggedInTeacher,
  loginIdNumber,
  setLoginIdNumber,
  loginPassword,
  setLoginPassword,
  handleLogin,
  handleLogout,
}) {
  // This form either shows the current teacher or asks for login details.
  return (
    <>
      <h2 className="form-title">{text.title}</h2>

      {loggedInTeacher ? (
        <>
          {/* When a teacher is logged in, the protected parts of the app are visible. */}
          <div className="logged-in-box">
            {text.loggedInPrefix} <strong>{loggedInTeacher.fullName}</strong>
          </div>

          <button className="primary-button primary-button--muted" onClick={handleLogout}>
            {text.logout}
          </button>
        </>
      ) : (
        <>
          {/* Login is checked by the server against registered teachers. */}
          <label className="form-label">{text.idNumber}</label>
          <input
            type="text"
            placeholder={text.idPlaceholder}
            value={loginIdNumber}
            onChange={(event) => setLoginIdNumber(event.target.value)}
            className="form-input"
          />

          <label className="form-label">{text.password}</label>
          <input
            type="password"
            placeholder={text.password}
            value={loginPassword}
            onChange={(event) => setLoginPassword(event.target.value)}
            className="form-input"
          />

          <button className="primary-button" onClick={handleLogin}>
            {text.login}
          </button>
        </>
      )}
    </>
  );
}

export default LoginForm;
