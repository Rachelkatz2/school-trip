const fs = require("fs/promises");
const path = require("path");

const DATA_DIR = path.join(__dirname, "data");
const PEOPLE_FILE = path.join(DATA_DIR, "people.json");

// Creates the data folder/file on first run so the server can persist people.
async function ensureDataFile() {
  await fs.mkdir(DATA_DIR, { recursive: true });

  try {
    await fs.access(PEOPLE_FILE);
  } catch {
    await fs.writeFile(PEOPLE_FILE, "[]\n", "utf8");
  }
}

// Loads the saved people list from disk when the server starts.
async function loadPeople() {
  await ensureDataFile();

  const fileContent = await fs.readFile(PEOPLE_FILE, "utf8");
  const people = JSON.parse(fileContent);

  return Array.isArray(people) ? people : [];
}

// Saves every change immediately so data survives server restarts.
async function savePeople(people) {
  await ensureDataFile();
  await fs.writeFile(PEOPLE_FILE, `${JSON.stringify(people, null, 2)}\n`, "utf8");
}

module.exports = {
  loadPeople,
  savePeople,
};
