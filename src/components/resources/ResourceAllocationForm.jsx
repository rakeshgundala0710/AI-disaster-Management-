import React, { useState, useEffect } from 'react';
import { Send, CheckCircle2, AlertCircle, Boxes, ShieldAlert } from 'lucide-react';
import { useDisaster } from '../../context/DisasterContext';

const ResourceAllocationForm = ({ preselectedDisasterId, onAllocated }) => {
  const { disasters, resources, allocateResource } = useDisaster();

  const [disasterId, setDisasterId] = useState(preselectedDisasterId || disasters[0]?.id || '');
  const [resourceKey, setResourceKey] = useState('ambulances');
  const [quantity, setQuantity] = useState('');
  const [destination, setDestination] = useState('');
  const [priority, setPriority] = useState('Urgent');
  const [requestedBy, setRequestedBy] = useState('State Disaster Relief Command');
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    if (preselectedDisasterId) {
      setDisasterId(preselectedDisasterId);
    }
  }, [preselectedDisasterId]);

  const selectedDisaster = disasters.find((d) => d.id === disasterId) || disasters[0];
  const selectedResource = resources[resourceKey];
  const availableCount = selectedResource ? Math.max(0, selectedResource.total - selectedResource.allocated) : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback(null);

    const qty = parseInt(quantity, 10);
    if (!qty || qty <= 0) {
      setFeedback({ type: 'error', message: 'Please enter a valid positive quantity.' });
      return;
    }

    if (qty > availableCount) {
      setFeedback({
        type: 'error',
        message: `Exceeds current availability! Only ${availableCount} ${selectedResource.unit} remaining.`
      });
      return;
    }

    const res = await allocateResource({
      disasterId: selectedDisaster?.id,
      disasterTitle: selectedDisaster?.title,
      resourceKey,
      quantity: qty,
      destination: destination || `${selectedDisaster?.location} Command Base`,
      priority,
      requestedBy
    });

    if (res?.success) {
      setFeedback({
        type: 'success',
        message: `Successfully mobilized ${qty} ${selectedResource.name} to ${destination || 'designated sector'}!`
      });
      setQuantity('');
      setDestination('');
      if (onAllocated) onAllocated(res.allocation);
    } else {
      setFeedback({ type: 'error', message: res?.message || 'Allocation request failed.' });
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6">
      <div className="flex items-center gap-2 mb-4 border-b border-slate-100 pb-3">
        <div className="p-2 rounded-xl bg-rose-50 text-rose-600">
          <Boxes className="w-5 h-5" />
        </div>
        <div>
          <h3 className="font-bold text-slate-900 text-sm">Dynamic Tactical Resource Mobilization</h3>
          <p className="text-xs text-slate-500">Allocate emergency stockpiles to high-priority disaster sectors</p>
        </div>
      </div>

      {feedback && (
        <div
          className={`mb-4 p-3 rounded-xl flex items-center gap-2.5 text-xs animate-fade-in ${
            feedback.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
              : 'bg-rose-50 text-rose-800 border border-rose-200'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          )}
          <span className="font-medium">{feedback.message}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Disaster selection dropdown */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Target Active Disaster Incident *
          </label>
          <select
            value={disasterId}
            onChange={(e) => setDisasterId(e.target.value)}
            className="w-full text-xs rounded-xl border border-slate-200 p-2.5 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
          >
            {disasters.map((d) => (
              <option key={d.id} value={d.id}>
                [{d.severity.toUpperCase()}] {d.title} - {d.location}
              </option>
            ))}
          </select>
        </div>

        {/* Resource Category Selection */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Resource Category *
            </label>
            <select
              value={resourceKey}
              onChange={(e) => setResourceKey(e.target.value)}
              className="w-full text-xs rounded-xl border border-slate-200 p-2.5 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
            >
              {Object.entries(resources).map(([key, item]) => {
                const avail = Math.max(0, item.total - item.allocated);
                return (
                  <option key={key} value={key}>
                    {item.name} ({avail} {item.unit} available)
                  </option>
                );
              })}
            </select>
          </div>

          {/* Quantity */}
          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="block text-xs font-semibold text-slate-700">
                Quantity to Mobilize *
              </label>
              <span className="text-[11px] font-bold text-emerald-600">
                Available: {availableCount.toLocaleString()} {selectedResource?.unit}
              </span>
            </div>
            <div className="relative">
              <input
                type="number"
                min="1"
                max={availableCount}
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                placeholder={`e.g. 10 (Max ${availableCount})`}
                required
                className="w-full text-xs rounded-xl border border-slate-200 p-2.5 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
              />
            </div>
          </div>
        </div>

        {/* Destination Location & Priority */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Staging / Destination Hub *
            </label>
            <input
              type="text"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              placeholder={selectedDisaster ? `e.g. ${selectedDisaster.location} Air Base` : 'Field Command Post'}
              className="w-full text-xs rounded-xl border border-slate-200 p-2.5 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Dispatch Priority
            </label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="w-full text-xs rounded-xl border border-slate-200 p-2.5 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 font-semibold"
            >
              <option value="Urgent">Urgent (Immediate)</option>
              <option value="High">High Priority</option>
              <option value="Medium">Medium Priority</option>
              <option value="Low">Low Priority</option>
            </select>
          </div>
        </div>

        {/* Requested By */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Authorizing Agency / Requesting Officer
          </label>
          <input
            type="text"
            value={requestedBy}
            onChange={(e) => setRequestedBy(e.target.value)}
            className="w-full text-xs rounded-xl border border-slate-200 p-2.5 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
          />
        </div>

        {/* Submit */}
        <button
          type="submit"
          className="w-full py-3 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs flex items-center justify-center gap-2 shadow-sm shadow-rose-600/30 transition-all hover:shadow-md"
        >
          <Send className="w-4 h-4" />
          <span>Authorize & Allocate Resources</span>
        </button>
      </form>
    </div>
  );
};

export default ResourceAllocationForm;

