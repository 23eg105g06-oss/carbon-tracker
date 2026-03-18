import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { Navigate, useNavigate, useLocation } from 'react-router-dom';

const AuthContext = createContext(null);

const USERS_KEY = 'ecotrack_users';
const CURRENT_USER_KEY = 'ecotrack_current_user';

function loadUsers() {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
  } catch {
    return [];
  }
}

function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem(CURRENT_USER_KEY));
      if (stored?.username) {
        setUser({ username: stored.username });
      }
    } catch (err) {
      // ignore
    }
  }, []);

  const login = ({ username, password }) => {
    const users = loadUsers();
    const found = users.find((u) => u.username === username && u.password === password);

    if (found) {
      const safe = { username: found.username };
      setUser(safe);
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(safe));
      return { success: true };
    }

    return { success: false, message: 'Invalid username or password' };
  };

  const signup = ({ username, password }) => {
    const users = loadUsers();
    if (users.some((u) => u.username === username)) {
      return { success: false, message: 'User already exists' };
    }

    users.push({ username, password });
    saveUsers(users);

    // Initialize empty data for this user
    localStorage.setItem(`ecotrack_data_${username}`, JSON.stringify({}));

    const safe = { username };
    setUser(safe);
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(safe));

    return { success: true };
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem(CURRENT_USER_KEY);
    navigate('/login');
  };

  const value = useMemo(() => ({ user, login, signup, logout }), [user]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}

export function RequireAuth({ children }) {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}
