import { createContext, useContext, useState, useEffect } from 'react';
import { getMe } from '../api/auth';
import { DEMO_MODE } from '../api/demo';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    if (!DEMO_MODE || !localStorage.getItem('token')) return null;
    try {
      return JSON.parse(localStorage.getItem('user'));
    } catch {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      return null;
    }
  });
  const [loading, setLoading] = useState(() => !DEMO_MODE && Boolean(localStorage.getItem('token')));

  // On app load, restore session from localStorage
  useEffect(() => {
    if (DEMO_MODE) return;
    const token = localStorage.getItem('token');
    if (token) {
      getMe()
        .then((res) => setUser(res.data.data))
        .catch(() => {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
        })
        .finally(() => setLoading(false));
    }
  }, []);

  const login = (userData, token) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
