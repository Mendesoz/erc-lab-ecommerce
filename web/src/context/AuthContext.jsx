import { createContext, useContext, useState } from 'react';
import { requestOtp, verifyOtp } from '../services/auth.service';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(
    JSON.parse(localStorage.getItem('user'))
  );
  const [token, setToken] = useState(
    localStorage.getItem('token')
  );

  const sendCode = async (email) => {
    await requestOtp(email);
  };

  const login = async (email, code) => {
    const data = await verifyOtp(email, code);
    setUser(data.user);
    setToken(data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
    localStorage.setItem('token', data.token);
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.clear();
  };

  return (
    <AuthContext.Provider value={{ user, token, sendCode, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
