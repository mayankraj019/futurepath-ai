/**
 * FuturePath AI — Resilient, SSR-Safe Local Storage Engine
 *
 * Implements:
 * 1. SSR safety (zero server-side window/localStorage access)
 * 2. Strict schema validation & sanitization on read
 * 3. Graceful fallback for corrupted, truncated, or legacy schema data
 * 4. Zero layout flash with backward compatibility
 * 5. Cross-tab synchronization via storage event listeners
 */

import { useEffect, useState, useCallback, useRef } from "react";
import type { Profile } from "./recommendationEngine.ts";

/**
 * Sanitizes and validates a stored profile against the canonical Profile schema.
 * Recovers missing fields with empty defaults to prevent downstream null reference crashes.
 */
export function sanitizeProfile(raw: unknown, fallback: Profile): Profile {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return fallback;
  }

  const obj = raw as Record<string, unknown>;

  const sanitizeString = (val: unknown, def: string): string => {
    return typeof val === "string" ? val.trim() : def;
  };

  const sanitizeStringArray = (val: unknown): string[] => {
    if (!Array.isArray(val)) return [];
    return val.filter((item): item is string => typeof item === "string" && item.trim().length > 0);
  };

  const name = sanitizeString(obj.name, fallback.name);
  const ageRange = sanitizeString(obj.ageRange, fallback.ageRange);
  let education = sanitizeString(obj.education, fallback.education);
  const stream = sanitizeString(obj.stream, fallback.stream);
  const interests = sanitizeStringArray(obj.interests);
  const traits = sanitizeStringArray(obj.traits);
  const workPref = sanitizeString(obj.workPref, fallback.workPref);
  const goals = sanitizeStringArray(obj.goals);
  const location = sanitizeString(obj.location, fallback.location || "Global / Remote");

  // If a profile has no identifying name, age range, stream, or interests/traits/goals (unstarted/blank assessment),
  // do not retain an orphaned education or work preference from an abandoned/unstarted session.
  if (
    !name &&
    !ageRange &&
    !stream &&
    interests.length === 0 &&
    traits.length === 0 &&
    goals.length === 0
  ) {
    education = "";
  }

  return {
    name,
    ageRange,
    education,
    stream,
    interests,
    traits,
    workPref,
    goals,
    location,
  };
}

/**
 * Sanitizes and validates the milestones array.
 * Guarantees a boolean array of length 6 matching the 6 roadmap phases.
 */
export function sanitizeMilestones(raw: unknown, fallback: boolean[]): boolean[] {
  if (!Array.isArray(raw)) {
    return fallback.length === 6 ? fallback : [false, false, false, false, false, false];
  }

  const result: boolean[] = [];
  for (let i = 0; i < 6; i++) {
    result.push(Boolean(raw[i]));
  }
  return result;
}

/**
 * General-purpose validator dispatch based on key name or type.
 */
export function sanitizeStoredValue<T>(key: string, rawValue: unknown, fallback: T): T {
  if (rawValue === null || rawValue === undefined) {
    return fallback;
  }

  if (key === "fp:profile") {
    return sanitizeProfile(rawValue, fallback as unknown as Profile) as unknown as T;
  }

  if (key === "fp:milestones") {
    return sanitizeMilestones(rawValue, fallback as unknown as boolean[]) as unknown as T;
  }

  if (typeof fallback === "boolean") {
    return Boolean(rawValue) as unknown as T;
  }

  if (typeof fallback === "string") {
    return (typeof rawValue === "string" ? rawValue : fallback) as unknown as T;
  }

  if (typeof fallback === "number") {
    return (typeof rawValue === "number" && !isNaN(rawValue) ? rawValue : fallback) as unknown as T;
  }

  return rawValue as T;
}

/**
 * Resilient, SSR-safe hook for localStorage persistence with automatic schema validation.
 */
export function useLocalStorage<T>(
  key: string,
  initial: T,
  customValidator?: (raw: unknown, fallback: T) => T,
) {
  const [value, setValue] = useState<T>(initial);
  const [hydrated, setHydrated] = useState(false);
  const initialRef = useRef(initial);
  initialRef.current = initial;
  const validatorRef = useRef(customValidator);
  validatorRef.current = customValidator;

  // 1. Initial hydration on client mount (runs once per key)
  useEffect(() => {
    if (typeof window === "undefined") return;

    try {
      const raw = localStorage.getItem(key);
      if (raw !== null) {
        try {
          const parsed = JSON.parse(raw);
          const sanitized = validatorRef.current
            ? validatorRef.current(parsed, initialRef.current)
            : sanitizeStoredValue<T>(key, parsed, initialRef.current);

          setValue(sanitized);
        } catch {
          // Corrupted JSON in localStorage: recover with initial fallback
          console.warn(
            `[FuturePath Storage] Corrupted JSON in localStorage key "${key}". Resetting to fallback.`,
          );
          setValue(initialRef.current);
        }
      }
    } catch {
      // Storage access blocked (e.g. private browsing mode / disabled cookies)
    }

    setHydrated(true);
  }, [key]);

  // 2. High-performance debounced write with beforeunload flush (prevents main thread jank)
  useEffect(() => {
    if (!hydrated || typeof window === "undefined") return;

    const timer = setTimeout(() => {
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch (err) {
        console.warn(`[FuturePath Storage] Failed to write key "${key}" to localStorage:`, err);
      }
    }, 150);

    const handleBeforeUnload = () => {
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch {
        // ignore
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      clearTimeout(timer);
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [key, value, hydrated]);

  // 3. Cross-tab synchronization listener
  useEffect(() => {
    if (typeof window === "undefined") return;

    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === key && e.newValue !== null) {
        try {
          const parsed = JSON.parse(e.newValue);
          const sanitized = validatorRef.current
            ? validatorRef.current(parsed, initialRef.current)
            : sanitizeStoredValue<T>(key, parsed, initialRef.current);
          setValue(sanitized);
        } catch {
          // Ignore invalid cross-tab payloads
        }
      }
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, [key]);

  const updateValue = useCallback((valOrUpdater: T | ((prev: T) => T)) => {
    setValue(valOrUpdater);
  }, []);

  return [value, updateValue, hydrated] as const;
}

/**
 * Completely clears all local career recommendations and assessment state.
 * Used during sign out so that private recommendations and assessment results
 * disappear and do not linger on the client machine.
 */
export function clearAllLocalCareerData() {
  if (typeof window === "undefined") return;
  try {
    const keysToRemove = [
      "fp:profile",
      "fp:milestones",
      "fp:completed",
      "fp:snapshot",
      "futurepath_profile",
      "futurepath_milestones",
      "futurepath_completed",
      "futurepath_snapshot",
    ];
    for (const k of keysToRemove) {
      localStorage.removeItem(k);
    }
  } catch (err) {
    console.warn("[FuturePath Storage] Error clearing local career data:", err);
  }
}
