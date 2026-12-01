import apiClient from './api';
import { INITIAL_ALERTS } from '../data/initialData';

export const alertService = {
  async getAlerts(filters = {}) {
    try {
      const params = {};
      if (filters.severity && filters.severity !== 'All') params.severity = filters.severity;
      if (filters.status && filters.status !== 'All') params.status = filters.status;
      if (filters.search) params.search = filters.search;
      const response = await apiClient.get('/alerts', { params });
      return response.data;
    } catch {
      const local = localStorage.getItem('aegis_alerts');
      return local ? JSON.parse(local) : INITIAL_ALERTS;
    }
  },

  async createAlert(alertData) {
    try {
      const response = await apiClient.post('/alerts', alertData);
      return response.data;
    } catch {
      return {
        id: `ALT-${Math.floor(900 + Math.random() * 100)}`,
        timestamp: new Date().toISOString(),
        acknowledged: false,
        ...alertData
      };
    }
  },

  async acknowledgeAlert(id, operator = 'Commander Srinivas K') {
    try {
      const response = await apiClient.post(`/alerts/${id}/acknowledge?operator=${encodeURIComponent(operator)}`);
      return response.data;
    } catch {
      return { id, acknowledged: true };
    }
  },

  async broadcastAlert(id) {
    try {
      const response = await apiClient.post(`/alerts/${id}/broadcast`);
      return response.data;
    } catch {
      return { success: true };
    }
  }
};

