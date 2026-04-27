import { hasLocation } from "../utils/location";

const text = {
  danger: "\u05d7\u05e8\u05d9\u05d2\u05d4",
  ok: "\u05ea\u05e7\u05d9\u05df",
  noLocation: "\u05dc\u05dc\u05d0 \u05de\u05d9\u05e7\u05d5\u05dd",
  idNumber: '\u05ea"\u05d6:',
  className: "\u05db\u05d9\u05ea\u05d4:",
  none: "\u05d0\u05d9\u05df",
};

function PersonCard({ person, isFar = false, buttonText, handleSendLocation }) {
  // One reusable card is used for both teachers and students.
  const personHasLocation = hasLocation(person);

  // The badge changes according to location status and distance alert.
  const statusClassName = isFar
    ? "status-badge status-badge--danger"
    : personHasLocation
    ? "status-badge status-badge--success"
    : "status-badge status-badge--neutral";

  const statusText = isFar ? text.danger : personHasLocation ? text.ok : text.noLocation;

  return (
    <div className={`person-card ${isFar ? "person-card--danger" : ""}`}>
      {/* The red border highlights a student who is too far from her class teacher. */}
      <div className="person-card__header">
        <strong className="person-card__name">{person.fullName}</strong>
        <span className={statusClassName}>{statusText}</span>
      </div>

      {/* Shared person details shown for both teachers and students. */}
      <p className="person-card__text">
        <strong>{text.idNumber}</strong> {person.idNumber}
      </p>

      <p className="person-card__text">
        <strong>{text.className}</strong> {person.className}
      </p>

      <p className="person-card__small-text">
        lat: {person.lat ?? text.none} | lng: {person.lng ?? text.none}
      </p>

      {/* This button simulates a location update from a tracker device. */}
      <button className="location-button" onClick={() => handleSendLocation(person)}>
        {buttonText}
      </button>
    </div>
  );
}

export default PersonCard;
