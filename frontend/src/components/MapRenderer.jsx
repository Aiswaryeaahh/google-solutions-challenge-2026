import React from 'react';

const MapRenderer = ({ pathCoordinates }) => {
  if (!pathCoordinates || pathCoordinates.length === 0) {
    return (
      <div className="map-container">
        <p>Awaiting Map Data...</p>
      </div>
    );
  }

  return (
    <div className="map-container" style={{ flexDirection: 'column' }}>
      <h3 style={{ color: 'var(--accent-safe)' }}>Safe Route Rendered</h3>
      <ul style={{ listStyle: 'none', padding: 0, textAlign: 'center' }}>
        {pathCoordinates.map((coord, idx) => (
          <li key={idx}>Waypoint {idx + 1}: {coord.lat.toFixed(4)}, {coord.lng.toFixed(4)}</li>
        ))}
      </ul>
      <p style={{ marginTop: '10px', fontSize: '0.9rem' }}>
        (Google Maps JS API would render polyline here)
      </p>
    </div>
  );
};

export default MapRenderer;
