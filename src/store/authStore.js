import { create } from 'zustand';
import { useCartStore } from './cartStore';

const isClient = typeof window !== 'undefined';
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export const useAuthStore = create((set, get) => ({
  token: isClient ? localStorage.getItem('token') : null,
  refreshToken: isClient ? localStorage.getItem('refreshToken') : null,
  user: isClient ? JSON.parse(localStorage.getItem('user')) : null,
  secretKey: isClient ? localStorage.getItem('secretKey') : '',

  login: (data) => {
    if (isClient) {
      localStorage.setItem('token', data.accessToken);
      localStorage.setItem('refreshToken', data.refreshToken);
      localStorage.setItem('user', JSON.stringify(data.user));
    }
    set({
      token: data.accessToken,
      refreshToken: data.refreshToken,
      user: data.user,
    });
  },

  setSecretKey: (key) => {
    if (isClient) {
      localStorage.setItem('secretKey', key);
    }
    set({ secretKey: key });
  },

  logout: async () => {
    const { refreshToken } = get();

    if (isClient) {
      localStorage.removeItem('token');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('user');
      localStorage.removeItem('secretKey');
    }

    // Call API in background to log out
    if (refreshToken) {
      try {
        await fetch(`${API_BASE_URL}/api/auth/logout`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ refreshToken }),
        });
      } catch (err) {
        console.error('Logout API failure:', err);
      }
    }

    set({
      token: null,
      refreshToken: null,
      user: null,
      secretKey: '',
    });
  },

  refreshAccessToken: async () => {
    const { refreshToken } = get();
    if (!refreshToken) return false;

    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/refresh`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ refreshToken }),
      });

      if (res.ok) {
        const data = await res.json();
        if (isClient) {
          localStorage.setItem('token', data.accessToken);
        }
        set({ token: data.accessToken });
        return true;
      } else {
        // Refresh token expired or invalid
        get().logout();
        return false;
      }
    } catch (err) {
      console.error('Refresh token error:', err);
      return false;
    }
  },
}));
