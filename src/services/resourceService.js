import apiClient from './api';
import { INITIAL_RESOURCE_INVENTORY, INITIAL_RESOURCE_ALLOCATIONS } from '../data/initialData';

export const resourceService = {
  async getInventory() {
    try {
      const response = await apiClient.get('/resources');
      return response.data;
    } catch {
      const local = localStorage.getItem('aegis_resources');
      return local ? JSON.parse(local) : INITIAL_RESOURCE_INVENTORY;
    }
  },

  async getAllocations() {
    try {
      const response = await apiClient.get('/resources/allocations');
      return response.data;
    } catch {
      const local = localStorage.getItem('aegis_allocations');
      return local ? JSON.parse(local) : INITIAL_RESOURCE_ALLOCATIONS;
    }
  },

  async allocateResource(payload) {
    try {
      const response = await apiClient.post('/resources/allocate', {
        disasterId: payload.disasterId,
        disasterTitle: payload.disasterTitle,
        resourceKey: payload.resourceKey,
        quantity: parseInt(payload.quantity, 10),
        destination: payload.destination,
        priority: payload.priority,
        requestedBy: payload.requestedBy
      });
      return response.data;
    } catch (error) {
      console.warn('[resourceService] Fallback to local allocation engine.', error?.message);
      return {
        success: true,
        allocation: {
          id: `ALLOC-${Math.floor(8000 + Math.random() * 1000)}`,
          allocatedAt: new Date().toISOString(),
          status: 'Pending',
          eta: '30-45 mins',
          ...payload
        }
      };
    }
  },

  async updateAllocationStatus(id, newStatus, approvedBy = 'Commander Srinivas K', rejectionReason = null) {
    try {
      const response = await apiClient.patch(`/resources/allocations/${id}`, {
        status: newStatus,
        approved_by: approvedBy,
        rejection_reason: rejectionReason
      });
      return response.data;
    } catch {
      return { id, status: newStatus, updated: true };
    }
  },

  async getRecommendations(disaster) {
    try {
      const response = await apiClient.post('/resources/recommend', {
        disaster_id: disaster.id,
        hazard_type: disaster.type || disaster.hazard_type || 'Flood',
        severity: disaster.severity || 'Medium',
        people_affected: disaster.peopleAffected || 10000,
        location: disaster.location || 'Tactical Sector'
      });
      return response.data;
    } catch (error) {
      console.warn('[resourceService] Recommendations API unavailable, returning empty set.', error?.message);
      return null;
    }
  }
};
