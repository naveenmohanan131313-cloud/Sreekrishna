import { createContext, useContext, useState, useEffect, useCallback } from "react";
import {
  auth,
  googleProvider,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  updateProfile,
  isFirebaseConfigured,
} from "../firebase.js";
import { api } from "../api/client.js";

const AuthContext = createContext(null);

const TOKEN_KEY = "sreekrishna_sadhana_token";
const USER_KEY = "sreekrishna_sadhana_user";

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem(USER_KEY);
    try {
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalTab, setAuthModalTab] = useState("login"); // 'login' | 'register'

  // Listen to Firebase Auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser) {
        try {
          const idToken = await fbUser.getIdToken();
          localStorage.setItem(TOKEN_KEY, idToken);
          setToken(idToken);

          // Attempt to sync / fetch profile from backend
          try {
            const dbUser = await api.auth.getMe();
            if (dbUser) {
              setUser(dbUser);
              localStorage.setItem(USER_KEY, JSON.stringify(dbUser));
            }
          } catch (apiErr) {
            // Fallback to Firebase user profile if backend is starting up / unreachable
            console.warn("Backend profile sync notice:", apiErr?.message);
            const fallbackUser = {
              id: fbUser.uid,
              firebase_uid: fbUser.uid,
              email: fbUser.email,
              username: fbUser.displayName || fbUser.email?.split("@")[0] || "devotee",
              full_name: fbUser.displayName || fbUser.email?.split("@")[0] || "Devotee",
              is_active: true,
            };
            setUser(fallbackUser);
            localStorage.setItem(USER_KEY, JSON.stringify(fallbackUser));
          }
        } catch (err) {
          console.error("Error setting up Firebase user token:", err);
          setUser(null);
          setToken(null);
        }
      } else {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
        setToken(null);
        setUser(null);
      }
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const login = useCallback(async (email, password) => {
    if (!isFirebaseConfigured) {
      throw new Error(
        "Firebase is not configured yet. Please provide your VITE_FIREBASE_* environment variables."
      );
    }
    const cred = await signInWithEmailAndPassword(auth, email, password);
    const idToken = await cred.user.getIdToken();
    localStorage.setItem(TOKEN_KEY, idToken);
    setToken(idToken);
    setIsAuthModalOpen(false);
    return cred.user;
  }, []);

  const register = useCallback(async ({ email, password, full_name, username }) => {
    if (!isFirebaseConfigured) {
      throw new Error(
        "Firebase is not configured yet. Please provide your VITE_FIREBASE_* environment variables."
      );
    }
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    const displayName = full_name?.trim() || username?.trim() || "";
    if (displayName) {
      try {
        await updateProfile(cred.user, { displayName });
      } catch (profileErr) {
        console.warn("Could not set display name on Firebase user:", profileErr);
      }
    }
    const idToken = await cred.user.getIdToken();
    localStorage.setItem(TOKEN_KEY, idToken);
    setToken(idToken);
    setIsAuthModalOpen(false);
    return cred.user;
  }, []);

  const loginWithGoogle = useCallback(async () => {
    if (!isFirebaseConfigured) {
      throw new Error(
        "Firebase is not configured yet. Please provide your VITE_FIREBASE_* environment variables."
      );
    }
    const cred = await signInWithPopup(auth, googleProvider);
    const idToken = await cred.user.getIdToken();
    localStorage.setItem(TOKEN_KEY, idToken);
    setToken(idToken);
    setIsAuthModalOpen(false);
    return cred.user;
  }, []);

  const logout = useCallback(async () => {
    try {
      await signOut(auth);
    } catch (err) {
      console.warn("SignOut error:", err);
    } finally {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      setToken(null);
      setUser(null);
    }
  }, []);

  const openAuthModal = useCallback((tab = "login") => {
    setAuthModalTab(tab);
    setIsAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => {
    setIsAuthModalOpen(false);
  }, []);

  const value = {
    user,
    token,
    isAuthenticated: !!user && !!token,
    isLoading,
    login,
    register,
    loginWithGoogle,
    logout,
    isAuthModalOpen,
    authModalTab,
    setAuthModalTab,
    openAuthModal,
    closeAuthModal,
    isFirebaseConfigured,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
