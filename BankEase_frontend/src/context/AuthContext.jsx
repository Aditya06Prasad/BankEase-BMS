/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useState } from "react";
import api, { getStoredToken } from "../services/api";

const AuthContext = createContext(null);

function readStoredUser() {
  try {
    const raw =
      localStorage.getItem("bankease_user") ||
      sessionStorage.getItem("bankease_user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => getStoredToken());
  const [user, setUser] = useState(() => readStoredUser());

  const persistSession = (nextToken, nextUser, remember = true) => {
    const storage = remember ? localStorage : sessionStorage;
    const otherStorage = remember ? sessionStorage : localStorage;

    otherStorage.removeItem("bankease_token");
    otherStorage.removeItem("bankease_user");

    if (nextToken) {
      storage.setItem("bankease_token", nextToken);
    }
    if (nextUser) {
      storage.setItem("bankease_user", JSON.stringify(nextUser));
    }
  };

  const login = (authResponse, remember = true) => {
    const nextToken = authResponse.token;
    const nextUser = {
      id: authResponse.id,
      name: authResponse.name,
      email: authResponse.email,
      phoneNumber: authResponse.phoneNumber,
      hasPin: Boolean(authResponse.hasPin),
    };
    setToken(nextToken);
    setUser(nextUser);
    persistSession(nextToken, nextUser, remember);
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem("bankease_token");
    localStorage.removeItem("bankease_user");
    sessionStorage.removeItem("bankease_token");
    sessionStorage.removeItem("bankease_user");
  };

  const updateUser = (userData, refreshedToken = null) => {
    const nextUser = {
      id: userData.id,
      name: userData.name,
      email: userData.email,
      phoneNumber: userData.phoneNumber,
      hasPin: Boolean(userData.hasPin),
    };
    const nextToken = refreshedToken || token;
    const useLocal = Boolean(localStorage.getItem("bankease_token"));

    setUser(nextUser);
    if (refreshedToken) {
      setToken(refreshedToken);
    }
    persistSession(nextToken, nextUser, useLocal);
  };

  const refreshProfile = async () => {
    if (!getStoredToken()) return null;
    const { data } = await api.get("/profile");
    updateUser(data, data.token || null);
    return data;
  };

  useEffect(() => {
    const handleUnauthorized = () => {
      setToken(null);
      setUser(null);
    };

    window.addEventListener("bankease:unauthorized", handleUnauthorized);
    return () => {
      window.removeEventListener("bankease:unauthorized", handleUnauthorized);
    };
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(token),
        login,
        logout,
        updateUser,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
