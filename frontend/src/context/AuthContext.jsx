import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authAPI, studentAPI, BLUEPRINT_MOCK_DATA } from '../api/api';

const AuthContext = createContext(null);

const TOKEN_KEY = 'student_auth_token';
const USER_KEY = 'student_auth_user';
const DEMO_MODE_KEY = 'student_demo_mode';

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem(USER_KEY);
    return saved ? JSON.parse(saved) : null;
  });
  const [isDemoMode, setIsDemoMode] = useState(() => localStorage.getItem(DEMO_MODE_KEY) === 'true');
  const [isLoading, setIsLoading] = useState(true);
  const [backendAvailable, setBackendAvailable] = useState(null);

  // Sync token to localStorage and update state
  const setSession = (newToken, newUser, demo = false) => {
    if (newToken) {
      localStorage.setItem(TOKEN_KEY, newToken);
      setToken(newToken);
    } else {
      localStorage.removeItem(TOKEN_KEY);
      setToken(null);
    }

    if (newUser) {
      localStorage.setItem(USER_KEY, JSON.stringify(newUser));
      setUser(newUser);
    } else {
      localStorage.removeItem(USER_KEY);
      setUser(null);
    }

    setIsDemoMode(demo);
    localStorage.setItem(DEMO_MODE_KEY, String(demo));
  };

  // Real backend login
  const login = async (email, password) => {
    try {
      const response = await authAPI.login({ email, password });
      const authUser = {
        userId: response.userId,
        email: response.email,
        role: response.role,
        studentId: response.studentId,
        token: response.token,
      };

      setSession(response.token, authUser, false);
      setBackendAvailable(true);
      return { success: true, user: authUser };
    } catch (err) {
      console.warn('Backend login attempt failed:', err);
      if (!err.response) {
        setBackendAvailable(false);
      }
      throw err;
    }
  };

  // Real backend registration
  const register = async (registerData) => {
    try {
      const response = await authAPI.register(registerData);
      const authUser = {
        userId: response.userId,
        email: response.email,
        role: response.role,
        studentId: response.studentId,
        token: response.token,
      };

      setSession(response.token, authUser, false);
      setBackendAvailable(true);
      return { success: true, user: authUser };
    } catch (err) {
      console.warn('Backend register attempt failed:', err);
      if (!err.response) {
        setBackendAvailable(false);
      }
      throw err;
    }
  };

  // Quick Demo / Blueprint Showcase Login
  const loginDemo = () => {
    const demoUser = {
      userId: BLUEPRINT_MOCK_DATA.studentProfile.userId,
      studentId: BLUEPRINT_MOCK_DATA.studentProfile.id,
      email: BLUEPRINT_MOCK_DATA.studentProfile.email,
      name: BLUEPRINT_MOCK_DATA.studentProfile.name,
      role: 'STUDENT',
      branch: BLUEPRINT_MOCK_DATA.studentProfile.branch,
      semester: BLUEPRINT_MOCK_DATA.studentProfile.semester,
    };
    const mockToken = 'demo-jwt-token-' + Math.random().toString(36).substring(2);
    setSession(mockToken, demoUser, true);
    return demoUser;
  };

  const loginDemoAdmin = () => {
    const demoAdmin = {
      userId: 1,
      studentId: null,
      email: 'admin@college.edu',
      name: 'Dr. Vivek Sharma (Dean of Academics)',
      role: 'ADMIN',
      branch: 'Administration',
      semester: null,
    };
    const mockToken = 'demo-admin-token-' + Math.random().toString(36).substring(2);
    setSession(mockToken, demoAdmin, true);
    return demoAdmin;
  };

  // Logout
  const logout = useCallback(() => {
    setSession(null, null, false);
  }, []);

  // Listen for 401 unauthorized events dispatched from Axios client
  useEffect(() => {
    const handleUnauthorized = () => {
      logout();
    };
    window.addEventListener('auth:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('auth:unauthorized', handleUnauthorized);
  }, [logout]);

  // Initial session validation
  useEffect(() => {
    const initAuth = async () => {
      try {
        if (token && !isDemoMode) {
          // Attempt to fetch fresh profile from backend
          const profile = await studentAPI.getMyProfile().catch(() => null);
          if (profile) {
            setUser((prev) => ({
              ...prev,
              ...profile,
              studentId: profile.id,
            }));
            setBackendAvailable(true);
          } else {
            // Backend might be offline or token invalid
            console.info('Backend unreachable or session inactive');
          }
        }
      } catch (err) {
        console.warn('Auth initialization check failed:', err);
      } finally {
        setIsLoading(false);
      }
    };

    initAuth();
  }, [token, isDemoMode]);

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        studentId: user?.studentId || (isDemoMode ? 1 : null),
        isAuthenticated: !!token,
        isDemoMode,
        isLoading,
        backendAvailable,
        login,
        register,
        loginDemo,
        loginDemoAdmin,
        logout,
        setBackendAvailable,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
