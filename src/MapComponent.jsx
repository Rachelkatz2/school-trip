import { MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import { useEffect, useMemo } from "react";
import L from "leaflet";

delete L.Icon.Default.prototype._getIconUrl;

const text = {
  title: "\u05de\u05e4\u05ea \u05de\u05d9\u05e7\u05d5\u05de\u05d9\u05dd",
  className: "\u05db\u05d9\u05ea\u05d4:",
  lastUpdate: "\u05e2\u05d3\u05db\u05d5\u05df \u05d0\u05d7\u05e8\u05d5\u05df:",
  noUpdate: "\u05d0\u05d9\u05df \u05e2\u05d3\u05d9\u05d9\u05df",
  status: "\u05e1\u05d8\u05d8\u05d5\u05e1:",
  far: "\u05e8\u05d7\u05d5\u05e7\u05d4 \u05de\u05d4\u05de\u05d5\u05e8\u05d4",
  ok: "\u05ea\u05e7\u05d9\u05df",
};

// Default Leaflet marker used for regular student locations.
const blueIcon = new L.Icon({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

// Red marker used when a student is farther than the allowed distance.
const redIcon = new L.Icon({
  iconRetinaUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png",
  iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

function MapUpdater({ locations }) {
  const map = useMap();

  // Re-centers the map whenever new valid locations arrive.
  useEffect(() => {
    if (locations.length === 0) return;

    if (locations.length === 1) {
      map.setView([locations[0].lat, locations[0].lng], 13);
      return;
    }

    const bounds = L.latLngBounds(
      locations.map((location) => [location.lat, location.lng])
    );

    map.fitBounds(bounds, { padding: [50, 50] });
  }, [locations, map]);

  return null;
}

function MapComponent({ locations, farStudentIds }) {
  // Jerusalem area is used as a default center before locations arrive.
  const defaultCenter = [31.7683, 35.2137];

  // Only numeric coordinates can be rendered as markers.
  const validLocations = useMemo(
    () =>
      locations.filter(
        (location) =>
          typeof location.lat === "number" &&
          typeof location.lng === "number" &&
          !Number.isNaN(location.lat) &&
          !Number.isNaN(location.lng)
      ),
    [locations]
  );

  return (
    <div className="map-wrapper">
      <h2 className="map-title">{text.title}</h2>

      <MapContainer center={defaultCenter} zoom={11} className="map-canvas">
        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapUpdater locations={validLocations} />

        {validLocations.map((location) => {
          const isFar = farStudentIds.includes(location.id);

          // Each valid student location is displayed as a marker on the map.
          return (
            <Marker
              key={location.id}
              position={[location.lat, location.lng]}
              icon={isFar ? redIcon : blueIcon}
            >
              <Popup>
                <strong>{location.fullName}</strong>
                <br />
                {text.className} {location.className}
                <br />
                {text.lastUpdate} {location.lastUpdate ?? text.noUpdate}
                <br />
                {text.status} {isFar ? text.far : text.ok}
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}

export default MapComponent;
