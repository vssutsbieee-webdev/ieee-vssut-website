import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  apiRequest,
  getStoredToken,
  PERMISSION_SECTIONS,
  setStoredToken,
} from "../services/api.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshMe = useCallback(async () => {
    try {
      const data = await apiRequest("/api/auth/me");
      setUser(data.user || null);
    } catch {
      setUser(null);
      if (getStoredToken()) {
        setStoredToken("");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshMe();
  }, [refreshMe]);

  const login = useCallback(async (email, password) => {
    const data = await apiRequest("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    if (data.token) setStoredToken(data.token);
    setUser(data.user);
    return data.user;
  }, []);

  const register = useCallback(async (name, email, password) => {
    const data = await apiRequest("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({ name, email, password }),
    });
    if (data.token) setStoredToken(data.token);
    setUser(data.user);
    return data.user;
  }, []);

  const loginWithGoogle = useCallback(async (credential) => {
    const data = await apiRequest("/api/auth/google", {
      method: "POST",
      body: JSON.stringify({ credential }),
    });
    if (data.token) setStoredToken(data.token);
    setUser(data.user);
    return data.user;
  }, []);

  const logout = useCallback(async () => {
    try {
      await apiRequest("/api/auth/logout", { method: "POST" });
    } catch {
      // Clear local session even if server is offline
    }
    setStoredToken("");
    setUser(null);
  }, []);

  const updateProfile = useCallback(async (updates) => {
    const data = await apiRequest("/api/auth/profile", {
      method: "PUT",
      body: JSON.stringify(updates),
    });
    setUser(data.user);
    return data.user;
  }, []);

  const hasPermission = useCallback(
    (sectionKey) => {
      if (!user) return false;
      if (user.role === "superadmin") return true;
      return Boolean(user.permissions?.[sectionKey]);
    },
    [user]
  );

  const canEditAny = useMemo(() => {
    if (!user) return false;
    if (user.role === "superadmin") return true;
    return PERMISSION_SECTIONS.some((s) => Boolean(user.permissions?.[s.key]));
  }, [user]);

  const isAdmin = useMemo(
    () => user?.role === "superadmin" || user?.role === "admin",
    [user]
  );

  const value = useMemo(
    () => ({
      user,
      loading,
      login,
      register,
      loginWithGoogle,
      logout,
      updateProfile,
      refreshMe,
      hasPermission,
      canEditAny,
      isAdmin,
    }),
    [
      user,
      loading,
      login,
      register,
      loginWithGoogle,
      logout,
      updateProfile,
      refreshMe,
      hasPermission,
      canEditAny,
      isAdmin,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside an AuthProvider");
  }
  return ctx;
}
