export function getDistanceKm(lat1, lng1, lat2, lng2) {
  const earthRadiusKm = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return earthRadiusKm * c;
}

export function hasLocation(person) {
  return person.lat != null && person.lng != null;
}

export function createRandomLocationPayload(person) {
  const randomLatMinutes = Math.floor(Math.random() * 10) + 40;
  const randomLngMinutes = Math.floor(Math.random() * 10) + 10;

  return {
    ID: person.idNumber,
    Coordinates: {
      Longitude: {
        Degrees: "35",
        Minutes: String(randomLngMinutes),
        Seconds: "0",
      },
      Latitude: {
        Degrees: "31",
        Minutes: String(randomLatMinutes),
        Seconds: "0",
      },
    },
    Time: new Date().toISOString(),
  };
}
