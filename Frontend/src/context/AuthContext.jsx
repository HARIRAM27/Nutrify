import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { TOKEN_KEY } from '../services/api';
import { authService } from '../services/authService';
import { decodeJwtPayload, isTokenExpired } from '../utils/jwt';

export const AuthContext = createContext(null);

function getDisplayNameFromEmail(email) {
  if (!email) return 'Nutrify Member';
  const localPart = email.split('@')[0] || 'Member';
  return localPart
    .replace(/[._-]+/g, ' ')
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

function readStoredAuth() {
  const token = localStorage.getItem(TOKEN_KEY);
  if (!token) return { token: null, user: null };

  const payload = decodeJwtPayload(token);
  if (!payload || !payload.id || isTokenExpired(payload)) {
    localStorage.removeItem(TOKEN_KEY);
    return { token: null, user: null };
  }

  let savedName = null;
  try {
    const meta = JSON.parse(localStorage.getItem('nutrify_user_meta') || '{}');
    if (meta.email === payload.email && meta.name) {
      savedName = meta.name;
    }
  } catch {
    savedName = null;
  }

  return {
    token,
    user: {
      id: payload.id,
      email: payload.email,
      role: payload.role,
      name: savedName || getDisplayNameFromEmail(payload.email),
    },
  };
}

export function AuthProvider({ children }) {
  const [authState, setAuthState] = useState(() => readStoredAuth());

  useEffect(() => {
    const handleStorageChange = (e) => {
      if (e.key === TOKEN_KEY) {
        setAuthState(readStoredAuth());
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const login = useCallback(async (credentials) => {
    const data = await authService.login(credentials);
    const token = data.Token;
    const payload = decodeJwtPayload(token);
    if (!payload || !payload.id) {
      throw new Error('Received an invalid authentication token.');
    }
    localStorage.setItem(TOKEN_KEY, token);
    const nextState = readStoredAuth();
    setAuthState(nextState);
    return nextState.user;
  }, []);

  const register = useCallback(async (formData) => {
    const data = await authService.register(formData);
    try {
      localStorage.setItem(
        'nutrify_user_meta',
        JSON.stringify({
          email: formData.email.trim().toLowerCase(),
          name: formData.name.trim(),
        })
      );
    } catch {
      // Ignore storage errors for optional display metadata
    }
    return data;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setAuthState({ token: null, user: null });
  }, []);

  const value = useMemo(
    () => ({
      token: authState.token,
      user: authState.user,
      isAuthenticated: Boolean(authState.token && authState.user),
      isAdmin: authState.user?.role === 'admin',
      login,
      register,
      logout,
    }),
    [authState, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
