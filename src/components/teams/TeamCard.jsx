import React from 'react';
import {
  MapPin,
  Phone,
  User,
  Shield,
  Edit2,
  Trash2,
  Radio,
  Clock,
  HeartPulse,
  Flame,
  Truck,
  Users
} from 'lucide-react';

const TeamCard = ({ team, onEdit, onDelete }) => {
  const getStatusBadge = (status) => {
    switch (status) {
      case 'Deployed':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-rose-600 animate-ping" />
            Deployed
          </span>
        );
      case 'On Standby':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-amber-500" />
            On Standby
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            Available
          </span>
        );
    }
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'Medical Corps':
        return <HeartPulse className="w-4 h-4 text-pink-600" />;
      case 'Fire & Rescue':
        return <Flame className="w-4 h-4 text-red-600" />;
      case 'Logistics':
        return <Truck className="w-4 h-4 text-blue-600" />;
      default:
        return <Users className="w-4 h-4 text-purple-600" />;
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md transition-all p-5 flex flex-col justify-between space-y-4">
      {/* Top Header */}
      <div>
        <div className="flex items-start justify-between gap-2 mb-2">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-slate-100 text-slate-700">
              {getTypeIcon(team.type)}
            </div>
            <div>
              <span className="text-[10px] font-mono text-slate-400 block font-semibold">
                {team.id}
              </span>
              <h4 className="text-sm font-bold text-slate-900 leading-snug">
                {team.name}
              </h4>
            </div>
          </div>
          <div>{getStatusBadge(team.status)}</div>
        </div>

        {/* Commander & Personnel */}
        <div className="flex items-center justify-between text-xs text-slate-600 py-1.5 border-y border-slate-100 my-2">
          <div className="flex items-center gap-1.5">
            <User className="w-3.5 h-3.5 text-slate-400" />
            <span className="font-semibold text-slate-800">{team.leader}</span>
          </div>
          <span className="text-slate-400 text-[11px] font-medium">
            {team.membersCount || 24} Operatives
          </span>
        </div>

        {/* Location & Contact */}
        <div className="space-y-1.5 text-xs text-slate-600">
          <div className="flex items-center gap-1.5 text-slate-700">
            <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0" />
            <span className="truncate font-medium">{team.assignedLocation}</span>
          </div>
          <div className="flex items-center gap-1.5 text-slate-500">
            <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="font-mono">{team.contact}</span>
          </div>
        </div>

        {/* Current Task Description */}
        <div className="mt-3 p-2.5 rounded-xl bg-slate-50 border border-slate-200/60 text-xs">
          <span className="text-[10px] uppercase font-bold text-slate-400 block mb-0.5">
            Current Tactical Assignment
          </span>
          <p className="text-slate-700 line-clamp-2 leading-relaxed">
            {team.currentTask || 'Awaiting dispatch authorization.'}
          </p>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs text-slate-400">
        <span className="flex items-center gap-1 text-[11px]">
          <Clock className="w-3 h-3" />
          <span>Active check-in: {team.lastCheckIn || 'Just now'}</span>
        </span>

        <div className="flex items-center gap-1">
          <button
            onClick={() => onEdit(team)}
            title="Edit Team"
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
          >
            <Edit2 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => onDelete(team.id)}
            title="Remove Team"
            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default TeamCard;

