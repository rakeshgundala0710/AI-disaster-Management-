import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

const DEFAULT_USER = {
  id: 'USR-8821',
  name: 'Commander Srinivas K',
  email: 'commander@emergency.gov.in',
  role: 'National Incident Controller',
  department: 'Disaster Management & Rapid Response Command',
  avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=256&q=80',
  badgeId: 'NIC-INDIA-01',
  securityClearance: 'Level 5 (Unrestricted)'
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('aegis_auth_user');
    return saved ? JSON.parse(saved) : DEFAULT_USER;
  });

  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    const token = localStorage.getItem('aegis_auth_token');
    return !!token || true; // Default logged in for smooth demo experience
  });

  useEffect(() => {
    if (user) {
      localStorage.setItem('aegis_auth_user', JSON.stringify(user));
      localStorage.setItem('aegis_auth_token', 'demo-session-token-aegis-99');
    } else {
      localStorage.removeItem('aegis_auth_user');
      localStorage.removeItem('aegis_auth_token');
    }
  }, [user]);

  const login = async (email, password) => {
    // Simulated demo auth
    let name = 'Incident Commander';
    let role = 'Operations Controller';

    if (email.toLowerCase().includes('medic')) {
      name = 'Dr. Priya Sundaram';
      role = 'Emergency Health Director';
    } else if (email.toLowerCase().includes('rescue')) {
      name = 'Major A. Rathore';
      role = 'Tactical Search & Rescue Lead';
    } else {
      name = 'Commander Srinivas K';
      role = 'National Incident Controller';
    }

    const userData = {
      ...DEFAULT_USER,
      email: email || DEFAULT_USER.email,
      name,
      role
    };

    setUser(userData);
    setIsAuthenticated(true);
    return true;
  };

  const logout = () => {
    setUser(null);
    setIsAuthenticated(false);
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated, login, logout }}>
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

