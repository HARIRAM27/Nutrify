import api from './api';

export const foodService = {
  /**
   * GET /api/foods/allFoods
   */
  async getAllFoods() {
    const response = await api.get('/api/foods/allFoods');
    return Array.isArray(response.data) ? response.data : [];
  },

  /**
   * GET /api/foods/searchFoods/:name
   */
  async searchFoods(name) {
    const trimmed = name.trim();
    if (!trimmed) {
      return this.getAllFoods();
    }
    const response = await api.get(`/api/foods/searchFoods/${encodeURIComponent(trimmed)}`);
    return Array.isArray(response.data) ? response.data : [];
  },

  /**
   * POST /api/foods/addFoods (Admin only)
   */
  async addNewFood(foodData) {
    const response = await api.post('/api/foods/addFoods', foodData);
    return response.data;
  },
};
