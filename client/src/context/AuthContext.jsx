import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api, hasToken, setToken, setUnauthorizedHandler } from "../api.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(!hasToken());

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => setUnauthorizedHandler(logout), [logout]);

  // Restore the session after a page refresh
  useEffect(() => {
    if (!hasToken()) return;
    api("/auth/me")
      .then((d) => setUser(d.user))
      .catch(() => setToken(null))
      .finally(() => setReady(true));
  }, []);

  const accept = (data) => {
    setToken(data.token);
    setUser(data.user);
    return data.user;
  };
  const login = async (email, password) => accept(await api("/auth/login", { method: "POST", body: { email, password } }));
  const register = async (name, email, password) =>
    accept(await api("/auth/register", { method: "POST", body: { name, email, password } }));

  if (!ready) return <p className="page">Loading...</p>;
  return <AuthContext.Provider value={{ user, login, register, logout }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
