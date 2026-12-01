import React, { useState } from 'react';
import {
  Search,
  Filter,
  CheckCircle,
  Truck,
  Clock,
  ArrowRight,
  ShieldCheck,
  CheckCircle2
} from 'lucide-react';
import { useDisaster } from '../../context/DisasterContext';

const AllocationTable = () => {
  const { allocations, updateAllocationStatus } = useDisaster();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const filteredAllocations = allocations.filter((item) => {
    const matchesSearch =
      item.disasterTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.resourceName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.destination.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.id.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'All' || item.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Completed':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Completed
          </span>
        );
      case 'Dispatched':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-200">
            <Truck className="w-3 h-3 text-blue-600 animate-pulse" /> Dispatched
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
            <Clock className="w-3 h-3 text-amber-600" /> Pending
          </span>
        );
    }
  };

  const getPriorityBadge = (priority) => {
    switch (priority) {
      case 'Urgent':
        return <span className="font-bold text-rose-600 text-xs">Urgent</span>;
      case 'High':
        return <span className="font-semibold text-orange-600 text-xs">High</span>;
      case 'Medium':
        return <span className="font-medium text-amber-600 text-xs">Medium</span>;
      default:
        return <span className="text-slate-600 text-xs">Low</span>;
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 space-y-4">
      {/* Search and Filters Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <h3 className="font-bold text-slate-900 text-sm">Resource Allocation & Dispatch Ledger</h3>
          <p className="text-xs text-slate-500">Live logistical movements and status transitions</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Search Bar */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search allocations..."
              className="pl-8 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-rose-500/20 w-44 sm:w-56"
            />
          </div>

          {/* Status filter pills */}
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs font-medium">
            {['All', 'Pending', 'Dispatched', 'Completed'].map((status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-2.5 py-1 rounded-lg transition-all ${
                  statusFilter === status
                    ? 'bg-white text-slate-900 shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-400 bg-slate-50/50">
              <th className="py-2.5 px-3">Tracking ID</th>
              <th className="py-2.5 px-3">Incident Target</th>
              <th className="py-2.5 px-3">Resource & Units</th>
              <th className="py-2.5 px-3">Destination Staging</th>
              <th className="py-2.5 px-3">Priority</th>
              <th className="py-2.5 px-3">Status</th>
              <th className="py-2.5 px-3">ETA</th>
              <th className="py-2.5 px-3 text-right">Operational Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredAllocations.map((alloc) => (
              <tr key={alloc.id} className="hover:bg-slate-50/80 transition-colors">
                <td className="py-3 px-3 font-mono font-medium text-slate-500">
                  {alloc.id}
                </td>
                <td className="py-3 px-3">
                  <span className="font-semibold text-slate-900 block max-w-xs truncate">
                    {alloc.disasterTitle}
                  </span>
                  <span className="text-[10px] text-slate-400">Req by: {alloc.requestedBy}</span>
                </td>
                <td className="py-3 px-3">
                  <span className="font-bold text-slate-800 block">
                    {alloc.quantity.toLocaleString()} Units
                  </span>
                  <span className="text-[11px] text-slate-500">{alloc.resourceName}</span>
                </td>
                <td className="py-3 px-3 font-medium text-slate-700">
                  {alloc.destination}
                </td>
                <td className="py-3 px-3">
                  {getPriorityBadge(alloc.priority)}
                </td>
                <td className="py-3 px-3">
                  {getStatusBadge(alloc.status)}
                </td>
                <td className="py-3 px-3 font-mono text-slate-600">
                  {alloc.eta}
                </td>
                <td className="py-3 px-3 text-right">
                  {alloc.status === 'Pending' && (
                    <button
                      onClick={() => updateAllocationStatus(alloc.id, 'Dispatched')}
                      className="px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 font-semibold text-xs border border-blue-200 transition-colors inline-flex items-center gap-1"
                    >
                      <Truck className="w-3 h-3" />
                      <span>Dispatch</span>
                    </button>
                  )}
                  {alloc.status === 'Dispatched' && (
                    <button
                      onClick={() => updateAllocationStatus(alloc.id, 'Completed')}
                      className="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-semibold text-xs border border-emerald-200 transition-colors inline-flex items-center gap-1"
                    >
                      <CheckCircle className="w-3 h-3" />
                      <span>Delivered</span>
                    </button>
                  )}
                  {alloc.status === 'Completed' && (
                    <span className="text-[11px] font-medium text-slate-400 italic">
                      Fulfilled
                    </span>
                  )}
                </td>
              </tr>
            ))}
            {filteredAllocations.length === 0 && (
              <tr>
                <td colSpan="8" className="py-8 text-center text-slate-400">
                  No matching resource allocations found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AllocationTable;

