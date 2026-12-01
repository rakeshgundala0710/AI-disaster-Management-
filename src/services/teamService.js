import apiClient from './api';
import { INITIAL_TEAMS } from '../data/initialData';

export const teamService = {
  async getTeams(filters = {}) {
    try {
      const params = {};
      if (filters.type && filters.type !== 'All') params.type = filters.type;
      if (filters.status && filters.status !== 'All') params.status = filters.status;
      if (filters.search) params.search = filters.search;
      const response = await apiClient.get('/teams', { params });
      return response.data;
    } catch {
      const local = localStorage.getItem('aegis_teams');
      return local ? JSON.parse(local) : INITIAL_TEAMS;
    }
  },

  async createTeam(teamData) {
    try {
      const response = await apiClient.post('/teams', teamData);
      return response.data;
    } catch {
      return {
        id: `TEAM-${(teamData.type || 'RESP').substring(0, 3).toUpperCase()}-${Math.floor(10 + Math.random() * 90)}`,
        lastCheckIn: 'Just now',
        ...teamData
      };
    }
  },

  async updateTeam(id, updates) {
    try {
      const response = await apiClient.patch(`/teams/${id}`, updates);
      return response.data;
    } catch {
      return { id, ...updates };
    }
  },

  async deleteTeam(id) {
    try {
      const response = await apiClient.delete(`/teams/${id}`);
      return response.data;
    } catch {
      return { success: true };
    }
  }
};

