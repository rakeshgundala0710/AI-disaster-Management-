import apiClient from './api';

export const dashboardService = {
  async getSummary() {
    try {
      const response = await apiClient.get('/dashboard/summary');
      return response.data;
    } catch (error) {
      console.warn('[dashboardService] Backend offline, returning null.', error?.message);
      return null;
    }
  },

  async getDataSourceHealth() {
    try {
      const response = await apiClient.get('/health/sources');
      return response.data;
    } catch {
      return [];
    }
  }
};

