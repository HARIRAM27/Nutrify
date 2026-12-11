import api from './api';

export const authService = {
  /**
   * POST /api/users/register
   * Always registers as role: "user" from public registration.
   */
  async register(userData) {
    const payload = {
      name: userData.name.trim(),
      age: Number(userData.age),
      email: userData.email.trim().toLowerCase(),
      password: userData.password,
      height: Number(userData.height),
      weight: Number(userData.weight),
      role: 'user',
    };
    const response = await api.post('/api/users/register', payload);
    return response.data;
  },

  /**
   * POST /api/users/login
   * Note: Backend returns HTTP 200 even for wrong password or missing user,
   * so we explicitly verify presence of Token.
   */
  async login({ email, password }) {
    const response = await api.post('/api/users/login', {
      email: email.trim().toLowerCase(),
      password,
    });
    const data = response.data;
    if (!data || typeof data !== 'object' || !data.Token) {
      const msg =
        typeof data === 'string'
          ? data
          : data?.Message || 'Invalid email or password.';
      const err = new Error(msg);
      err.isAuthError = true;
      throw err;
    }
    return data;
  },

  /**
   * GET /api/users/users (Admin only)
   * Strips password field defensively before returning to UI.
   */
  async getAllUsers() {
    const response = await api.get('/api/users/users');
    const users = Array.isArray(response.data) ? response.data : [];
    return users.map(({ password, ...safeUser }) => safeUser);
  },
};
