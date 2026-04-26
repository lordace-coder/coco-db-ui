"use client";

import { createContext, useContext, useState, useEffect } from "react";
import { db } from "@lib/cocobase";
import { useRouter } from "next/navigation";

const AuthContext = createContext({});

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const router = useRouter();

  useEffect(() => {
    initAuth();

    db.auth.onAuthEvent({
      onLogin: (u) => {
        setUser(u);
        router.push("/dashboard");
      },
      onRegister: (u) => {
        setUser(u);
        router.push("/dashboard");
      },
      onLogout: () => {
        setUser(null);
        router.replace("/login");
      },
    });

    return () => {
      db.auth.clearAuthCallbacks();
    };
  }, []);

  const isTokenExpired = (token) => {
    if (!token) return true;
    try {
      const payload = token.split(".")[1];
      if (!payload) return false;
      const b64 = payload.replace(/-/g, "+").replace(/_/g, "/");
      const padded = b64 + "=".repeat((4 - (b64.length % 4)) % 4);
      const json = JSON.parse(atob(padded));
      return typeof json.exp === "number" && json.exp * 1000 <= Date.now();
    } catch {
      return false;
    }
  };

  const initAuth = async () => {
    try {
      await db.auth.initAuth();
      const currentUser = db.auth.user;
      const currentToken = db.auth.getToken?.();
      if (!currentUser || isTokenExpired(currentToken)) {
        db.auth.logout();
        setUser(null);
      } else {
        setUser(currentUser);
      }
    } catch {
      if (!db.auth.user) db.auth.logout();
      setUser(db.auth.user || null);
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    try {
       db.auth.logout();
    } catch {
      setUser(null);
      router.replace("/login");
    }
  };

  const value = {
    user,
    loading,
    setUser,
    signOut,
    isAuthenticated: !loading && user !== null,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

export default AuthContext;
