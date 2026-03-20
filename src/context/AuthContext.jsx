import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check local storage for existing session
    const storedUser = localStorage.getItem('interview_user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const login = (email, password) => {
    if (email === 'Akash@python.com' && password === 'Pydev@123!') {
      const adminUser = { email, role: 'admin', name: 'Akash' };
      setUser(adminUser);
      localStorage.setItem('interview_user', JSON.stringify(adminUser));
      return { success: true, role: 'admin' };
    } else if (email === 'Bharu@python.com' && password === 'Pylearn@432!') {
      const candidateUser = { email, role: 'user', name: 'Bharu' };
      setUser(candidateUser);
      localStorage.setItem('interview_user', JSON.stringify(candidateUser));
      return { success: true, role: 'user' };
    }
    return { success: false, message: 'Invalid credentials' };
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('interview_user');
  };

  if (loading) return null; // or a simple spinner

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
