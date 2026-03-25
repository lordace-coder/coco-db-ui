"use client";

import { createContext, useContext, useState, useEffect } from "react";
import { db } from "@lib/cocobase";
import { useRouter } from "next/navigation";

const AuthContext = createContext({});

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Add at the top of the file: `import { useRouter } from 'next/navigation'`
  const router = useRouter();
  let subscription = null;
  useEffect(() => {
    // Get initial session

    initAuth();

    // Listen for auth state changes
    db.auth.onAuthEvent({
      onLogin: (user, _) => {
        setUser(user);
        router.push("/dashboard");
      },
      onRegister: (user, _) => {
        setUser(user);
        router.push("/dashboard");
      },
      onLogout: () => {
        router.replace("/login");
      },
    });

    return () => {
      db.auth.clearAuthCallbacks();
    };
  }, []);

  const initAuth = async () => {
    try {
      await db.auth.initAuth();

      if (!db.auth.user) {
        db.auth.logout();
        setLoading(false);
      }

      setUser(db.auth.user);
      setLoading(false);
      
    } catch (error) {
      if (!db.auth.user) {
        db.auth.logout();
        setLoading(false);
      }
    }
  };

  const value = {
    user,
    loading,
    setUser,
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
