# School Trip Management System

A web system for managing teachers and students during a school trip.
Teachers can add students, update locations, view locations on a map, and get an alert when a student is more than 3 km away from a teacher in the same class.

## Technologies

- HTML
- CSS
- JavaScript
- Node.js
- Express
- SQLite
- Leaflet

## Installation

Install the client dependencies:

```bash
npm install
```

Install the server dependencies:

```bash
cd server
npm install
```

## Running The Project

Run the server from the main project folder:

```bash
node server/server.js
```

Run the client in another terminal:

```bash
npm run dev
```

Open the website:

```text
http://localhost:5173
```

The server runs on:

```text
http://localhost:5000
```

The SQLite database is created automatically when the server runs:

```text
server/data/school-trip.db
```

## How To Use

1. If the system is empty, first add a teacher.
2. Log in with the teacher's ID number and password.
3. Add students or additional teachers.
4. Use the location button to simulate a tracking device sending a location update.
5. View student locations on the map.
6. If a student is more than 3 km away from a teacher in the same class, an alert is shown.

## Screenshots

### Login

![Login screen](screenshots/login.png)

### Dashboard

![Dashboard](screenshots/dashboard.png)

### Students And Distance Alert

![Students and distance alert](screenshots/students-alert.png)

### Map

![Map](screenshots/map.png)

## API

After a teacher logs in, the server returns a token.
Protected requests use this header:

```text
x-teacher-token: token-from-login
```

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/setup-status` | Checks if a teacher already exists |
| `POST` | `/login` | Logs in a teacher |
| `GET` | `/people` | Returns all saved people for logged-in teachers only |
| `POST` | `/people` | Adds a student or teacher |
| `GET` | `/teachers/:idNumber/students` | Returns the students in the teacher's class |
| `POST` | `/locations` | Updates a location |

Example location payload:

```json
{
  "ID": "123456789",
  "Coordinates": {
    "Longitude": {
      "Degrees": "34",
      "Minutes": "46",
      "Seconds": "44"
    },
    "Latitude": {
      "Degrees": "32",
      "Minutes": "5",
      "Seconds": "123"
    }
  },
  "Time": "2024-12-05T15:30:00Z"
}
```

## Assumptions And Shortcuts

- The location button simulates an external tracking device.
- The button sends the same JSON format that an external device would send.
- The map and lists refresh every 5 seconds.
- Distance is checked only when both the student and a teacher from the same class have locations.
- The login token is temporary. If the server restarts, the teacher may need to log in again.
- The database file is created automatically and is not uploaded to GitHub.


