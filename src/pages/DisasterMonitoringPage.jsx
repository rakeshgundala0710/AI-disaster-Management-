import React, { useState } from 'react';
import {
  MapPin,
  Flame,
  Waves,
  Activity,
  Wind,
  Mountain,
  Users,
  Search,
  Filter,
  ArrowRight,
  ShieldAlert,
  Boxes
} from 'lucide-react';
import { useDisaster } from '../context/DisasterContext';
import DisasterMap from '../components/map/DisasterMap';
import SeverityBadge from '../components/common/SeverityBadge';
import { Link, useNavigate } from 'react-router-dom';

const DisasterMonitoringPage = () => {
  const { disasters } = useDisaster();
  const navigate = useNavigate();
  const [selectedDisaster, setSelectedDisaster] = useState(disasters[0] || null);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredDisasters = disasters.filter((d) =>
    d.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    d.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
    d.type.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-rose-50 text-rose-600">
              <MapPin className="w-5 h-5" />
            </span>
            <h1 className="text-xl font-bold text-slate-900">
              Disaster Geospatial Monitoring & Telemetry
            </h1>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time interactive tactical map showing active hazard locations, severity markers, and perimeter limits
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/predict"
            className="px-4 py-2 rounded-xl bg-slate-900 text-white font-semibold text-xs hover:bg-slate-800 transition-colors flex items-center gap-1.5"
          >
            <span>Simulate Incident Impact</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Main Map View */}
      <div>
        <DisasterMap
          disasters={disasters}
          onSelectDisaster={(d) => setSelectedDisaster(d)}
        />
      </div>

      {/* Active Incidents Detailed Card Grid */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Active Incident Briefings ({filteredDisasters.length})
            </h3>
            <p className="text-xs text-slate-500">
              Click any incident to review recommended actions and authorize supplies
            </p>
          </div>

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name, region or type..."
              className="pl-8 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-rose-500/20 w-56 sm:w-72"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredDisasters.map((disaster) => (
            <div
              key={disaster.id}
              className={`bg-white rounded-2xl border p-5 transition-all shadow-xs hover:shadow-md flex flex-col justify-between space-y-4 ${
                selectedDisaster?.id === disaster.id
                  ? 'border-rose-500 ring-2 ring-rose-500/10'
                  : 'border-slate-200/80'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div>
                    <span className="text-[10px] font-mono text-slate-400 font-bold block">
                      {disaster.id}
                    </span>
                    <h4 className="text-sm font-bold text-slate-900 leading-snug">
                      {disaster.title}
                    </h4>
                  </div>
                  <SeverityBadge severity={disaster.severity} size="sm" pulse={disaster.severity === 'Critical'} />
                </div>

                <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-2">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>{disaster.location}</span>
                </div>

                <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                  {disaster.description}
                </p>

                {/* Key indicators */}
                <div className="grid grid-cols-3 gap-2 bg-slate-50 p-2.5 rounded-xl border border-slate-200/60 my-3 text-center text-xs">
                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase font-medium">Affected</span>
                    <span className="font-bold text-slate-900">{disaster.peopleAffected.toLocaleString()}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase font-medium">Risk Score</span>
                    <span className="font-bold text-rose-600">{disaster.riskScore}/100</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase font-medium">Damage</span>
                    <span className="font-bold text-slate-800">{disaster.infrastructureDamage}%</span>
                  </div>
                </div>

                {/* Recommended actions list */}
                {disaster.recommendedActions && disaster.recommendedActions.length > 0 && (
                  <div className="space-y-1">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">
                      Key Directives
                    </span>
                    <ul className="text-[11px] text-slate-600 space-y-0.5">
                      {disaster.recommendedActions.slice(0, 2).map((act, i) => (
                        <li key={i} className="flex items-start gap-1">
                          <span className="text-rose-500 font-bold">•</span>
                          <span className="line-clamp-1">{act}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 pt-2 border-t border-slate-100 text-xs">
                <button
                  onClick={() => navigate(`/resources?disasterId=${disaster.id}`)}
                  className="flex-1 py-2 px-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold flex items-center justify-center gap-1.5 shadow-sm shadow-rose-600/30 transition-colors"
                >
                  <Boxes className="w-3.5 h-3.5" />
                  <span>Allocate Resources</span>
                </button>
                <button
                  onClick={() => navigate(`/xai?incidentId=${disaster.id}`)}
                  className="py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold transition-colors"
                >
                  Explain
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default DisasterMonitoringPage;

