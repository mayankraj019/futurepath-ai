import { supabase, isSupabaseConfigured } from "./client";
import {
  type CareerProfileRow,
  type RecommendationSnapshotRow,
  type UserActivityRow,
  rowToProfile,
  profileToRowPayload,
} from "./types";
import { EMPTY_PROFILE, type Profile, type CareerMatchResult } from "../futurepath/data";
import { sanitizeProfile, sanitizeMilestones } from "../futurepath/storage";

export interface SyncResult {
  profile: Profile;
  milestones: boolean[];
  completed: boolean;
  migratedFromLocal: boolean;
}

/**
 * Checks if a profile has meaningful user-entered data.
 */
export function hasProfileData(p: Profile): boolean {
  const hasCoreIdentity = Boolean(p.name && p.name.trim().length > 0);
  const hasSubstantiveChoices = Boolean(
    p.ageRange ||
    p.stream ||
    (p.interests && p.interests.length > 0) ||
    (p.traits && p.traits.length > 0) ||
    (p.goals && p.goals.length > 0),
  );

  return hasCoreIdentity || hasSubstantiveChoices;
}

/**
 * Loads or initializes user career data from Supabase, handling migration from localStorage.
 *
 * Rules:
 * 1. Database profile ALWAYS takes precedence if it exists.
 * 2. If no database profile exists but localStorage has data, migrate local data to Supabase.
 * 3. If neither exists, initialize default empty state.
 */
export async function loadOrMigrateUserCareerData(
  userId: string,
  localProfile: Profile,
  localMilestones: boolean[],
  localCompleted: boolean,
): Promise<SyncResult> {
  if (!isSupabaseConfigured()) {
    // If Supabase is not yet configured, gracefully use localStorage state
    return {
      profile: localProfile,
      milestones: localMilestones,
      completed: localCompleted,
      migratedFromLocal: false,
    };
  }

  try {
    // Step 1: Query database for existing career_profiles record
    const { data: dbRow, error } = await supabase
      .from("career_profiles")
      .select("*")
      .eq("user_id", userId)
      .maybeSingle();

    if (error) {
      console.warn("[FuturePath Auth] Failed to fetch career profile from database:", error);
      return {
        profile: localProfile,
        milestones: localMilestones,
        completed: localCompleted,
        migratedFromLocal: false,
      };
    }

    // Scenario A: Database profile exists -> Database is the absolute source of truth
    if (dbRow) {
      const sanitized = sanitizeProfile(
        {
          name: dbRow.name,
          ageRange: dbRow.age_range,
          education: dbRow.education,
          stream: dbRow.stream,
          interests: dbRow.interests,
          traits: dbRow.traits,
          workPref: dbRow.work_preferences,
          goals: dbRow.goals,
        },
        EMPTY_PROFILE,
      );

      const milestones = sanitizeMilestones(dbRow.milestones, [
        false,
        false,
        false,
        false,
        false,
        false,
      ]);
      const completed = Boolean(dbRow.completed);

      // If database had an orphaned education level on an otherwise blank profile,
      // clean it up in the database so it never comes back.
      if (dbRow.education && !sanitized.education && !completed) {
        supabase
          .from("career_profiles")
          .update({ education: "" })
          .eq("user_id", userId)
          .then(() => {});
      }

      return {
        profile: sanitized,
        milestones,
        completed,
        migratedFromLocal: false,
      };
    }

    // Scenario B: No database profile exists. Check if local profile has data to migrate.
    const hasLocal = hasProfileData(localProfile);
    const profileToSave = hasLocal ? localProfile : EMPTY_PROFILE;
    const milestonesToSave =
      localMilestones.length === 6 ? localMilestones : [false, false, false, false, false, false];
    const completedToSave = Boolean(localCompleted);

    const payload = profileToRowPayload(userId, profileToSave, milestonesToSave, completedToSave);

    const { error: insertError } = await supabase.from("career_profiles").insert(payload);

    if (insertError) {
      console.warn("[FuturePath Auth] Failed to persist initial profile to database:", insertError);
    }

    return {
      profile: profileToSave,
      milestones: milestonesToSave,
      completed: completedToSave,
      migratedFromLocal: hasLocal,
    };
  } catch (err) {
    console.warn("[FuturePath Auth] Error during career data sync:", err);
    return {
      profile: localProfile,
      milestones: localMilestones,
      completed: localCompleted,
      migratedFromLocal: false,
    };
  }
}

/**
 * Persists the career profile to Supabase Postgres.
 */
export async function saveUserCareerData(
  userId: string,
  profile: Profile,
  milestones: boolean[],
  completed: boolean,
): Promise<boolean> {
  if (!isSupabaseConfigured() || !userId) return false;

  try {
    const payload = profileToRowPayload(userId, profile, milestones, completed);

    const { error } = await supabase
      .from("career_profiles")
      .upsert(payload, { onConflict: "user_id" });

    if (error) {
      console.warn("[FuturePath Auth] Failed to save career profile:", error);
      return false;
    }
    return true;
  } catch (err) {
    console.warn("[FuturePath Auth] Exception while saving career profile:", err);
    return false;
  }
}

/**
 * Saves an immutable recommendation snapshot to Supabase.
 */
export async function saveRecommendationSnapshot(
  userId: string,
  topMatch: CareerMatchResult,
  rankedList: CareerMatchResult[],
  engineVersion = "v2.4",
): Promise<boolean> {
  if (!isSupabaseConfigured() || !userId || !topMatch) return false;

  try {
    const payload: Omit<RecommendationSnapshotRow, "id" | "created_at"> = {
      user_id: userId,
      career_id: topMatch.career.id,
      career_name: topMatch.career.name,
      fit_score: topMatch.score,
      readiness_score: topMatch.readiness ?? 50,
      engine_version: engineVersion,
      snapshot_data: {
        topMatch: {
          career: topMatch.career,
          score: topMatch.score,
          readiness: topMatch.readiness,
          contradictionCount: topMatch.contradictions?.length ?? 0,
          dimensionScores: topMatch.dimensionScores,
          realWorldPrediction: topMatch.realWorldPrediction,
        },
        topThreeCareers: rankedList.slice(0, 3).map((m) => ({
          id: m.career.id,
          name: m.career.name,
          score: m.score,
          readiness: m.readiness,
        })),
        recordedAt: new Date().toISOString(),
      },
    };

    const { error } = await supabase.from("recommendation_snapshots").insert(payload);

    if (error) {
      console.warn("[FuturePath Auth] Failed to save recommendation snapshot:", error);
      return false;
    }
    return true;
  } catch (err) {
    console.warn("[FuturePath Auth] Exception saving recommendation snapshot:", err);
    return false;
  }
}

/**
 * Fetches historical recommendation snapshots for the authenticated user.
 */
export async function getRecommendationSnapshots(
  userId: string,
): Promise<RecommendationSnapshotRow[]> {
  if (!isSupabaseConfigured() || !userId) return [];

  try {
    const { data, error } = await supabase
      .from("recommendation_snapshots")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(10);

    if (error) {
      console.warn("[FuturePath Auth] Failed to fetch snapshots:", error);
      return [];
    }
    return data || [];
  } catch {
    return [];
  }
}

/**
 * LocalStorage fallback key for activities
 */
const ACTIVITIES_STORAGE_KEY = "fp:activities";

export function getLocalActivities(): UserActivityRow[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(ACTIVITIES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveLocalActivity(act: UserActivityRow): void {
  if (typeof window === "undefined") return;
  try {
    const existing = getLocalActivities();
    const updated = [act, ...existing.filter((e) => e.id !== act.id)].slice(0, 50);
    localStorage.setItem(ACTIVITIES_STORAGE_KEY, JSON.stringify(updated));
  } catch (err) {
    console.warn("[FuturePath Activity] Failed to save local activity:", err);
  }
}

/**
 * Records an activity both locally and to Supabase (if authenticated).
 */
export async function recordUserActivity(
  userId: string | undefined,
  activity: {
    type: string;
    title: string;
    description: string;
    metadata?: Record<string, unknown>;
  },
): Promise<UserActivityRow> {
  const newActivity: UserActivityRow = {
    id: typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `act-${Date.now()}`,
    user_id: userId || "local-guest",
    activity_type: activity.type,
    title: activity.title,
    description: activity.description,
    metadata: activity.metadata || {},
    created_at: new Date().toISOString(),
  };

  // Always save to local cache for instant UI feedback
  saveLocalActivity(newActivity);

  // If user is authenticated and Supabase is configured, persist to database
  if (userId && isSupabaseConfigured()) {
    try {
      const { error } = await supabase.from("user_activities").insert({
        id: newActivity.id,
        user_id: userId,
        activity_type: activity.type,
        title: activity.title,
        description: activity.description,
        metadata: activity.metadata || {},
      });
      if (error) {
        console.warn("[FuturePath Activity] Supabase insert failed:", error);
      }
    } catch (err) {
      console.warn("[FuturePath Activity] Supabase error:", err);
    }
  }

  return newActivity;
}

/**
 * Fetches activity log for the user, pulling from Supabase with local fallback.
 */
export async function getUserActivities(userId?: string): Promise<UserActivityRow[]> {
  const localList = getLocalActivities();

  if (!userId || !isSupabaseConfigured()) {
    return localList;
  }

  try {
    const { data, error } = await supabase
      .from("user_activities")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(40);

    if (error || !data) {
      return localList;
    }

    // Merge database activities with any local entries not yet synced
    const dbIds = new Set(data.map((d) => d.id));
    const combined = [...data, ...localList.filter((l) => !dbIds.has(l.id))];
    combined.sort(
      (a, b) =>
        new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime(),
    );
    return combined.slice(0, 40);
  } catch {
    return localList;
  }
}

/**
 * Updates user display name and profile attributes in Supabase profiles table.
 */
export async function updateUserProfile(
  userId: string,
  updates: { display_name?: string; avatar_url?: string },
): Promise<boolean> {
  if (!userId || !isSupabaseConfigured()) return false;
  try {
    const { error } = await supabase
      .from("profiles")
      .update({
        ...updates,
        updated_at: new Date().toISOString(),
      })
      .eq("id", userId);
    return !error;
  } catch {
    return false;
  }
}
