import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import {
  INITIAL_DISASTERS,
  INITIAL_RESOURCE_INVENTORY,
  INITIAL_RESOURCE_ALLOCATIONS,
  INITIAL_TEAMS,
  INITIAL_ALERTS,
  REGIONAL_STATISTICS,
  RESPONSE_ACTIVITY_TIMELINE
} from '../data/initialData';
import { disasterService } from '../services/disasterService';
import { resourceService } from '../services/resourceService';
import { teamService } from '../services/teamService';
import { alertService } from '../services/alertService';
import { dashboardService } from '../services/dashboardService';

const DisasterContext = createContext(null);

export const DisasterProvider = ({ children }) => {
  // Disasters State
  const [disasters, setDisasters] = useState(() => {
    const saved = localStorage.getItem('aegis_disasters');
    return saved ? JSON.parse(saved) : INITIAL_DISASTERS;
  });

  // Resources State
  const [resources, setResources] = useState(() => {
    const saved = localStorage.getItem('aegis_resources');
    return saved ? JSON.parse(saved) : INITIAL_RESOURCE_INVENTORY;
  });

  // Allocations State
  const [allocations, setAllocations] = useState(() => {
    const saved = localStorage.getItem('aegis_allocations');
    return saved ? JSON.parse(saved) : INITIAL_RESOURCE_ALLOCATIONS;
  });

  // Emergency Teams State
  const [teams, setTeams] = useState(() => {
    const saved = localStorage.getItem('aegis_teams');
    return saved ? JSON.parse(saved) : INITIAL_TEAMS;
  });

  // Alerts State
  const [alerts, setAlerts] = useState(() => {
    const saved = localStorage.getItem('aegis_alerts');
    return saved ? JSON.parse(saved) : INITIAL_ALERTS;
  });

  // Timeline State
  const [timeline, setTimeline] = useState(() => {
    const saved = localStorage.getItem('aegis_timeline');
    return saved ? JSON.parse(saved) : RESPONSE_ACTIVITY_TIMELINE;
  });

  // Data Source Health & Telemetry State
  const [dataSourceHealth, setDataSourceHealth] = useState([]);
  const [isLiveTelemetry, setIsLiveTelemetry] = useState(false);
  const [lastSyncTime, setLastSyncTime] = useState(null);

  // Notification audio state
  const [soundEnabled, setSoundEnabled] = useState(false);

  // Audio alert trigger
  const triggerAudioAlert = useCallback(() => {
    if (!soundEnabled) return;
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(880, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(440, audioCtx.currentTime + 0.3);
      gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.3);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.3);
    } catch (err) {
      console.warn('Audio alert unavailable:', err);
    }
  }, [soundEnabled]);

  // Sync state to localStorage for offline cache
  useEffect(() => {
    localStorage.setItem('aegis_disasters', JSON.stringify(disasters));
  }, [disasters]);

  useEffect(() => {
    localStorage.setItem('aegis_resources', JSON.stringify(resources));
  }, [resources]);

  useEffect(() => {
    localStorage.setItem('aegis_allocations', JSON.stringify(allocations));
  }, [allocations]);

  useEffect(() => {
    localStorage.setItem('aegis_teams', JSON.stringify(teams));
  }, [teams]);

  useEffect(() => {
    localStorage.setItem('aegis_alerts', JSON.stringify(alerts));
  }, [alerts]);

  // Primary Data Fetching & Telemetry Polling from Backend
  const refreshBackendData = useCallback(async () => {
    try {
      const [disastersData, inventoryData, allocsData, teamsData, alertsData, summaryData] = await Promise.allSettled([
        disasterService.getAllDisasters(),
        resourceService.getInventory(),
        resourceService.getAllocations(),
        teamService.getTeams(),
        alertService.getAlerts(),
        dashboardService.getSummary()
      ]);

      let backendActive = false;

      if (disastersData.status === 'fulfilled' && Array.isArray(disastersData.value) && disastersData.value.length > 0) {
        setDisasters(disastersData.value);
        backendActive = true;
      }

      if (inventoryData.status === 'fulfilled' && inventoryData.value && typeof inventoryData.value === 'object') {
        setResources(inventoryData.value);
        backendActive = true;
      }

      if (allocsData.status === 'fulfilled' && Array.isArray(allocsData.value)) {
        setAllocations(allocsData.value);
        backendActive = true;
      }

      if (teamsData.status === 'fulfilled' && Array.isArray(teamsData.value) && teamsData.value.length > 0) {
        setTeams(teamsData.value);
        backendActive = true;
      }

      if (alertsData.status === 'fulfilled' && Array.isArray(alertsData.value) && alertsData.value.length > 0) {
        setAlerts(alertsData.value);
        backendActive = true;
      }

      if (summaryData.status === 'fulfilled' && summaryData.value) {
        if (summaryData.value.timeline) {
          setTimeline(summaryData.value.timeline);
        }
        if (summaryData.value.dataSourceHealth) {
          setDataSourceHealth(summaryData.value.dataSourceHealth);
        }
        backendActive = true;
      }

      setIsLiveTelemetry(backendActive);
      setLastSyncTime(new Date().toLocaleTimeString());
    } catch (err) {
      console.warn('[DisasterContext] Backend telemetry sync notice:', err?.message);
      setIsLiveTelemetry(false);
    }
  }, []);

  // Poll every 30 seconds for real-time telemetry updates
  useEffect(() => {
    refreshBackendData();
    const interval = setInterval(refreshBackendData, 30000);
    return () => clearInterval(interval);
  }, [refreshBackendData]);

  // Derived Key Statistics
  const stats = useMemo(() => {
    const activeDisasters = disasters.filter((d) => d.status === 'Active');
    const criticalDisasters = disasters.filter((d) => d.severity === 'Critical');
    const highDisasters = disasters.filter((d) => d.severity === 'High');
    const totalPeopleAffected = disasters.reduce((sum, d) => sum + (d.peopleAffected || 0), 0);

    let totalResourceUnits = 0;
    let allocatedResourceUnits = 0;

    Object.values(resources).forEach((res) => {
      totalResourceUnits += (res.total || 0);
      allocatedResourceUnits += (res.allocated || 0);
    });

    const availableResourceUnits = Math.max(0, totalResourceUnits - allocatedResourceUnits);
    const overallUtilization = totalResourceUnits > 0
      ? Math.round((allocatedResourceUnits / totalResourceUnits) * 100)
      : 0;

    const deployedTeams = teams.filter((t) => t.status === 'Deployed').length;
    const availableTeams = teams.filter((t) => t.status === 'Available').length;
    const standbyTeams = teams.filter((t) => t.status === 'On Standby' || t.status === 'Rest / Standby').length;

    const severityCounts = {
      Critical: disasters.filter((d) => d.severity === 'Critical').length,
      High: disasters.filter((d) => d.severity === 'High').length,
      Medium: disasters.filter((d) => d.severity === 'Medium').length,
      Low: disasters.filter((d) => d.severity === 'Low').length,
    };

    const severityDistributionData = [
      { name: 'Critical', value: severityCounts.Critical, color: '#EF4444' },
      { name: 'High', value: severityCounts.High, color: '#F97316' },
      { name: 'Medium', value: severityCounts.Medium, color: '#F59E0B' },
      { name: 'Low', value: severityCounts.Low, color: '#10B981' },
    ];

    return {
      totalActiveDisasters: activeDisasters.length,
      criticalDisasters: criticalDisasters.length,
      highDisasters: highDisasters.length,
      totalPeopleAffected,
      totalResourceUnits,
      allocatedResourceUnits,
      availableResourceUnits,
      overallUtilization,
      activeEmergencyTeams: deployedTeams,
      availableTeams,
      standbyTeams,
      totalTeams: teams.length,
      severityCounts,
      severityDistributionData,
    };
  }, [disasters, resources, teams]);

  // Add new disaster
  const addDisaster = async (disasterData) => {
    try {
      const created = await disasterService.createDisaster(disasterData);
      setDisasters((prev) => [created, ...prev.filter((d) => d.id !== created.id)]);

      const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      setTimeline((prev) => [
        {
          time: nowTime,
          title: `New Incident Logged: ${created.title}`,
          desc: `${created.type || created.hazard_type} in ${created.location} classified as ${created.severity} severity`,
          type: created.severity === 'Critical' ? 'critical' : 'warning'
        },
        ...prev
      ]);

      if (created.severity === 'Critical') {
        triggerAudioAlert();
      }
      return created;
    } catch {
      const fallback = {
        id: `DIS-2026-${String(disasters.length + 1).padStart(3, '0')}`,
        status: 'Active',
        reportedAt: new Date().toISOString(),
        allocatedResources: {},
        ...disasterData,
      };
      setDisasters((prev) => [fallback, ...prev]);
      return fallback;
    }
  };

  // Allocate Resource Logic
  const allocateResource = async ({ disasterId, disasterTitle, resourceKey, quantity, destination, priority, requestedBy }) => {
    const qty = parseInt(quantity, 10);
    if (!qty || qty <= 0) return { success: false, message: 'Invalid quantity specified.' };

    const currentInventory = resources[resourceKey];
    if (!currentInventory) return { success: false, message: 'Resource category not found.' };

    const currentlyAvailable = currentInventory.total - currentInventory.allocated;
    if (qty > currentlyAvailable) {
      return {
        success: false,
        message: `Insufficient stock! Only ${currentlyAvailable} ${currentInventory.unit} available.`
      };
    }

    try {
      const response = await resourceService.allocateResource({
        disasterId,
        disasterTitle,
        resourceKey,
        quantity: qty,
        destination,
        priority,
        requestedBy
      });

      const newAlloc = response.allocation || {
        id: `ALLOC-${Math.floor(8800 + Math.random() * 1000)}`,
        disasterId,
        disasterTitle: disasterTitle || 'General Incident Area',
        resourceCategory: resourceKey,
        resourceName: currentInventory.name,
        quantity: qty,
        destination: destination || 'Emergency Sector Base',
        priority: priority || 'High',
        status: 'Pending',
        requestedBy: requestedBy || 'District Command Post',
        allocatedAt: new Date().toISOString(),
        eta: '35 mins'
      };

      // Update local state
      setResources((prev) => ({
        ...prev,
        [resourceKey]: {
          ...prev[resourceKey],
          allocated: prev[resourceKey].allocated + qty
        }
      }));

      setAllocations((prev) => [newAlloc, ...prev]);

      const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      setTimeline((prev) => [
        {
          time: nowTime,
          title: `Resource Mobilized: ${qty} ${currentInventory.name}`,
          desc: `Allocated to ${newAlloc.disasterTitle} [Priority: ${priority}]`,
          type: 'info'
        },
        ...prev
      ]);

      return { success: true, allocation: newAlloc };
    } catch (err) {
      return { success: false, message: err?.message || 'Allocation failed.' };
    }
  };

  // Update Allocation Status
  const updateAllocationStatus = async (id, newStatus, approvedBy = 'Commander Srinivas K', rejectionReason = null) => {
    try {
      await resourceService.updateAllocationStatus(id, newStatus, approvedBy, rejectionReason);
    } catch (e) {
      console.warn('Backend status update fallback:', e);
    }

    setAllocations((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          return {
            ...item,
            status: newStatus,
            approvedBy: approvedBy,
            rejectionReason: rejectionReason,
            eta: newStatus === 'Completed' || newStatus === 'Delivered' ? 'Delivered' : newStatus === 'Dispatched' ? 'En Route' : item.eta
          };
        }
        return item;
      })
    );

    // If released or rejected, refresh inventory from backend
    if (newStatus === 'Released' || newStatus === 'Rejected') {
      resourceService.getInventory().then((inv) => {
        if (inv) setResources(inv);
      });
    }
  };

  // Team Management
  const addTeam = async (teamData) => {
    try {
      const created = await teamService.createTeam(teamData);
      setTeams((prev) => [created, ...prev]);
      return created;
    } catch {
      const fallback = {
        id: `TEAM-${(teamData.type || 'RESP').substring(0, 3).toUpperCase()}-${Math.floor(10 + Math.random() * 90)}`,
        lastCheckIn: 'Just now',
        ...teamData
      };
      setTeams((prev) => [fallback, ...prev]);
      return fallback;
    }
  };

  const updateTeam = async (id, updatedFields) => {
    try {
      await teamService.updateTeam(id, updatedFields);
    } catch (e) {
      console.warn('Backend updateTeam fallback:', e);
    }
    setTeams((prev) =>
      prev.map((t) => (t.id === id ? { ...t, ...updatedFields, lastCheckIn: 'Just now' } : t))
    );
  };

  const deleteTeam = async (id) => {
    try {
      await teamService.deleteTeam(id);
    } catch (e) {
      console.warn('Backend deleteTeam fallback:', e);
    }
    setTeams((prev) => prev.filter((t) => t.id !== id));
  };

  // Alert Management
  const createAlert = async (alertData) => {
    try {
      const created = await alertService.createAlert(alertData);
      setAlerts((prev) => [created, ...prev]);
      if (created.severity === 'Critical') {
        triggerAudioAlert();
      }
      return created;
    } catch {
      const fallback = {
        id: `ALT-${Math.floor(900 + Math.random() * 100)}`,
        timestamp: new Date().toISOString(),
        acknowledged: false,
        ...alertData
      };
      setAlerts((prev) => [fallback, ...prev]);
      if (fallback.severity === 'Critical') {
        triggerAudioAlert();
      }
      return fallback;
    }
  };

  const acknowledgeAlert = async (id, operator = 'Commander Srinivas K') => {
    try {
      await alertService.acknowledgeAlert(id, operator);
    } catch (e) {
      console.warn('Backend acknowledgeAlert fallback:', e);
    }
    setAlerts((prev) =>
      prev.map((alt) => (alt.id === id ? { ...alt, acknowledged: true, acknowledged_by: operator } : alt))
    );
  };

  // Reset demo dataset
  const resetDemoData = () => {
    setDisasters(INITIAL_DISASTERS);
    setResources(INITIAL_RESOURCE_INVENTORY);
    setAllocations(INITIAL_RESOURCE_ALLOCATIONS);
    setTeams(INITIAL_TEAMS);
    setAlerts(INITIAL_ALERTS);
    setTimeline(RESPONSE_ACTIVITY_TIMELINE);
    localStorage.clear();
  };

  return (
    <DisasterContext.Provider
      value={{
        disasters,
        resources,
        allocations,
        teams,
        alerts,
        timeline,
        stats,
        regionalStats: REGIONAL_STATISTICS,
        dataSourceHealth,
        isLiveTelemetry,
        lastSyncTime,
        soundEnabled,
        setSoundEnabled,
        triggerAudioAlert,
        addDisaster,
        allocateResource,
        updateAllocationStatus,
        addTeam,
        updateTeam,
        deleteTeam,
        createAlert,
        acknowledgeAlert,
        resetDemoData,
        refreshBackendData
      }}
    >
      {children}
    </DisasterContext.Provider>
  );
};

export const useDisaster = () => {
  const context = useContext(DisasterContext);
  if (!context) {
    throw new Error('useDisaster must be used within a DisasterProvider');
  }
  return context;
};
