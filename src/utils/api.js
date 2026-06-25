import { useAuthStore } from '../store/authStore';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL 
  ? `${process.env.NEXT_PUBLIC_API_URL}/api` 
  : 'http://localhost:5000/api';

export const apiFetch = async (path, options = {}) => {
  const { token, secretKey, refreshAccessToken } = useAuthStore.getState();

  // Prepare headers
  const headers = {
    ...(options.headers || {}),
  };

  if (options.body && !(options.body instanceof FormData)) {
    headers['Content-Type'] = headers['Content-Type'] || 'application/json';
  } else if (!options.body) {
    headers['Content-Type'] = headers['Content-Type'] || 'application/json';
  }

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  if (secretKey) {
    headers['x-secret-key'] = secretKey;
  }

  const url = `${BASE_URL}${path}`;
  const fetchOptions = {
    ...options,
    headers,
  };

  try {
    let response = await fetch(url, fetchOptions);

    // If access token is expired (unauthorized/forbidden), try to refresh token
    if (response.status === 403 || response.status === 401) {
      const data = await response.clone().json().catch(() => ({}));
      console.warn(`[apiFetch] Got ${response.status} from ${path}:`, data.message);
      
      // Attempt token refresh on any auth failure (token may be expired or invalid)
      // Skip refresh if it's a role-based denial (Access denied: Insufficient permissions)
      const isRoleDenied = data.message && data.message.includes('Insufficient permissions');
      
      if (!isRoleDenied) {
        console.log('[apiFetch] Attempting token refresh...');
        const refreshed = await refreshAccessToken();
        
        if (refreshed) {
          // Retry request with new token
          const newToken = useAuthStore.getState().token;
          headers['Authorization'] = `Bearer ${newToken}`;
          console.log('[apiFetch] Token refreshed successfully. Retrying request...');
          response = await fetch(url, {
            ...options,
            headers,
          });
        } else {
          console.warn('[apiFetch] Token refresh failed. User may need to log in again.');
        }
      }
    }

    return response;
  } catch (error) {
    console.error('API Fetch error:', error);
    throw error;
  }
};
