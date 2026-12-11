import api from './api';

export const trackService = {
  /**
   * POST /api/tracks/addTracks
   */
  async addFoodTrack({ userId, foodId, quantity }) {
    const payload = {
      userId,
      foodId,
      quantity: Number(quantity),
    };
    const response = await api.post('/api/tracks/addTracks', payload);
    return response.data;
  },

  /**
   * GET /api/tracks/myTracks/:id
   * Backend returns 404 {"Message":"NO DATA FOUND"} when user has 0 records.
   */
  async getMyTracks(userId) {
    try {
      const response = await api.get(`/api/tracks/myTracks/${userId}`);
      return Array.isArray(response.data) ? response.data : [];
    } catch (error) {
      if (
        error?.response?.status === 404 &&
        error?.response?.data?.Message === 'NO DATA FOUND'
      ) {
        return [];
      }
      throw error;
    }
  },

  /**
   * GET /api/tracks/myTracks/:id/:date
   * Pass date as YYYY-MM-DD so backend new Date(date) parses cleanly.
   */
  async getMyTracksByDate(userId, date) {
    const response = await api.get(`/api/tracks/myTracks/${userId}/${encodeURIComponent(date)}`);
    return Array.isArray(response.data) ? response.data : [];
  },
};
