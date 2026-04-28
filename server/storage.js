const fs = require("fs");
const path = require("path");
const { DatabaseSync } = require("node:sqlite");

const DATA_DIR = path.join(__dirname, "data");
const DB_FILE = path.join(DATA_DIR, "school-trip.db");

let database;

function getDatabase() {
  fs.mkdirSync(DATA_DIR, { recursive: true });

  if (!database) {
    database = new DatabaseSync(DB_FILE);
    database.exec(`
      CREATE TABLE IF NOT EXISTS people (
        id INTEGER PRIMARY KEY,
        type TEXT NOT NULL,
        fullName TEXT NOT NULL,
        idNumber TEXT NOT NULL UNIQUE,
        className TEXT NOT NULL,
        password TEXT,
        lat REAL,
        lng REAL,
        lastUpdate TEXT
      )
    `);
  }

  return database;
}

function rowToPerson(row) {
  return {
    id: row.id,
    type: row.type,
    fullName: row.fullName,
    idNumber: row.idNumber,
    className: row.className,
    password: row.password,
    lat: row.lat,
    lng: row.lng,
    lastUpdate: row.lastUpdate,
  };
}

async function loadPeople() {
  const db = getDatabase();
  const rows = db.prepare("SELECT * FROM people ORDER BY id").all();
  return rows.map(rowToPerson);
}

async function savePeople(people) {
  const db = getDatabase();
  const insertPerson = db.prepare(`
    INSERT INTO people (
      id,
      type,
      fullName,
      idNumber,
      className,
      password,
      lat,
      lng,
      lastUpdate
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  db.exec("BEGIN");

  try {
    db.exec("DELETE FROM people");

    people.forEach((person) => {
      insertPerson.run(
        person.id,
        person.type,
        person.fullName,
        person.idNumber,
        person.className,
        person.password,
        person.lat,
        person.lng,
        person.lastUpdate
      );
    });

    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}

module.exports = {
  loadPeople,
  savePeople,
};
