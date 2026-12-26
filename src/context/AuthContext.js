import React, { createContext, useContext, useEffect, useState } from "react";
import { api, errorText } from "../api/local";

const Auth = createContext(null);
export const useAuth = () => useContext(Auth);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(localStorage.getItem("fixflow-profile")));
  const [authError, setAuthError] = useState("");
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    const clear = () => {
      setUser(null);
      setAuthError("");
      setLoading(false);
    };
    window.addEventListener("fixflow-logout", clear);
    if (localStorage.getItem("fixflow-profile")) {
      setLoading(true);
      api
        .get("/auth/me", { signal: controller.signal })
        .then((response) => setUser(response.data.data))
        .catch((error) => {
          if (!controller.signal.aborted && error.response?.status !== 401)
            setAuthError(errorText(error));
        })
        .finally(() => {
          if (!controller.signal.aborted) setLoading(false);
        });
    }
    return () => {
      controller.abort();
      window.removeEventListener("fixflow-logout", clear);
    };
  }, [attempt]);
  function signIn(session) {
    localStorage.setItem("fixflow-profile", session.token);
    setUser(session.user);
    setAuthError("");
  }
  function logout() {
    localStorage.removeItem("fixflow-profile");
    setUser(null);
    setAuthError("");
  }
  function retry() {
    setAuthError("");
    setAttempt((value) => value + 1);
  }
  return (
    <Auth.Provider value={{ user, loading, authError, retry, signIn, logout }}>
      {children}
    </Auth.Provider>
  );
}
