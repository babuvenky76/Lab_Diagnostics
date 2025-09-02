import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

// Store user data in localStorage
const setUserData = (userData) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem('user', JSON.stringify(userData));
  }
};

// Get user data from localStorage with token validation
export const getUser = () => {
  if (typeof window !== 'undefined') {
    const user = localStorage.getItem('user');
    const accessToken = localStorage.getItem('accessToken');
    
    if (!user || !accessToken) {
      return null;
    }

    try {
      // Basic JWT expiration check
      const token = JSON.parse(atob(accessToken.split('.')[1]));
      if (token.exp * 1000 < Date.now()) {
        localStorage.clear();
        return null;
      }
      return JSON.parse(user);
    } catch (error) {
      localStorage.clear();
      return null;
    }
  }
  return null;
};

// Validate token with backend
export const validateToken = async () => {
  try {
    const accessToken = localStorage.getItem('accessToken');
    if (!accessToken) return false;

    // First check if token is expired based on local JWT payload
    try {
      const payload = JSON.parse(atob(accessToken.split('.')[1]));
      if (payload.exp * 1000 < Date.now()) {
        // Token is expired, try to refresh
        const refreshToken = localStorage.getItem('refreshToken');
        if (!refreshToken) {
          localStorage.clear();
          return false;
        }
        
        const response = await axios.post(`${API_URL}/api/auth/refresh`, { refreshToken });
        if (response.data?.accessToken) {
          localStorage.setItem('accessToken', response.data.accessToken);
          if (response.data.refreshToken) {
            localStorage.setItem('refreshToken', response.data.refreshToken);
          }
          return true;
        }
        return false;
      }
    } catch (e) {
      console.error('Error parsing token:', e);
      return false;
    }

    // If token is not expired, validate with backend
    const response = await axios.post(`${API_URL}/api/auth/validate-token`, null, {
      headers: { Authorization: `Bearer ${accessToken}` }
    });

    return response.status === 200;
  } catch (error) {
    if (error.response?.status === 401) {
      // Try to refresh the token
      try {
        const refreshToken = localStorage.getItem('refreshToken');
        if (!refreshToken) {
          localStorage.clear();
          throw new Error('No refresh token');
        }

        const response = await axios.post(`${API_URL}/api/auth/refresh`, {
          refreshToken
        });

        if (response.data.accessToken) {
          setTokens(response.data.accessToken, response.data.refreshToken);
          // Try the validation again with new token
          const validationResponse = await axios.post(`${API_URL}/api/auth/validate-token`, null, {
            headers: { Authorization: `Bearer ${response.data.accessToken}` }
          });
          return validationResponse.status === 200;
        }
        localStorage.clear();
        return false;
      } catch (refreshError) {
        localStorage.clear();
      }
    }
    return false;
  }
};

// Store tokens in localStorage with enhanced security
const setTokens = (accessToken, refreshToken) => {
  if (typeof window !== 'undefined') {
    // Validate token format
    if (!accessToken || !accessToken.split('.').length === 3) {
      throw new Error('Invalid token format');
    }

    localStorage.setItem('accessToken', accessToken);
    if (refreshToken) {
      localStorage.setItem('refreshToken', refreshToken);
    }
    
    // Set token expiry check
    const payload = JSON.parse(atob(accessToken.split('.')[1]));
    localStorage.setItem('tokenExp', payload.exp * 1000);
  }
};

// Get tokens from localStorage
export const getTokens = () => {
  if (typeof window !== 'undefined') {
    return {
      accessToken: localStorage.getItem('accessToken'),
      refreshToken: localStorage.getItem('refreshToken')
    };
  }
  return { accessToken: null, refreshToken: null };
};

// Authenticated fetch wrapper
export const fetchWithAuth = async (endpoint, options = {}) => {
  try {
    const { accessToken } = getTokens();
    if (!accessToken) {
      clearAuth();
      throw new Error('No access token');
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers: {
        ...options.headers,
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      }
    });

    if (response.ok) {
      return response;
    }

    if (response.status === 401) {
      const { refreshToken } = getTokens();
      if (!refreshToken) {
        clearAuth();
        throw new Error('Session expired');
      }

      const refreshResponse = await fetch(`${API_URL}/api/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken })
      });

      if (!refreshResponse.ok) {
        clearAuth();
        throw new Error('Failed to refresh session');
      }

      const tokens = await refreshResponse.json();
      setTokens(tokens.accessToken, tokens.refreshToken);

      const retryResponse = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        headers: {
          ...options.headers,
          Authorization: `Bearer ${tokens.accessToken}`,
          'Content-Type': 'application/json'
        }
      });

      if (!retryResponse.ok) {
        throw new Error('Request failed after token refresh');
      }

      return retryResponse;
    }

    throw new Error(`Request failed with status ${response.status}`);
  } catch (error) {
    console.error('Fetch error:', error);
    throw error;
  }
};

// Clear all auth data from localStorage
export const clearAuth = () => {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('user');
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
  }
};

// Login user
export const login = async (email, password) => {
  try {
    // First, attempt to login
    const loginResponse = await axios.post(`${API_URL}/api/auth/login`, {
      email,
      password
    });
    
    if (!loginResponse.data?.accessToken) {
      throw new Error('Invalid response from server');
    }
    
    const { accessToken, refreshToken } = loginResponse.data;
    setTokens(accessToken, refreshToken);
    
    // Then, get user profile with the new token
    try {
      const userResponse = await axios.get(`${API_URL}/api/auth/me`, {
        headers: { 
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!userResponse.data?.data) {
        throw new Error('Invalid user data response');
      }
      
      setUserData(userResponse.data.data);
      return userResponse.data.data;
    } catch (profileError) {
      console.error('Error fetching user profile:', profileError);
      // If we can't get the profile, clear auth and throw error
      clearAuth();
      throw new Error('Failed to fetch user profile');
    }
  } catch (error) {
    // Clear any partial auth state on error
    clearAuth();
    if (error.response?.data?.error) {
      throw new Error(error.response.data.error);
    }
    throw error;
  }
};

// Register user
export const register = async (userData) => {
  try {
    const response = await axios.post(`${API_URL}/api/auth/register`, userData);
    return response.data;
  } catch (error) {
    throw error?.response?.data || error.message;
  }
};

// Unified logout function that handles both API call and navigation
export const logout = async (router) => {
  try {
    const { refreshToken } = getTokens();
    if (refreshToken) {
      await axios.post(`${API_URL}/api/auth/logout`, { refreshToken });
    }
  } catch (error) {
    console.error('Logout error:', error);
  } finally {
    clearAuth();
    if (router) {
      router.replace('/');
    }
  }
};

// Refresh access token
export const refreshAccessToken = async () => {
  try {
    const { refreshToken } = getTokens();
    if (!refreshToken) throw new Error('No refresh token available');

    const response = await axios.post(`${API_URL}/api/auth/refresh`, {
      refreshToken
    });

    const { accessToken: newAccessToken, refreshToken: newRefreshToken } = response.data;
    setTokens(newAccessToken, newRefreshToken);
    return newAccessToken;
  } catch (error) {
    clearAuth();
    throw error;
  }
};

// Create axios instance with auth header and token refresh
export const authApi = axios.create({
  baseURL: API_URL
});

// Add auth header interceptor
authApi.interceptors.request.use(
  (config) => {
    const { accessToken } = getTokens();
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Add token refresh interceptor
authApi.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        const newAccessToken = await refreshAccessToken();
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return authApi(originalRequest);
      } catch (refreshError) {
        clearAuth();
        // Do not force redirect on auth errors, let components handle navigation
        return Promise.reject(refreshError);
      }
    }
    return Promise.reject(error);
  }
);
