import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useMemo,
  type ReactNode,
} from "react";
import type { User, Session, AuthChangeEvent } from "@supabase/supabase-js";
import { clearAllLocalCareerData } from "@/lib/futurepath/storage";
import { supabase, isSupabaseConfigured, formatAuthError } from "./client";

export interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  authenticated: boolean;
  isConfigured: boolean;
  signIn: (email: string, pass: string) => Promise<{ error: string | null }>;
  signUp: (
    email: string,
    pass: string,
    displayName?: string,
  ) => Promise<{ error: string | null; needsEmailVerification: boolean }>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ error: string | null }>;
  updatePassword: (newPass: string) => Promise<{ error: string | null }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const isConfigured = isSupabaseConfigured();

  // Initialize and listen to Supabase auth events
  useEffect(() => {
    let mounted = true;

    if (!isConfigured) {
      setLoading(false);
      return;
    }

    // 1. Initial session fetch
    supabase.auth
      .getSession()
      .then(({ data: { session: initSession }, error }) => {
        if (!mounted) return;
        if (error) {
          console.warn("[FuturePath Auth] Initial session fetch error:", error);
        }
        setSession(initSession);
        setUser(initSession?.user ?? null);
        setLoading(false);
      })
      .catch((err) => {
        if (!mounted) return;
        console.warn("[FuturePath Auth] Session fetch exception:", err);
        setLoading(false);
      });

    // 2. Continuous auth state change listener
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(
      (event: AuthChangeEvent, currentSession: Session | null) => {
        if (!mounted) return;

        setSession(currentSession);
        setUser(currentSession?.user ?? null);
        setLoading(false);

        if (event === "SIGNED_OUT") {
          setUser(null);
          setSession(null);
        }
      },
    );

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [isConfigured]);

  const signIn = useCallback(
    async (email: string, pass: string): Promise<{ error: string | null }> => {
      if (!isConfigured) {
        return {
          error:
            "Supabase is not configured yet. Please configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env.",
        };
      }
      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password: pass,
        });
        if (error) {
          return { error: formatAuthError(error) };
        }
        setUser(data.user);
        setSession(data.session);
        return { error: null };
      } catch (err) {
        return { error: formatAuthError(err) };
      }
    },
    [isConfigured],
  );

  const signUp = useCallback(
    async (
      email: string,
      pass: string,
      displayName?: string,
    ): Promise<{ error: string | null; needsEmailVerification: boolean }> => {
      if (!isConfigured) {
        return {
          error:
            "Supabase is not configured yet. Please configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env.",
          needsEmailVerification: false,
        };
      }
      try {
        // Safe redirect URL calculation for dev and prod
        const redirectUrl =
          typeof window !== "undefined" ? `${window.location.origin}/login` : undefined;

        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password: pass,
          options: {
            data: {
              display_name: displayName?.trim() || splitEmail(email),
            },
            emailRedirectTo: redirectUrl,
          },
        });

        if (error) {
          return { error: formatAuthError(error), needsEmailVerification: false };
        }

        // If session is null but user exists, email confirmation is required by Supabase
        const needsConfirmation = Boolean(data.user && !data.session);

        if (data.session) {
          setUser(data.user);
          setSession(data.session);
        }

        return { error: null, needsEmailVerification: needsConfirmation };
      } catch (err) {
        return { error: formatAuthError(err), needsEmailVerification: false };
      }
    },
    [isConfigured],
  );

  const signOut = useCallback(async () => {
    clearAllLocalCareerData();
    if (!isConfigured) {
      setUser(null);
      setSession(null);
      return;
    }
    try {
      await supabase.auth.signOut();
    } catch (err) {
      console.warn("[FuturePath Auth] SignOut error:", err);
    } finally {
      clearAllLocalCareerData();
      setUser(null);
      setSession(null);
    }
  }, [isConfigured]);

  const resetPassword = useCallback(
    async (email: string): Promise<{ error: string | null }> => {
      if (!isConfigured) {
        return { error: "Supabase is not configured yet. Please configure .env credentials." };
      }
      try {
        const redirectUrl =
          typeof window !== "undefined" ? `${window.location.origin}/reset-password` : undefined;
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: redirectUrl,
        });
        if (error) {
          return { error: formatAuthError(error) };
        }
        return { error: null };
      } catch (err) {
        return { error: formatAuthError(err) };
      }
    },
    [isConfigured],
  );

  const updatePassword = useCallback(
    async (newPass: string): Promise<{ error: string | null }> => {
      if (!isConfigured) {
        return { error: "Supabase is not configured yet. Please configure .env credentials." };
      }
      try {
        const { error } = await supabase.auth.updateUser({
          password: newPass,
        });
        if (error) {
          return { error: formatAuthError(error) };
        }
        return { error: null };
      } catch (err) {
        return { error: formatAuthError(err) };
      }
    },
    [isConfigured],
  );

  const value = useMemo<AuthContextType>(
    () => ({
      user,
      session,
      loading,
      authenticated: Boolean(user),
      isConfigured,
      signIn,
      signUp,
      signOut,
      resetPassword,
      updatePassword,
    }),
    [user, session, loading, isConfigured, signIn, signUp, signOut, resetPassword, updatePassword],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

function splitEmail(email: string): string {
  const parts = email.split("@");
  return parts[0] || "explorer";
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
