import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "./types";

// Environment variable resolution safe across Vite, Node.js (tsx), and SSR.
// Uses static import.meta.env.<KEY> accesses so Vite never serializes the entire env object.
function getEnvVar(name: "VITE_SUPABASE_URL" | "VITE_SUPABASE_ANON_KEY"): string {
  if (name === "VITE_SUPABASE_URL" && typeof import.meta !== "undefined" && import.meta.env?.VITE_SUPABASE_URL) {
    return import.meta.env.VITE_SUPABASE_URL as string;
  }
  if (
    name === "VITE_SUPABASE_ANON_KEY" &&
    typeof import.meta !== "undefined" &&
    import.meta.env?.VITE_SUPABASE_ANON_KEY
  ) {
    return import.meta.env.VITE_SUPABASE_ANON_KEY as string;
  }
  if (typeof process !== "undefined" && process.env && process.env[name]) {
    return process.env[name] as string;
  }
  return "";
}

const supabaseUrl = getEnvVar("VITE_SUPABASE_URL");
const supabaseAnonKey = getEnvVar("VITE_SUPABASE_ANON_KEY");

/**
 * Checks if valid Supabase configuration is present.
 */
export function isSupabaseConfigured(): boolean {
  const url = supabaseUrl || getEnvVar("VITE_SUPABASE_URL");
  const key = supabaseAnonKey || getEnvVar("VITE_SUPABASE_ANON_KEY");
  return (
    typeof url === "string" &&
    url.length > 0 &&
    !url.includes("your-project-id") &&
    typeof key === "string" &&
    key.length > 0 &&
    !key.includes("your-supabase-anon-key")
  );
}

// SSR-safe client singleton
let clientInstance: SupabaseClient<Database> | null = null;

export function getSupabaseClient(): SupabaseClient<Database> {
  if (clientInstance) return clientInstance;

  const url = supabaseUrl || getEnvVar("VITE_SUPABASE_URL");
  const key = supabaseAnonKey || getEnvVar("VITE_SUPABASE_ANON_KEY");
  const configured = isSupabaseConfigured();

  // Gracefully provide a dummy URL / Key during SSR or pre-config if env is unset
  const validUrl = configured ? url : "https://placeholder-futurepath.supabase.co";
  const validKey = configured ? key : "placeholder-key";

  clientInstance = createClient<Database>(validUrl, validKey, {
    auth: {
      persistSession: typeof window !== "undefined",
      autoRefreshToken: typeof window !== "undefined",
      detectSessionInUrl: typeof window !== "undefined",
      flowType: "pkce",
    },
  });

  return clientInstance;
}

export const supabase = getSupabaseClient();

/**
 * Normalizes and translates Supabase error responses into concise, user-friendly messages.
 */
export function formatAuthError(error: unknown): string {
  if (!error) return "An unexpected error occurred. Please try again.";

  if (typeof error === "string") return error;

  const errObj = error as {
    message?: string;
    error_description?: string;
    code?: string;
    status?: number;
  };
  const rawMsg = (errObj.message || errObj.error_description || "").toLowerCase();

  if (rawMsg.includes("invalid login credentials") || rawMsg.includes("invalid_grant")) {
    return "Invalid email or password. Please verify your credentials.";
  }

  if (rawMsg.includes("email not confirmed")) {
    return "Please confirm your email address before signing in. Check your inbox for the confirmation link.";
  }

  if (rawMsg.includes("user already registered") || rawMsg.includes("already registered")) {
    return "An account with this email address already exists. Try signing in instead.";
  }

  if (rawMsg.includes("password should be at least") || rawMsg.includes("weak_password")) {
    return "Password must be at least 6 characters long.";
  }

  if (rawMsg.includes("rate limit") || rawMsg.includes("too many requests")) {
    return "Too many requests. Please wait a moment before trying again.";
  }

  if (
    rawMsg.includes("fetch") ||
    rawMsg.includes("network") ||
    rawMsg.includes("failed to fetch")
  ) {
    return "Network connection issue. Please check your internet connection.";
  }

  if (rawMsg.includes("token has expired") || rawMsg.includes("otp_expired")) {
    return "The password reset link has expired or has already been used. Please request a new one.";
  }

  if (!isSupabaseConfigured()) {
    return "Supabase credentials are not configured yet. Please add your VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env.";
  }

  return errObj.message || "An unexpected error occurred. Please try again.";
}
