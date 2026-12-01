import React, { useState } from 'react';
import {
  Users,
  UserPlus,
  Search,
  Filter,
  ShieldCheck,
  CheckCircle,
  Clock,
  Flame,
  ArrowRight
} from 'lucide-react';
import { useDisaster } from '../context/DisasterContext';
import TeamCard from '../components/teams/TeamCard';
import TeamModal from '../components/teams/TeamModal';
import StatCard from '../components/common/StatCard';

const EmergencyTeamsPage = () => {
  const { teams, stats, addTeam, updateTeam, deleteTeam } = useDisaster();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [selectedType, setSelectedType] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [teamToEdit, setTeamToEdit] = useState(null);

  const teamTypes = [
    'All',
    'Search & Rescue',
    'Medical Corps',
    'Fire & Rescue',
    'Logistics',
    'Technical & Aerial',
    'Shelter & Sanitation'
  ];

  const filteredTeams = teams.filter((t) => {
    const matchesSearch =
      t.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.leader.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.assignedLocation.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.id.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = selectedStatus === 'All' || t.status === selectedStatus;
    const matchesType = selectedType === 'All' || t.type === selectedType;

    return matchesSearch && matchesStatus && matchesType;
  });

  const handleOpenAdd = () => {
    setTeamToEdit(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (team) => {
    setTeamToEdit(team);
    setIsModalOpen(true);
  };

  const handleSaveTeam = (formData) => {
    if (teamToEdit) {
      updateTeam(teamToEdit.id, formData);
    } else {
      addTeam(formData);
    }
  };

  const handleDeleteTeam = (id) => {
    if (window.confirm('Are you sure you want to decommission or remove this response team?')) {
      deleteTeam(id);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-rose-50 text-rose-600">
              <Users className="w-5 h-5" />
            </span>
            <h1 className="text-xl font-bold text-slate-900">
              Emergency Response Forces & Tactical Personnel
            </h1>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Coordinate multi-battalion disaster rescue forces, airborne medical corps, and engineering task forces
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs flex items-center gap-2 shadow-sm shadow-rose-600/30 transition-all hover:shadow-md"
        >
          <UserPlus className="w-4 h-4" />
          <span>Enlist New Response Team</span>
        </button>
      </div>

      {/* Force Readiness Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <StatCard
          title="Total Registered Teams"
          value={stats.totalTeams}
          subtext="Multi-agency registry"
          icon={Users}
          color="blue"
        />

        <StatCard
          title="Deployed in Field"
          value={stats.activeEmergencyTeams}
          subtext="Active emergency operations"
          icon={Flame}
          color="red"
          badge="Active"
        />

        <StatCard
          title="Available at Base"
          value={stats.availableTeams}
          subtext="Ready for instant mobilization"
          icon={CheckCircle}
          color="emerald"
        />

        <StatCard
          title="On 15-Min Standby"
          value={stats.standbyTeams}
          subtext="Contingency reserve squads"
          icon={Clock}
          color="orange"
        />
      </div>

      {/* Search and Filters Bar */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
        {/* Search */}
        <div className="relative flex-1 min-w-[240px] max-w-md">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search teams by ID, commander, sector or task..."
            className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-rose-500/20"
          />
        </div>

        {/* Status filters */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
          {['All', 'Deployed', 'Available', 'On Standby'].map((st) => (
            <button
              key={st}
              onClick={() => setSelectedStatus(st)}
              className={`px-3 py-1.5 rounded-lg font-medium transition-all ${
                selectedStatus === st
                  ? 'bg-white text-slate-900 shadow-xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        {/* Type filter */}
        <div>
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="rounded-xl border border-slate-200 p-2 bg-slate-50 font-medium focus:outline-none focus:ring-2 focus:ring-rose-500/20"
          >
            {teamTypes.map((t) => (
              <option key={t} value={t}>
                {t === 'All' ? 'All Specializations' : t}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Teams Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredTeams.map((team) => (
          <TeamCard
            key={team.id}
            team={team}
            onEdit={handleOpenEdit}
            onDelete={handleDeleteTeam}
          />
        ))}

        {filteredTeams.length === 0 && (
          <div className="col-span-full bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center text-slate-400">
            No response teams match the current search or filters.
          </div>
        )}
      </div>

      {/* Add / Edit Team Modal */}
      <TeamModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveTeam}
        teamToEdit={teamToEdit}
      />
    </div>
  );
};

export default EmergencyTeamsPage;

