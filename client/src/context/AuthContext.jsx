import { createContext, useContext, useState } from 'react';
import { userService } from '../services/userService';

const USER_KEY = 'online_exam_current_user';
const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem(USER_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const login = async (email, password) => {
    const loggedInUser = await userService.login(email, password);
    setUser(loggedInUser);
    localStorage.setItem(USER_KEY, JSON.stringify(loggedInUser));
    return loggedInUser;
  };

  const register = async (formValues) => {
    const createdUser = await userService.register(formValues);
    setUser(createdUser);
    localStorage.setItem(USER_KEY, JSON.stringify(createdUser));
    return createdUser;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem('online_exam_token');
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
