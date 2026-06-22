import React, { createContext, useContext, useEffect, useState } from "react";
import { 
  signInWithPopup, 
  signOut, 
  onAuthStateChanged, 
  User 
} from "firebase/auth";
import { auth, googleAuthProvider } from "../lib/firebase.ts";

export interface AuthUser {
  uid: string;
  email: string;
  name?: string;
  picture?: string;
  role: string; // 'super_admin' | 'staff'
}

interface AuthContextType {
  user: AuthUser | null;
  loading: boolean;
  token: string | null;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  loginLocally: (token: string, user: AuthUser) => void;
  logoutLocally: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState<string | null>(null);

  // Initial check for cached local sessions
  useEffect(() => {
    const cachedToken = localStorage.getItem("epic_token");
    const cachedUser = localStorage.getItem("epic_user");

    if (cachedToken && cachedUser) {
      setToken(cachedToken);
      setUser(JSON.parse(cachedUser));
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser: User | null) => {
      setLoading(true);
      if (firebaseUser) {
        try {
          const rawToken = await firebaseUser.getIdToken();
          setToken(rawToken);

          const response = await fetch("/api/auth/me", {
            headers: {
              "Authorization": `Bearer ${rawToken}`
            }
          });
          
          if (response.ok) {
            const data = await response.json();
            setUser(data.user);
          } else {
            console.error("Failed to sync auth state on backend");
            setUser(null);
          }
        } catch (err) {
          console.error("Error setting user token:", err);
          setUser(null);
        }
      } else {
        setUser(null);
        setToken(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const loginWithGoogle = async () => {
    try {
      setLoading(true);
      await signInWithPopup(auth, googleAuthProvider);
    } catch (err) {
      console.error("Google Sign In Interrupted:", err);
      setLoading(false);
      throw err;
    }
  };

  const loginLocally = (authToken: string, authUser: AuthUser) => {
    setToken(authToken);
    setUser(authUser);
    localStorage.setItem("epic_token", authToken);
    localStorage.setItem("epic_user", JSON.stringify(authUser));
  };

  const logoutLocally = () => {
    localStorage.removeItem("epic_token");
    localStorage.removeItem("epic_user");
    setToken(null);
    setUser(null);
  };

  const logout = async () => {
    setLoading(true);
    logoutLocally();
    try {
      await signOut(auth);
    } catch (e) {
      // Ignored
    }
    setLoading(false);
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      loading, 
      token, 
      loginWithGoogle, 
      logout,
      loginLocally,
      logoutLocally
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
