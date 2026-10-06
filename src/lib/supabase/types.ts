import type { Profile } from "../futurepath/data";

export type UserProfile = {
  id: string;
  email: string | null;
  display_name: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
};

export type CareerProfileRow = {
  id: string;
  user_id: string;
  name: string;
  age_range: string;
  education: string;
  stream: string;
  interests: string[];
  traits: string[];
  work_preferences: string;
  goals: string[];
  milestones: boolean[];
  completed: boolean;
  created_at?: string;
  updated_at?: string;
};

export type RecommendationSnapshotRow = {
  id: string;
  user_id: string;
  career_id: string;
  career_name: string;
  fit_score: number;
  readiness_score: number;
  engine_version: string;
  snapshot_data: Record<string, unknown>;
  created_at?: string;
};

export type UserActivityRow = {
  id: string;
  user_id: string;
  activity_type: string;
  title: string;
  description: string;
  metadata?: Record<string, unknown>;
  created_at?: string;
};

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: UserProfile;
        Insert: Partial<UserProfile> & { id: string };
        Update: Partial<UserProfile>;
        Relationships: [];
      };
      career_profiles: {
        Row: CareerProfileRow;
        Insert: Omit<CareerProfileRow, "id" | "created_at" | "updated_at"> & { id?: string };
        Update: Partial<Omit<CareerProfileRow, "id" | "user_id">>;
        Relationships: [];
      };
      recommendation_snapshots: {
        Row: RecommendationSnapshotRow;
        Insert: Omit<RecommendationSnapshotRow, "id" | "created_at"> & { id?: string };
        Update: Partial<RecommendationSnapshotRow>;
        Relationships: [];
      };
      user_activities: {
        Row: UserActivityRow;
        Insert: Omit<UserActivityRow, "id" | "created_at"> & { id?: string };
        Update: Partial<UserActivityRow>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};

/**
 * Converts a database CareerProfileRow into the application's canonical Profile shape.
 */
export function rowToProfile(row: CareerProfileRow | null | undefined, fallback: Profile): Profile {
  if (!row) return fallback;
  const name = typeof row.name === "string" ? row.name.trim() : fallback.name;
  const ageRange = typeof row.age_range === "string" ? row.age_range.trim() : fallback.ageRange;
  const stream = typeof row.stream === "string" ? row.stream.trim() : fallback.stream;
  const interests = Array.isArray(row.interests) ? row.interests : fallback.interests;
  const traits = Array.isArray(row.traits) ? row.traits : fallback.traits;
  const goals = Array.isArray(row.goals) ? row.goals : fallback.goals;
  let education = typeof row.education === "string" ? row.education.trim() : fallback.education;

  // Prevent orphaned education level from persisting when profile is unstarted/blank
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
    workPref: typeof row.work_preferences === "string" ? row.work_preferences : fallback.workPref,
    goals,
  };
}

/**
 * Converts application Profile + state into a database CareerProfileRow insert/update payload.
 */
export function profileToRowPayload(
  userId: string,
  profile: Profile,
  milestones: boolean[],
  completed: boolean,
): Omit<CareerProfileRow, "id" | "created_at" | "updated_at"> {
  return {
    user_id: userId,
    name: profile.name || "",
    age_range: profile.ageRange || "",
    education: profile.education || "",
    stream: profile.stream || "",
    interests: profile.interests || [],
    traits: profile.traits || [],
    work_preferences: profile.workPref || "",
    goals: profile.goals || [],
    milestones:
      milestones && milestones.length === 6
        ? milestones
        : [false, false, false, false, false, false],
    completed: Boolean(completed),
  };
}
