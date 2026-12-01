import React, { useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import {
  Flame,
  Waves,
  Activity,
  Wind,
  Mountain,
  Users,
  Compass,
  ArrowRight,
  Filter,
  Layers,
  MapPin,
  CloudRain
} from 'lucide-react';
import SeverityBadge from '../common/SeverityBadge';
import { useNavigate } from 'react-router-dom';

// Custom Map Controller to center on marker or reset
const ChangeView = ({ center, zoom }) => {
  const map = useMap();
  map.setView(center, zoom);
  return null;
};

// Create custom colored DivIcon for Leaflet
const createDisasterIcon = (disaster) => {
  const severityColors = {
    Critical: '#EF4444',
    High: '#F97316',
    Medium: '#F59E0B',
    Low: '#10B981',
  };

  const color = severityColors[disaster.severity] || '#3B82F6';
  const isCritical = disaster.severity === 'Critical';

  const html = `
    <div style="position: relative; width: 34px; height: 34px; display: flex; align-items: center; justify-content: center;">
      ${
        isCritical
          ? `<span style="position: absolute; width: 100%; height: 100%; border-radius: 9999px; background-color: ${color}; opacity: 0.5; animation: markerPulse 1.8s infinite;"></span>`
          : ''
      }
      <div style="width: 28px; height: 28px; border-radius: 9999px; background-color: ${color}; border: 2.5px solid #ffffff; box-shadow: 0 4px 10px rgba(0,0,0,0.3); display: flex; align-items: center; justify-content: center; color: #ffffff; font-weight: bold; font-size: 11px;">
        ${disaster.type ? disaster.type.substring(0, 1) : '!'}
      </div>
    </div>
  `;

  return L.divIcon({
    html,
    className: 'custom-leaflet-marker',
    iconSize: [34, 34],
    iconAnchor: [17, 17],
    popupAnchor: [0, -18],
  });
};

const DisasterMap = ({ disasters = [], onSelectDisaster }) => {
  const navigate = useNavigate();
  const [selectedType, setSelectedType] = useState('All');
  const [selectedSeverity, setSelectedSeverity] = useState('All');
  const [mapCenter, setMapCenter] = useState([20.5937, 78.9629]); // India overview
  const [mapZoom, setMapZoom] = useState(5);

  const disasterTypes = ['All', 'Flood', 'Heavy Rainfall', 'Earthquake', 'Cyclone', 'Landslide'];
  const severityOptions = ['All', 'Critical', 'High', 'Medium', 'Low'];

  // Filtered disasters
  const filteredDisasters = disasters.filter((d) => {
    const matchesType = selectedType === 'All' || d.type.toLowerCase() === selectedType.toLowerCase();
    const matchesSeverity = selectedSeverity === 'All' || d.severity.toLowerCase() === selectedSeverity.toLowerCase();
    return matchesType && matchesSeverity;
  });

  const getDisasterTypeIcon = (type) => {
    switch (type?.toLowerCase()) {
      case 'flood':
        return <Waves className="w-4 h-4 text-blue-500" />;
      case 'heavy rainfall':
        return <CloudRain className="w-4 h-4 text-cyan-500" />;
      case 'earthquake':
        return <Activity className="w-4 h-4 text-amber-500" />;
      case 'cyclone':
        return <Wind className="w-4 h-4 text-indigo-500" />;
      case 'landslide':
        return <Mountain className="w-4 h-4 text-orange-600" />;
      default:
        return <MapPin className="w-4 h-4 text-slate-500" />;
    }
  };

  return (
    <div className="relative w-full h-[640px] rounded-2xl overflow-hidden border border-slate-200/90 shadow-md bg-slate-100 flex flex-col">
      {/* Top Controls Overlay */}
      <div className="absolute top-4 left-4 right-4 z-[500] flex flex-wrap items-center justify-between gap-3 pointer-events-none">
        {/* Disaster Type Pills */}
        <div className="pointer-events-auto flex items-center gap-1.5 p-1.5 rounded-xl bg-white/95 backdrop-blur-md border border-slate-200 shadow-lg text-xs">
          <Filter className="w-3.5 h-3.5 text-slate-400 ml-1.5 mr-1" />
          {disasterTypes.map((type) => (
            <button
              key={type}
              onClick={() => setSelectedType(type)}
              className={`px-3 py-1.5 rounded-lg font-medium transition-all ${
                selectedType === type
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              {type}
            </button>
          ))}
        </div>

        {/* Severity Filter & Map Reset */}
        <div className="pointer-events-auto flex items-center gap-2">
          <div className="flex items-center gap-1.5 p-1.5 rounded-xl bg-white/95 backdrop-blur-md border border-slate-200 shadow-lg text-xs">
            <span className="text-slate-400 text-[11px] font-semibold uppercase px-1">Severity:</span>
            {severityOptions.map((sev) => (
              <button
                key={sev}
                onClick={() => setSelectedSeverity(sev)}
                className={`px-2.5 py-1 rounded-lg font-semibold text-xs transition-all ${
                  selectedSeverity === sev
                    ? sev === 'Critical'
                      ? 'bg-rose-600 text-white shadow-sm'
                      : sev === 'High'
                      ? 'bg-orange-500 text-white shadow-sm'
                      : sev === 'Medium'
                      ? 'bg-amber-500 text-white shadow-sm'
                      : sev === 'Low'
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'bg-slate-900 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {sev}
              </button>
            ))}
          </div>

          <button
            onClick={() => {
              setMapCenter([20.5937, 78.9629]);
              setMapZoom(5);
            }}
            title="Reset Map Center"
            className="p-2 rounded-xl bg-white/95 backdrop-blur-md border border-slate-200 shadow-lg text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors"
          >
            <Compass className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Leaflet Map Canvas */}
      <MapContainer
        center={mapCenter}
        zoom={mapZoom}
        scrollWheelZoom={true}
        className="w-full h-full"
      >
        <ChangeView center={mapCenter} zoom={mapZoom} />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {filteredDisasters.map((disaster) => (
          <Marker
            key={disaster.id}
            position={disaster.coordinates}
            icon={createDisasterIcon(disaster)}
          >
            <Popup className="custom-popup" maxWidth={340}>
              <div className="p-1 text-slate-800">
                <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2 mb-2">
                  <div className="flex items-center gap-1.5 font-bold text-sm text-slate-900">
                    {getDisasterTypeIcon(disaster.type)}
                    <span>{disaster.title}</span>
                  </div>
                  <SeverityBadge severity={disaster.severity} size="sm" />
                </div>

                <div className="space-y-1.5 text-xs text-slate-600 mb-3">
                  <p className="flex items-center gap-1 text-slate-500">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    <span>{disaster.location} ({disaster.region})</span>
                  </p>
                  <p className="line-clamp-2 text-slate-700 leading-relaxed font-normal">
                    {disaster.description}
                  </p>
                </div>

                {/* Quick telemetry grid */}
                <div className="grid grid-cols-2 gap-2 bg-slate-50 p-2 rounded-lg border border-slate-200/70 text-[11px] mb-3">
                  <div>
                    <span className="text-slate-400 block">Affected Population:</span>
                    <span className="font-bold text-slate-900">{disaster.peopleAffected.toLocaleString()}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">AI Risk Score:</span>
                    <span className="font-bold text-rose-600">{disaster.riskScore} / 100</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Precipitation:</span>
                    <span className="font-semibold text-slate-800">{disaster.rainfallLevel} mm</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Wind Velocity:</span>
                    <span className="font-semibold text-slate-800">{disaster.windSpeed} km/h</span>
                  </div>
                </div>

                {/* Action buttons */}
                <div className="flex items-center gap-2 pt-1 border-t border-slate-100">
                  <button
                    onClick={() => {
                      if (onSelectDisaster) onSelectDisaster(disaster);
                      navigate(`/resources?disasterId=${disaster.id}`);
                    }}
                    className="flex-1 px-2.5 py-1.5 rounded-lg bg-rose-600 text-white font-medium text-xs hover:bg-rose-700 transition-colors flex items-center justify-center gap-1 shadow-sm"
                  >
                    <span>Allocate Resources</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                  <button
                    onClick={() => {
                      navigate(`/xai?incidentId=${disaster.id}`);
                    }}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-100 text-slate-700 font-medium text-xs hover:bg-slate-200 transition-colors"
                  >
                    Explain AI
                  </button>
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      {/* Bottom Map Legend */}
      <div className="absolute bottom-4 left-4 z-[500] bg-white/95 backdrop-blur-md p-3 rounded-xl border border-slate-200 shadow-lg text-xs">
        <div className="font-bold text-slate-800 mb-1.5 flex items-center gap-1.5">
          <Layers className="w-3.5 h-3.5 text-slate-500" />
          <span>Severity Map Index</span>
        </div>
        <div className="flex items-center gap-3 text-[11px]">
          <div className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping"></span>
            <span className="font-medium text-rose-700">Critical (&gt;75)</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-orange-500"></span>
            <span className="font-medium text-orange-700">High (55-74)</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
            <span className="font-medium text-amber-700">Medium (35-54)</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
            <span className="font-medium text-emerald-700">Low (&lt;35)</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DisasterMap;

