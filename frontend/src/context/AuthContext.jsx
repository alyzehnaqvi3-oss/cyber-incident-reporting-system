import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import api, { TOKEN_KEY, USER_KEY } from "../services/api";

const AuthContext = createContext(null);

const readUser = () => {
  try {
    return localStorage.getItem(TOKEN_KEY) ? JSON.parse(localStorage.getItem(USER_KEY)) : null;
  } catch {
    return null;
  }
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readUser);
  const [ready, setReady] = useState(!localStorage.getItem(TOKEN_KEY));

  const saveSession = useCallback((token, nextUser) => {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(nextUser));
    setUser(nextUser);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
    const { data } = await api.get("/auth/me");
    saveSession(null, data.user);
    return data.user;
  }, [saveSession]);

  // Validate the stored session once on load.
  useEffect(() => {
    if (!localStorage.getItem(TOKEN_KEY)) return;
    refreshUser().catch(logout).finally(() => setReady(true));
  }, [refreshUser, logout]);

  useEffect(() => {
    const onExpired = () => logout();
    window.addEventListener("cir:session-expired", onExpired);
    return () => window.removeEventListener("cir:session-expired", onExpired);
  }, [logout]);

  const login = useCallback(async (email, password) => {
    const { data } = await api.post("/auth/login", { email, password });
    saveSession(data.token, data.user);
    return data.user;
  }, [saveSession]);

  const register = useCallback(async payload => {
    const { data } = await api.post("/auth/register", payload);
    saveSession(data.token, data.user);
    return data.user;
  }, [saveSession]);

  const updateUser = useCallback(patch => saveSession(null, { ...readUser(), ...patch }), [saveSession]);

  const value = useMemo(
    () => ({ user, ready, isAdmin: user?.role === "admin", login, register, logout, refreshUser, updateUser }),
    [user, ready, login, register, logout, refreshUser, updateUser]
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
