import { createContext, useContext, useState, useEffect, useCallback } from "react";
import * as authService from "../services/authService";
import { getStoredToken } from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const restoreSession = async () => {
      if (!getStoredToken()) {
        if (isMounted) setAuthLoading(false);
        return;
      }
      try {
        const currentUser = await authService.getCurrentUser();
        if (isMounted) setUser(currentUser);
      } catch {
        authService.logoutUser();
        if (isMounted) setUser(null);
      } finally {
        if (isMounted) setAuthLoading(false);
      }
    };

    restoreSession();
    return () => {
      isMounted = false;
    };
  }, []);

  const login = useCallback(async ({ email, password }) => {
    const res = await authService.loginUser({ email, password });
    setUser(res.user);
    return res.user;
  }, []);

  const register = useCallback(async ({ name, email, password }) => {
    const res = await authService.registerUser({ name, email, password });
    setUser(res.user);
    return res.user;
  }, []);

  const logout = useCallback(() => {
    authService.logoutUser();
    setUser(null);
  }, []);

  const value = {
    user,
    isAuthenticated: Boolean(user),
    authLoading,
    login,
    register,
    logout
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider.");
  }
  return context;
}
