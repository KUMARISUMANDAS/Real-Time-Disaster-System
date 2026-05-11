import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

const SEVERITY_COLORS = {
  5: '#ef4444',
  4: '#f97316',
  3: '#f59e0b',
  2: '#3b82f6',
  1: '#10b981'
};

const CATEGORY_ICONS = {
  earthquake: '🔴',
  flood: '🌊',
  wildfire: '🔥',
  hurricane: '🌀',
  tornado: '🌪️',
  tsunami: '🌊',
  pandemic: '🦠',
  industrial: '🏭',
  drought: '☀️',
  volcanic: '🌋',
  landslide: '⛰️',
  other: '⚠️'
};

// Helper function to add small random offset to coordinates
// so disasters at the same location don't completely overlap
const jitterCoordinates = (lat, lng, seed = 0) => {
  // Use seed to ensure same location always gets same offset
  const random = Math.sin(lat * lng + seed) * 10000;
  const offset = (random - Math.floor(random)) * 0.015; // ~1.5km radius
  return {
    lat: lat + (offset * Math.cos(lat)),
    lng: lng + (offset * Math.sin(lng))
  };
};

// Validate that a disaster has usable lat/lng for the map
const hasValidCoords = (d) => {
  const lat = d?.location?.lat;
  const lng = d?.location?.lng;
  return (
    typeof lat === 'number' && isFinite(lat) && lat >= -90 && lat <= 90 &&
    typeof lng === 'number' && isFinite(lng) && lng >= -180 && lng <= 180
  );
};

export default function DisasterMap({ disasters }) {
  if (!disasters || disasters.length === 0) {
    return (
      <div className="card">
        <div className="card-header">
          <h3>🗺️ Global Disaster Map</h3>
        </div>
        <div className="card-body">
          <div className="loading-state">
            <div className="loading-spinner"></div>
            <span>Loading map data...</span>
          </div>
        </div>
      </div>
    );
  }

  const validDisasters = disasters.filter(hasValidCoords);

  return (
    <div className="card">
      <div className="card-header">
        <h3>🗺️ Global Disaster Map</h3>
        <span style={{ fontSize: '0.79rem', color: 'var(--text-muted)' }}>
          {validDisasters.length} of {disasters.length} events mapped
        </span>
      </div>
      <div className="card-body" style={{ padding: 0 }}>
        <div className="disaster-map">
          <MapContainer
            center={[20, 0]}
            zoom={2}
            scrollWheelZoom={true}
            style={{ height: '100%', width: '100%' }}
          >
            <TileLayer
              attribution='&copy; <a href="https://carto.com/">CARTO</a>'
              url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            />
            {validDisasters.map((disaster, idx) => {
              const jittered = jitterCoordinates(disaster.location.lat, disaster.location.lng, idx);
              return (
              <CircleMarker
                key={disaster._id || idx}
                center={[jittered.lat, jittered.lng]}
                radius={Math.max(6, disaster.severity * 4)}
                pathOptions={{
                  color: SEVERITY_COLORS[disaster.severity] || '#f59e0b',
                  fillColor: SEVERITY_COLORS[disaster.severity] || '#f59e0b',
                  fillOpacity: 0.5,
                  weight: 2
                }}
              >
                <Popup>
                  <div className="map-marker-popup">
                    <h4>{CATEGORY_ICONS[disaster.category] || '⚠️'} {disaster.title}</h4>
                    <p><strong>Location:</strong> {disaster.location.name}</p>
                    <p><strong>Severity:</strong> {disaster.severity}/5</p>
                    <p><strong>Affected:</strong> {(disaster.affectedCount || 0).toLocaleString()}</p>
                    <p><strong>Source:</strong> {disaster.source}</p>
                    <span 
                      className={`popup-badge`}
                      style={{
                        background: disaster.status === 'active' ? '#fef2f2' : disaster.status === 'monitoring' ? '#fffbeb' : '#f0fdf4',
                        color: disaster.status === 'active' ? '#ef4444' : disaster.status === 'monitoring' ? '#f59e0b' : '#10b981'
                      }}
                    >
                      {disaster.status}
                    </span>
                  </div>
                </Popup>
              </CircleMarker>
            );
            })}
          </MapContainer>
        </div>
      </div>
    </div>
  );
}
