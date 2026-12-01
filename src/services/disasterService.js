import apiClient from './api';
import { INITIAL_DISASTERS } from '../data/initialData';

export const disasterService = {
  async getAllDisasters(filters = {}) {
    try {
      const params = {};
      if (filters.type && filters.type !== 'All') params.type = filters.type;
      if (filters.severity && filters.severity !== 'All') params.severity = filters.severity;
      if (filters.search) params.search = filters.search;

      const response = await apiClient.get('/disasters', { params });
      return response.data;
    } catch (error) {
      console.warn('[disasterService] Backend offline, falling back to local dataset.', error?.message);
      const local = localStorage.getItem('aegis_disasters');
      return local ? JSON.parse(local) : INITIAL_DISASTERS;
    }
  },

  async getDisasterById(id) {
    try {
      const response = await apiClient.get(`/disasters/${id}`);
      return response.data;
    } catch {
      const all = await this.getAllDisasters();
      return all.find((d) => d.id === id) || null;
    }
  },

  async createDisaster(disasterData) {
    try {
      const payload = {
        title: disasterData.title,
        hazard_type: disasterData.type || disasterData.hazard_type || 'Flood',
        severity: disasterData.severity || 'Medium',
        risk_score: disasterData.riskScore || 50,
        location: disasterData.location,
        region: disasterData.region || 'National',
        latitude: disasterData.coordinates ? disasterData.coordinates[0] : (disasterData.latitude || 20.59),
        longitude: disasterData.coordinates ? disasterData.coordinates[1] : (disasterData.longitude || 78.96),
        people_affected: disasterData.peopleAffected || 0,
        magnitude: disasterData.magnitude || 0.0,
        rainfall_level: disasterData.rainfallLevel || 0.0,
        wind_speed: disasterData.windSpeed || 0.0,
        population_density: disasterData.populationDensity || 400.0,
        infrastructure_damage: disasterData.infrastructureDamage || 20.0,
        description: disasterData.description || '',
        recommended_actions: disasterData.recommendedActions || [],
        is_simulated: disasterData.isSimulated || false,
        source: disasterData.source || 'National Emergency Operations Centre'
      };
      const response = await apiClient.post('/disasters', payload);
      return response.data;
    } catch (error) {
      console.warn('[disasterService] Failed to post to backend, using local fallback.', error?.message);
      return {
        id: `DIS-2026-${Math.floor(100 + Math.random() * 900)}`,
        reportedAt: new Date().toISOString(),
        status: 'Active',
        ...disasterData,
      };
    }
  },

  async updateDisaster(id, updates) {
    try {
      const response = await apiClient.patch(`/disasters/${id}`, updates);
      return response.data;
    } catch {
      return { id, ...updates };
    }
  }
};
