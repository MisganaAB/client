import { useState, useEffect } from "react";
import { api } from "../services/api";
import { AuthContext } from "./AuthContext";

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(!!localStorage.getItem("access_token"));
  const [tab, setTab] = useState("dashboard");
  const handleTab = (tab) => setTab(`${tab}`);
  const fetchUser = async () => {
    try {
      const response = await api.getMe();
      setUser(response.data);
    } catch (error) {
      console.error("Failed to fetch user:", error);
      api.setToken(null);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    const token = localStorage.getItem("access_token");
    if (token) {
      api.setToken(token);
      setTimeout(() => {
        fetchUser();
      }, 0);
    }
  }, []);

  const login = async (email, password) => {
    const response = await api.login(email, password);
    const { access_token, employee } = response.data;
    api.setToken(access_token);
    setUser(employee);
    return response;
  };

  const logout = async () => {
    try {
      await api.logout();
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      api.setToken(null);
      setUser(null);
    }
  };

  const value = {
    user,
    loading,
    login,
    logout,
    isAuthenticated: !!user,
    isAdmin: user?.role === "admin",
    isKitchen: user?.role === "kitchen",
    isWaiter: user?.role === "waiter",
    isCashier: user?.role === "cashier",
    tab,
    handleTab,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
