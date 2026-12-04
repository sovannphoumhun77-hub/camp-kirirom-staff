import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('romdoul_user');
    return saved ? JSON.parse(saved) : null;
  });

  const loginSuccess = (authResponse) => {
    const userInfo = {
      userId: authResponse.userId,
      username: authResponse.username,
      email: authResponse.email,
      role: authResponse.role,
      avatarUrl: authResponse.avatarUrl,
    };
    localStorage.setItem('romdoul_token', authResponse.token);
    localStorage.setItem('romdoul_user', JSON.stringify(userInfo));
    setUser(userInfo);
    return userInfo;
  };

  const updateAvatar = (avatarUrl) => {
    setUser((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, avatarUrl };
      localStorage.setItem('romdoul_user', JSON.stringify(updated));
      return updated;
    });
  };

  const logout = () => {
    localStorage.removeItem('romdoul_token');
    localStorage.removeItem('romdoul_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loginSuccess, updateAvatar, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
