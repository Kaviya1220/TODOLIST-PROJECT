import React, { createContext, useContext, useReducer, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

// Set axios base URL to backend
axios.defaults.baseURL = 'http://localhost:5000';

const AuthContext = createContext();

// Action types
const AUTH_ACTIONS = {
  SET_LOADING: 'SET_LOADING',
  SET_USER: 'SET_USER',
  SET_TOKEN: 'SET_TOKEN',
  LOGOUT: 'LOGOUT',
  CLEAR_ERROR: 'CLEAR_ERROR',
  SET_ERROR: 'SET_ERROR'
};

// Initial state
const initialState = {
  user: null,
  token: localStorage.getItem('token'),
  isAuthenticated: !!localStorage.getItem('token'),
  loading: true,
  error: null
};

// Reducer
const authReducer = (state, action) => {
  console.log('Auth reducer action:', action.type, action.payload);
  let newState;
  
  switch (action.type) {
    case AUTH_ACTIONS.SET_LOADING:
      newState = { ...state, loading: action.payload };
      break;
    case AUTH_ACTIONS.SET_USER:
      newState = { 
        ...state, 
        user: action.payload, 
        isAuthenticated: true, 
        loading: false,
        error: null 
      };
      break;
    case AUTH_ACTIONS.SET_TOKEN:
      newState = { 
        ...state, 
        token: action.payload,
        isAuthenticated: !!action.payload,
        loading: false 
      };
      break;
    case AUTH_ACTIONS.LOGOUT:
      newState = { 
        ...state, 
        user: null, 
        token: null, 
        isAuthenticated: false, 
        loading: false,
        error: null 
      };
      break;
    case AUTH_ACTIONS.SET_ERROR:
      newState = { ...state, error: action.payload, loading: false };
      break;
    case AUTH_ACTIONS.CLEAR_ERROR:
      newState = { ...state, error: null };
      break;
    default:
      newState = state;
  }
  
  console.log('Auth state before:', state);
  console.log('Auth state after:', newState);
  return newState;
};

// Auth Provider Component
export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // Set auth token in axios headers
  useEffect(() => {
    if (state.token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${state.token}`;
      localStorage.setItem('token', state.token);
    } else {
      delete axios.defaults.headers.common['Authorization'];
      localStorage.removeItem('token');
    }
  }, [state.token]);

  // Check if user is authenticated on app load
  useEffect(() => {
    const checkAuth = async () => {
      console.log('Checking auth with token:', state.token);
      if (state.token) {
        try {
          const res = await axios.get('/api/auth/me');
          console.log('Auth check successful:', res.data);
          dispatch({ type: AUTH_ACTIONS.SET_USER, payload: res.data.user });
        } catch (error) {
          console.error('Auth check failed:', error);
          dispatch({ type: AUTH_ACTIONS.LOGOUT });
        }
      } else {
        console.log('No token found, setting loading to false');
        dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: false });
      }
    };

    checkAuth();
  }, [state.token]);

  // Register user
  const register = async (userData) => {
    try {
      console.log('Registration attempt with data:', userData);
      dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: true });
      
      const res = await axios.post('/api/auth/register', userData);
      console.log('Registration response:', res.data);
      
      dispatch({ type: AUTH_ACTIONS.SET_TOKEN, payload: res.data.token });
      dispatch({ type: AUTH_ACTIONS.SET_USER, payload: res.data.user });
      
      console.log('Registration successful, user authenticated:', res.data.user);
      toast.success(res.data.message);
      return { success: true };
    } catch (error) {
      console.error('Registration error:', error);
      const message = error.response?.data?.message || 'Registration failed';
      dispatch({ type: AUTH_ACTIONS.SET_ERROR, payload: message });
      toast.error(message);
      return { success: false, message };
    }
  };

  // Login user
  const login = async (credentials) => {
    try {
      console.log('Login attempt with credentials:', credentials);
      dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: true });
      
      const res = await axios.post('/api/auth/login', credentials);
      console.log('Login response:', res.data);
      
      dispatch({ type: AUTH_ACTIONS.SET_TOKEN, payload: res.data.token });
      dispatch({ type: AUTH_ACTIONS.SET_USER, payload: res.data.user });
      
      console.log('Login successful, user authenticated:', res.data.user);
      toast.success(res.data.message);
      return { success: true };
    } catch (error) {
      console.error('Login error:', error);
      const message = error.response?.data?.message || 'Login failed';
      dispatch({ type: AUTH_ACTIONS.SET_ERROR, payload: message });
      toast.error(message);
      return { success: false, message };
    }
  };

  // Phone authentication
  const phoneAuth = async (phoneData) => {
    try {
      dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: true });
      
      const res = await axios.post('/api/auth/phone', phoneData);
      
      toast.success(res.data.message);
      return { success: true, isNewUser: res.data.isNewUser };
    } catch (error) {
      const message = error.response?.data?.message || 'Phone authentication failed';
      dispatch({ type: AUTH_ACTIONS.SET_ERROR, payload: message });
      toast.error(message);
      return { success: false, message };
    }
  };

  // Verify phone OTP
  const verifyPhone = async (verificationData) => {
    try {
      dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: true });
      
      const res = await axios.post('/api/auth/verify-phone', verificationData);
      
      dispatch({ type: AUTH_ACTIONS.SET_TOKEN, payload: res.data.token });
      dispatch({ type: AUTH_ACTIONS.SET_USER, payload: res.data.user });
      
      toast.success(res.data.message);
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Phone verification failed';
      dispatch({ type: AUTH_ACTIONS.SET_ERROR, payload: message });
      toast.error(message);
      return { success: false, message };
    }
  };

  // Google OAuth
  const googleAuth = () => {
    window.location.href = '/api/auth/google';
  };

  // Logout user
  const logout = async () => {
    try {
      if (state.token) {
        await axios.post('/api/auth/logout');
      }
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      dispatch({ type: AUTH_ACTIONS.LOGOUT });
      toast.success('Logged out successfully');
    }
  };

  // Update user profile
  const updateProfile = async (profileData) => {
    try {
      dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: true });
      
      const res = await axios.put('/api/users/profile', profileData);
      
      dispatch({ type: AUTH_ACTIONS.SET_USER, payload: res.data.data });
      
      toast.success(res.data.message);
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Profile update failed';
      toast.error(message);
      return { success: false, message };
    }
  };

  // Clear error
  const clearError = () => {
    dispatch({ type: AUTH_ACTIONS.CLEAR_ERROR });
  };

  const value = {
    ...state,
    register,
    login,
    phoneAuth,
    verifyPhone,
    googleAuth,
    logout,
    updateProfile,
    clearError
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook to use auth context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
