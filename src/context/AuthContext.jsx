import { createContext, useContext, useState } from "react";
import {
  readLocalSession,
  clearLocalSession,
  updateLocalUser,
} from "../services/localAuth.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => readLocalSession());

  const updateProfile = (profileData) => {
    if (!user) {
      throw new Error("No active user session.");
    }

    const updatedUser = updateLocalUser({
      id: user.id,
      ...profileData,
    });

    setUser(updatedUser);

    return updatedUser;
  };

  const logout = () => {
    clearLocalSession();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, setUser, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
