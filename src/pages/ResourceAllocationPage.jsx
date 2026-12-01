import React, { useState } from 'react';
import {
  Boxes,
  Truck,
  TrendingUp,
  MapPin,
  CheckCircle,
  AlertTriangle,
  Clock,
  Layers,
  ArrowRight
} from 'lucide-react';
import { useDisaster } from '../context/DisasterContext';
import ResourceInventoryGrid from '../components/resources/ResourceInventoryGrid';
import ResourceAllocationForm from '../components/resources/ResourceAllocationForm';
import AllocationTable from '../components/resources/AllocationTable';
import StatCard from '../components/common/StatCard';
import { useSearchParams } from 'react-router-dom';

const ResourceAllocationPage = () => {
  const { stats, resources, disasters } = useDisaster();
  const [searchParams] = useSearchParams();
  const preselectedDisasterId = searchParams.get('disasterId');

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-rose-50 text-rose-600">
              <Boxes className="w-5 h-5" />
            </span>
            <h1 className="text-xl font-bold text-slate-900">
              Dynamic Multi-Resource Logistics Command
            </h1>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Optimize and deploy critical emergency assets, relief rations, and tactical equipment in real time
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-bold px-3 py-1.5 rounded-xl bg-blue-50 text-blue-700 border border-blue-200">
            {stats.overallUtilization}% System-Wide Deployment
          </span>
        </div>
      </div>

      {/* Overview Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Resource Pool"
          value={stats.totalResourceUnits.toLocaleString()}
          subtext="8 Standardized Categories"
          icon={Boxes}
          color="blue"
        />

        <StatCard
          title="Allocated / In Field"
          value={stats.allocatedResourceUnits.toLocaleString()}
          subtext="Active emergency operations"
          icon={Truck}
          color="red"
        />

        <StatCard
          title="Reserve Available"
          value={stats.availableResourceUnits.toLocaleString()}
          subtext="Ready for rapid dispatch"
          icon={CheckCircle}
          color="emerald"
        />

        <StatCard
          title="Overall Utilization"
          value={`${stats.overallUtilization}%`}
          subtext="Safe threshold &lt;80%"
          icon={TrendingUp}
          color={stats.overallUtilization >= 80 ? 'red' : 'purple'}
        />
      </div>

      {/* 8 Resource Category Inventory Grid */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900">
            Tactical Inventory Status (8 Categories)
          </h3>
          <span className="text-xs text-slate-500">Live warehouse and field depot telemetry</span>
        </div>
        <ResourceInventoryGrid />
      </div>

      {/* Allocation Form Section */}
      <div>
        <ResourceAllocationForm preselectedDisasterId={preselectedDisasterId} />
      </div>

      {/* Allocation History Ledger Table */}
      <div>
        <AllocationTable />
      </div>
    </div>
  );
};

export default ResourceAllocationPage;

