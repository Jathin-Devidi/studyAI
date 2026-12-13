import { createContext, useContext } from "react";
import { useLocalStorage } from "../hooks/useLocalStorage";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useLocalStorage("studyai_user_v1", null);

  const login = ({ email, password }) => {
    if (!email || !email.trim()) {
      throw new Error("Email is required.");
    }
    if (!password || password.length < 4) {
      throw new Error("Password must be at least 4 characters.");
    }

    const cleanEmail = email.trim().toLowerCase();
    const derivedName = cleanEmail.split("@")[0];
    const authenticatedUser = {
      id: "student-001",
      name: derivedName.charAt(0).toUpperCase() + derivedName.slice(1),
      email: cleanEmail
    };

    setUser(authenticatedUser);
    return authenticatedUser;
  };

  const register = ({ name, email, password }) => {
    if (!name || !name.trim()) {
      throw new Error("Full name is required.");
    }
    if (!email || !email.trim()) {
      throw new Error("Email is required.");
    }
    if (!password || password.length < 4) {
      throw new Error("Password must be at least 4 characters.");
    }

    const newUser = {
      id: `student-${Date.now()}`,
      name: name.trim(),
      email: email.trim().toLowerCase()
    };

    setUser(newUser);
    return newUser;
  };

  const logout = () => {
    setUser(null);
  };

  const value = {
    user,
    isAuthenticated: Boolean(user),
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
