import React, { useState, useEffect } from 'react';
import { X, Users, MapPin, Phone, ShieldCheck, Check } from 'lucide-react';

const TeamModal = ({ isOpen, onClose, onSave, teamToEdit = null }) => {
  const [formData, setFormData] = useState({
    name: '',
    type: 'Search & Rescue',
    leader: '',
    assignedLocation: '',
    status: 'Available',
    currentTask: '',
    contact: '',
    membersCount: 20,
    specialization: 'General Emergency Rescue'
  });

  useEffect(() => {
    if (teamToEdit) {
      setFormData(teamToEdit);
    } else {
      setFormData({
        name: '',
        type: 'Search & Rescue',
        leader: '',
        assignedLocation: '',
        status: 'Available',
        currentTask: '',
        contact: '',
        membersCount: 20,
        specialization: 'General Emergency Rescue'
      });
    }
  }, [teamToEdit, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-lg overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-100 bg-slate-50/50">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-rose-50 text-rose-600">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-sm">
                {teamToEdit ? 'Modify Emergency Response Unit' : 'Enlist New Emergency Team'}
              </h3>
              <p className="text-xs text-slate-500">Configure tactical details and assigned operational zone</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Unit / Team Name *
            </label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g. NDRF 7th Airborne Rescue Squadron"
              className="w-full rounded-xl border border-slate-200 p-2.5 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Unit Type *
              </label>
              <select
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                className="w-full rounded-xl border border-slate-200 p-2.5 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
              >
                <option value="Search & Rescue">Search & Rescue</option>
                <option value="Medical Corps">Medical Corps</option>
                <option value="Fire & Rescue">Fire & Tactical</option>
                <option value="Logistics">Air & Land Logistics</option>
                <option value="Technical & Aerial">Technical & Drone Recon</option>
                <option value="Shelter & Sanitation">Shelter & Sanitation</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Deployment Status *
              </label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className="w-full rounded-xl border border-slate-200 p-2.5 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 font-semibold"
              >
                <option value="Available">Available (Base Staging)</option>
                <option value="Deployed">Deployed (Active Field)</option>
                <option value="On Standby">On Standby (15-min Ready)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Unit Commander / Leader *
              </label>
              <input
                type="text"
                required
                value={formData.leader}
                onChange={(e) => setFormData({ ...formData, leader: e.target.value })}
                placeholder="e.g. Major R. K. Varma"
                className="w-full rounded-xl border border-slate-200 p-2.5 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Emergency Phone / Radio Frequency *
              </label>
              <input
                type="text"
                required
                value={formData.contact}
                onChange={(e) => setFormData({ ...formData, contact: e.target.value })}
                placeholder="e.g. +91 98450 12345 / VHF 156.8"
                className="w-full rounded-xl border border-slate-200 p-2.5 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Assigned Operational Location *
            </label>
            <input
              type="text"
              required
              value={formData.assignedLocation}
              onChange={(e) => setFormData({ ...formData, assignedLocation: e.target.value })}
              placeholder="e.g. Puri Coastal Defense Base, Odisha"
              className="w-full rounded-xl border border-slate-200 p-2.5 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Current Mission / Task Description
            </label>
            <textarea
              rows="2"
              value={formData.currentTask}
              onChange={(e) => setFormData({ ...formData, currentTask: e.target.value })}
              placeholder="e.g. Conducting flood evacuations in Taluk 4"
              className="w-full rounded-xl border border-slate-200 p-2.5 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
            />
          </div>

          {/* Modal Actions */}
          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold flex items-center gap-1.5 shadow-sm shadow-rose-600/30"
            >
              <Check className="w-3.5 h-3.5" />
              <span>{teamToEdit ? 'Save Changes' : 'Register Team'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TeamModal;

