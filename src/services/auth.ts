import type { User } from '../types';

// Simple auth service - in production, use proper authentication
const STORAGE_KEY = 'bluepeak_user';

export const auth = {
  login: async (email: string, _password: string): Promise<User> => {
    // Mock authentication - in production, call your auth API
    const user: User = {
      id: '1',
      name: 'Sarah Chen',
      email: email,
      company: 'TechCorp Inc.',
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    return user;
  },

  logout: (): void => {
    localStorage.removeItem(STORAGE_KEY);
  },

  getCurrentUser: (): User | null => {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : null;
  },

  isAuthenticated: (): boolean => {
    return !!localStorage.getItem(STORAGE_KEY);
  },
};

