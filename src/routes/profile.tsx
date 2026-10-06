import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, useCallback, useMemo, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/lib/supabase/AuthContext";
import { supabase } from "@/lib/supabase/client";
import {
  getUserActivities,
  recordUserActivity,
  saveUserCareerData,
  updateUserProfile,
  loadOrMigrateUserCareerData,
} from "@/lib/supabase/userDataService";
import type { UserActivityRow } from "@/lib/supabase/types";
import { useLocalStorage } from "@/lib/futurepath/storage";
import {
  EMPTY_PROFILE,
  EDU_LEVELS,
  STREAMS,
  WORK_PREFS,
  POPULAR_COUNTRIES,
  type Profile,
} from "@/lib/futurepath/data";
import { Logo } from "@/components/futurepath/Logo";
import { Button } from "@/components/futurepath/primitives";

const DEFAULT_MILESTONES: boolean[] = [false, false, false, false, false, false];

export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      { title: "Candidate Profile & Career Portfolio — FuturePath" },
      {
        name: "description",
        content:
          "Executive career profile, validated readiness index, and cloud-synchronized execution audit trail.",
      },
    ],
  }),
  component: ProfilePage,
});

function ProfilePage() {
  const { user, authenticated, signOut } = useAuth();
  const navigate = useNavigate();

  const [profile, setProfile] = useLocalStorage<Profile>("fp:profile", EMPTY_PROFILE);
  const [milestones, setMilestones] = useLocalStorage<boolean[]>(
    "fp:milestones",
    DEFAULT_MILESTONES,
  );
  const [completed, setCompleted] = useLocalStorage<boolean>("fp:completed", false);

  const [activities, setActivities] = useState<UserActivityRow[]>([]);
  const [loadingActivities, setLoadingActivities] = useState(true);
  const [activityFilter, setActivityFilter] = useState<"ALL" | "ASSESSMENT" | "MILESTONES" | "SYSTEM">("ALL");

  // Avatar profile picture state
  const [avatarUrl, setAvatarUrl] = useLocalStorage<string>("fp:avatar", "");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);

  // Edit display name state
  const [isEditingName, setIsEditingName] = useState(false);
  const [displayNameInput, setDisplayNameInput] = useState("");
  const [isSavingName, setIsSavingName] = useState(false);

  // Profile edit modal state
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editProfileForm, setEditProfileForm] = useState<Profile>(profile);
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  // Cloud sync on initial load
  useEffect(() => {
    if (!authenticated || !user?.id) return;

    loadOrMigrateUserCareerData(user.id, profile, milestones, completed).then((res) => {
      setProfile(res.profile);
      setMilestones(res.milestones);
      setCompleted(res.completed);
    });

    // Also pull cloud avatar_url if available
    supabase
      .from("profiles")
      .select("avatar_url")
      .eq("id", user.id)
      .maybeSingle()
      .then(({ data }) => {
        if (data?.avatar_url) {
          setAvatarUrl(data.avatar_url);
        }
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authenticated, user?.id]);

  // Load activities from Supabase / localStorage
  const loadActivities = useCallback(async () => {
    setLoadingActivities(true);
    try {
      const data = await getUserActivities(user?.id);
      setActivities(data);
    } catch (err) {
      console.warn("Failed to fetch activities:", err);
    } finally {
      setLoadingActivities(false);
    }
  }, [user?.id]);

  useEffect(() => {
    loadActivities();
  }, [loadActivities]);


  const userEmail = user?.email || "Local Guest Explorer";
  const userDisplayName =
    profile.name?.trim() ||
    (user?.user_metadata?.display_name as string) ||
    displayNameInput ||
    userEmail.split("@")[0];

  useEffect(() => {
    if (user?.user_metadata?.display_name) {
      setDisplayNameInput(user.user_metadata.display_name as string);
    } else if (profile.name) {
      setDisplayNameInput(profile.name);
    } else if (user?.email) {
      setDisplayNameInput(user.email.split("@")[0]);
    }
  }, [user, profile.name]);

  // Save display name
  const handleSaveDisplayName = async () => {
    if (!displayNameInput.trim()) return;
    setIsSavingName(true);
    try {
      if (user?.id) {
        await updateUserProfile(user.id, { display_name: displayNameInput.trim() });
      }
      const updated = { ...profile, name: displayNameInput.trim() };
      setProfile(updated);
      if (user?.id) {
        await saveUserCareerData(user.id, updated, milestones, completed);
      }
      await recordUserActivity(user?.id, {
        type: "PROFILE_UPDATED",
        title: "Profile identity updated",
        description: `Name updated to "${displayNameInput.trim()}".`,
      });
      setIsEditingName(false);
      loadActivities();
    } catch (err) {
      console.warn("Failed to save name:", err);
    } finally {
      setIsSavingName(false);
    }
  };

  // Handle Profile Picture Selection & Compression
  const handlePhotoSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      alert("Please choose an image under 10MB.");
      return;
    }

    setIsUploadingPhoto(true);
    try {
      const reader = new FileReader();
      reader.onload = (event) => {
        const rawData = event.target?.result as string;
        const img = new Image();
        img.onload = async () => {
          const canvas = document.createElement("canvas");
          const size = 320;
          canvas.width = size;
          canvas.height = size;
          const ctx = canvas.getContext("2d");
          if (ctx) {
            const minDim = Math.min(img.width, img.height);
            const sx = (img.width - minDim) / 2;
            const sy = (img.height - minDim) / 2;
            ctx.drawImage(img, sx, sy, minDim, minDim, 0, 0, size, size);
            const optimizedDataUrl = canvas.toDataURL("image/jpeg", 0.85);

            setAvatarUrl(optimizedDataUrl);
            if (user?.id) {
              await updateUserProfile(user.id, { avatar_url: optimizedDataUrl });
            }
            await recordUserActivity(user?.id, {
              type: "PROFILE_UPDATED",
              title: "Profile photo updated",
              description: "Uploaded and set a new candidate profile picture.",
            });
            loadActivities();
          }
          setIsUploadingPhoto(false);
        };
        img.src = rawData;
      };
      reader.readAsDataURL(file);
    } catch (err) {
      console.warn("Failed to process profile picture:", err);
      setIsUploadingPhoto(false);
    }
  };

  const handleRemovePhoto = async () => {
    setAvatarUrl("");
    if (user?.id) {
      await updateUserProfile(user.id, { avatar_url: "" });
    }
    await recordUserActivity(user?.id, {
      type: "PROFILE_UPDATED",
      title: "Profile photo removed",
      description: "Reverted candidate avatar to initial monogram.",
    });
    loadActivities();
  };

  // Open edit modal
  const handleOpenEditProfile = () => {
    setEditProfileForm(profile);
    setIsEditingProfile(true);
  };

  // Save full profile
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingProfile(true);
    try {
      setProfile(editProfileForm);
      if (user?.id) {
        await saveUserCareerData(user.id, editProfileForm, milestones, completed);
      }
      await recordUserActivity(user?.id, {
        type: "PROFILE_UPDATED",
        title: "Career attributes updated",
        description: `Refined education (${editProfileForm.education || "UG"}), stream (${editProfileForm.stream || "Tech"}), location (${editProfileForm.location || "India"}).`,
      });
      setIsEditingProfile(false);
      loadActivities();
    } catch (err) {
      console.warn("Failed to save profile:", err);
    } finally {
      setIsSavingProfile(false);
    }
  };

  const getRelativeTime = (isoString?: string) => {
    if (!isoString) return "Recently";
    try {
      const date = new Date(isoString);
      const diffMs = Date.now() - date.getTime();
      const diffMins = Math.floor(diffMs / 60000);
      const diffHours = Math.floor(diffMins / 60);
      const diffDays = Math.floor(diffHours / 24);

      if (diffMins < 1) return "Just now";
      if (diffMins < 60) return `${diffMins}m ago`;
      if (diffHours < 24) return `${diffHours}h ago`;
      if (diffDays === 1) return "Yesterday";
      if (diffDays < 7) return `${diffDays}d ago`;
      return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    } catch {
      return "Recently";
    }
  };

  const getActivityBadge = (type: string) => {
    switch (type) {
      case "ASSESSMENT_COMPLETED":
        return { label: "Assessment", color: "bg-blue-500/15 text-blue-300 border-blue-500/30" };
      case "ROADMAP_GENERATED":
        return { label: "Roadmap", color: "bg-purple-500/15 text-purple-300 border-purple-500/30" };
      case "MILESTONE_UPDATED":
        return { label: "Milestone", color: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30" };
      case "REPORT_DOWNLOADED":
        return { label: "Executive Report", color: "bg-amber-500/15 text-amber-300 border-amber-500/30" };
      case "PROFILE_UPDATED":
        return { label: "Profile", color: "bg-cyan-500/15 text-cyan-300 border-cyan-500/30" };
      default:
        return { label: "Activity", color: "bg-slate-500/15 text-slate-300 border-slate-500/30" };
    }
  };

  // Filtered activities
  const filteredActivities = useMemo(() => {
    if (activityFilter === "ALL") return activities;
    if (activityFilter === "ASSESSMENT") {
      return activities.filter((a) => a.activity_type.includes("ASSESSMENT") || a.activity_type.includes("ROADMAP"));
    }
    if (activityFilter === "MILESTONES") {
      return activities.filter((a) => a.activity_type.includes("MILESTONE"));
    }
    return activities.filter((a) => a.activity_type.includes("PROFILE") || a.activity_type.includes("REPORT"));
  }, [activities, activityFilter]);

  // Clean formatted education label
  const formatEducation = (edu: string) => {
    if (!edu) return "Undergraduate Degree (UG)";
    if (edu.toLowerCase() === "ug") return "Undergraduate Degree (UG)";
    if (edu.toLowerCase() === "pg") return "Postgraduate / Master's (PG)";
    if (edu.toLowerCase() === "phd") return "Doctorate / Ph.D.";
    return edu;
  };

  return (
    <main className="min-h-screen bg-[#07090e] text-[#f1f5f9] selection:bg-accent/30 selection:text-white pb-24 font-sans antialiased">
      {/* Executive Sticky Navigation */}
      <header className="sticky top-0 inset-x-0 z-50 bg-[#07090e]/85 backdrop-blur-xl border-b border-white/[0.08] py-3.5 shadow-2xl shadow-black/50">
        <div className="container-x flex items-center justify-between">
          <div className="flex items-center gap-4 md:gap-6">
            <Link to="/" className="hover:opacity-90 transition flex items-center" title="Go to FuturePath Home">
              <Logo size={28} withWordmark />
            </Link>
            <span className="hidden sm:inline text-[11px] uppercase tracking-widest text-slate-400 font-medium border-l border-white/10 pl-4">
              Executive Profile
            </span>
          </div>

          <div className="flex items-center gap-3 sm:gap-4 text-xs font-medium">
            <Link
              to="/app"
              className="text-slate-300 hover:text-white transition px-3 py-1.5 rounded-full hover:bg-white/5 border border-transparent hover:border-white/10"
            >
              Workspace
            </Link>
            <Link
              to="/"
              className="text-slate-300 hover:text-white transition px-3 py-1.5 rounded-full hover:bg-white/5 border border-transparent hover:border-white/10"
            >
              Explorer
            </Link>

            {authenticated ? (
              <Button
                variant="outline"
                onClick={async () => {
                  await signOut();
                  navigate({ to: "/" });
                }}
                className="px-3 py-1 text-xs shrink-0"
              >
                Sign out
              </Button>
            ) : (
              <Link to="/login" search={{ redirect: "/profile" }}>
                <Button className="px-3.5 py-1 text-xs shrink-0">Sign In</Button>
              </Link>
            )}
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16 space-y-8">
        {/* ========================================================================= */}
        {/* EXECUTIVE PORTFOLIO HERO BANNER                                          */}
        {/* ========================================================================= */}
        <div className="relative rounded-2xl border border-white/[0.08] bg-gradient-to-b from-[#111622]/90 to-[#0b0e17]/90 backdrop-blur-xl p-6 sm:p-8 shadow-2xl overflow-hidden">
          {/* Subtle Ambient Sheen */}
          <div className="absolute top-0 right-0 w-96 h-96 bg-accent/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />

          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            {/* Identity Info */}
            <div className="flex items-start sm:items-center gap-5">
              {/* Profile Picture / Avatar with Upload Trigger */}
              <div className="relative shrink-0 group">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoSelected}
                  className="hidden"
                />

                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-br from-slate-800 via-slate-900 to-slate-950 border border-white/20 flex items-center justify-center shadow-xl shadow-black/40 ring-1 ring-white/10 overflow-hidden cursor-pointer relative"
                  title="Click to upload profile photo"
                >
                  {avatarUrl ? (
                    <img
                      src={avatarUrl}
                      alt={userDisplayName}
                      className="w-full h-full object-cover transition duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <span className="text-2xl sm:text-3xl font-extrabold text-white">
                      {(userDisplayName[0] || "C").toUpperCase()}
                    </span>
                  )}

                  {/* Hover Camera Overlay */}
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white text-[10px] font-semibold backdrop-blur-[2px]">
                    <span className="text-base">📷</span>
                    <span>Upload</span>
                  </div>

                  {/* Loading Spinner */}
                  {isUploadingPhoto && (
                    <div className="absolute inset-0 bg-black/80 flex items-center justify-center z-20">
                      <div className="w-5 h-5 rounded-full border-2 border-primary/20 border-t-primary animate-spin" />
                    </div>
                  )}
                </div>

                {/* Camera quick-action badge button */}
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-slate-800 hover:bg-slate-700 border border-white/25 flex items-center justify-center text-[10px] text-white shadow-lg cursor-pointer transition hover:scale-110"
                  title="Change photo"
                >
                  📷
                </button>
              </div>

              <div>
                <div className="flex items-center gap-3 flex-wrap">
                  {isEditingName ? (
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={displayNameInput}
                        onChange={(e) => setDisplayNameInput(e.target.value)}
                        className="bg-white/10 border border-white/20 rounded-lg px-3 py-1 text-base font-bold text-white focus:outline-none focus:ring-1 focus:ring-accent"
                        autoFocus
                      />
                      <button
                        onClick={handleSaveDisplayName}
                        disabled={isSavingName}
                        className="text-xs bg-accent text-accent-foreground px-3 py-1.5 rounded-lg font-semibold hover:opacity-90 disabled:opacity-50 cursor-pointer"
                      >
                        {isSavingName ? "Saving..." : "Save"}
                      </button>
                      <button
                        onClick={() => setIsEditingName(false)}
                        className="text-xs text-slate-400 hover:text-white px-1.5"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                        {userDisplayName}
                      </h1>
                      <button
                        onClick={() => setIsEditingName(true)}
                        className="text-slate-400 hover:text-accent transition p-1 cursor-pointer text-sm"
                        title="Edit Full Name"
                      >
                        ✎
                      </button>
                    </div>
                  )}

                </div>

                {/* Subtitle & details */}
                <div className="mt-1 flex items-center gap-3 flex-wrap text-xs text-slate-400">
                  <span className="text-slate-200 font-medium">
                    {profile.stream || "General / Technology"} · {formatEducation(profile.education)}
                  </span>
                  <span className="text-slate-600">•</span>
                  <span>📍 {profile.location || "India"}</span>
                  <span className="text-slate-600">•</span>
                  <span className="font-mono text-slate-400">{userEmail}</span>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="flex items-center gap-2.5 shrink-0 pt-2 md:pt-0 flex-wrap sm:flex-nowrap">
              {avatarUrl && (
                <button
                  type="button"
                  onClick={handleRemovePhoto}
                  className="px-3 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-red-400 hover:bg-white/5 border border-transparent hover:border-red-500/20 transition cursor-pointer"
                  title="Remove custom photo"
                >
                  Remove Photo
                </button>
              )}

              <button
                onClick={handleOpenEditProfile}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-white/10 hover:bg-white/15 text-white border border-white/15 transition-all shadow-sm cursor-pointer flex items-center gap-1.5"
              >
                <span>Edit Profile</span>
                <span className="text-slate-400 text-[10px]">✎</span>
              </button>

              <Link to="/app">
                <Button className="px-4 py-2 text-xs font-semibold rounded-xl justify-center">
                  Open Workspace →
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* TWO-COLUMN PROFILE CONTENT: DETAILS SHEET & AUDIT HISTORY                */}
        {/* ========================================================================= */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT COLUMN (5 COLS): PROFILE DETAILS SHEET */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-2xl border border-white/[0.08] bg-[#0c101a]/90 backdrop-blur-xl p-6 shadow-xl">
              <div className="flex items-center justify-between pb-4 border-b border-white/[0.08]">
                <div>
                  <h2 className="text-base font-bold text-white tracking-tight">
                    Profile Information
                  </h2>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Personal and academic career parameters.
                  </p>
                </div>
                <button
                  onClick={handleOpenEditProfile}
                  className="text-xs text-accent hover:underline flex items-center gap-1 cursor-pointer font-medium"
                >
                  Edit ✎
                </button>
              </div>

              {/* Specification Definition Rows */}
              <div className="divide-y divide-white/[0.06] text-xs">
                <div className="py-3 flex items-center justify-between gap-4">
                  <span className="text-slate-400">Full Name</span>
                  <span className="text-white font-medium text-right truncate">{userDisplayName}</span>
                </div>
                <div className="py-3 flex items-center justify-between gap-4">
                  <span className="text-slate-400">Account Email</span>
                  <span className="text-white font-medium font-mono text-[11px] text-right truncate">{userEmail}</span>
                </div>
                <div className="py-3 flex items-center justify-between gap-4">
                  <span className="text-slate-400">Highest Education</span>
                  <span className="text-white font-medium text-right">{formatEducation(profile.education)}</span>
                </div>
                <div className="py-3 flex items-center justify-between gap-4">
                  <span className="text-slate-400">Academic Stream</span>
                  <span className="text-white font-medium text-right">{profile.stream || "General / Technology"}</span>
                </div>
                <div className="py-3 flex items-center justify-between gap-4">
                  <span className="text-slate-400">Target Country</span>
                  <span className="text-white font-medium text-right">{profile.location || "India"}</span>
                </div>
                <div className="py-3 flex items-center justify-between gap-4">
                  <span className="text-slate-400">Work Style</span>
                  <span className="text-white font-medium text-right">{profile.workPref || "Flexible / Hybrid"}</span>
                </div>
              </div>

              {/* Tags / Pills for Traits & Interests */}
              {((profile.interests && profile.interests.length > 0) || (profile.traits && profile.traits.length > 0)) && (
                <div className="pt-4 border-t border-white/[0.06] space-y-3">
                  {profile.interests && profile.interests.length > 0 && (
                    <div>
                      <span className="text-[10.5px] uppercase tracking-wider font-semibold text-slate-400 block mb-1.5">
                        Domain Interests
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {profile.interests.map((interest) => (
                          <span
                            key={interest}
                            className="px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-[11px] text-slate-300 font-medium"
                          >
                            {interest}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {profile.traits && profile.traits.length > 0 && (
                    <div>
                      <span className="text-[10.5px] uppercase tracking-wider font-semibold text-slate-400 block mb-1.5">
                        Strengths & Traits
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {profile.traits.map((trait) => (
                          <span
                            key={trait}
                            className="px-2 py-0.5 rounded-md bg-accent/10 border border-accent/20 text-[11px] text-accent font-medium"
                          >
                            {trait}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Helper tip */}
              <div className="mt-5 rounded-xl bg-white/[0.02] border border-white/[0.06] p-3 text-[11px] text-slate-400 leading-relaxed flex items-start gap-2">
                <span className="text-accent shrink-0">💡</span>
                <span>
                  Recommendations dynamically recalculate when you update these parameters in the workspace or profile settings.
                </span>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN (7 COLS): ACTIVITY AUDIT TIMELINE */}
          <div className="lg:col-span-7 space-y-6">
            <div className="rounded-2xl border border-white/[0.08] bg-[#0c101a]/90 backdrop-blur-xl p-6 shadow-xl">
              <div className="flex items-center justify-between pb-4 border-b border-white/[0.08]">
                <div>
                  <h2 className="text-base font-bold text-white tracking-tight">
                    Activity & Audit History
                  </h2>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Chronological audit log persisted to Supabase database.
                  </p>
                </div>
                <button
                  onClick={loadActivities}
                  className="text-xs text-slate-400 hover:text-white transition flex items-center gap-1 cursor-pointer font-medium"
                  title="Refresh activity logs"
                >
                  <span>↻</span> Refresh
                </button>
              </div>

              {/* Filter Tabs */}
              <div className="mt-4 flex items-center gap-1.5 border-b border-white/[0.06] pb-3 text-[11px] font-medium text-slate-400 overflow-x-auto">
                {(["ALL", "ASSESSMENT", "MILESTONES", "SYSTEM"] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActivityFilter(tab)}
                    className={`px-2.5 py-1 rounded-md transition cursor-pointer whitespace-nowrap ${
                      activityFilter === tab
                        ? "bg-white/10 text-white font-semibold"
                        : "hover:text-slate-200 hover:bg-white/5"
                    }`}
                  >
                    {tab === "ALL" ? "All Events" : tab === "ASSESSMENT" ? "Assessments" : tab === "MILESTONES" ? "Milestones" : "System"}
                  </button>
                ))}
              </div>

              {/* Timeline Container */}
              <div className="mt-5">
                {loadingActivities ? (
                  <div className="py-12 flex flex-col items-center justify-center space-y-2">
                    <div className="w-5 h-5 rounded-full border-2 border-primary/20 border-t-primary animate-spin" />
                    <span className="text-xs text-slate-400">Synchronizing activity logs...</span>
                  </div>
                ) : filteredActivities.length === 0 ? (
                  <div className="py-10 text-center border border-dashed border-white/10 rounded-xl p-4">
                    <span className="text-xl block mb-1.5 opacity-60">📋</span>
                    <div className="text-xs font-semibold text-slate-300">No matching activity records</div>
                    <p className="text-[11px] text-slate-500 mt-1 max-w-xs mx-auto">
                      Events will appear automatically as you interact with assessments, roadmaps, and reports.
                    </p>
                  </div>
                ) : (
                  <div className="relative pl-5 before:absolute before:top-2 before:bottom-2 before:left-[7px] before:w-[1.5px] before:bg-white/10 space-y-4">
                    {filteredActivities.map((act) => {
                      const badge = getActivityBadge(act.activity_type);
                      return (
                        <div key={act.id} className="relative group">
                          {/* Timeline Node Bullet */}
                          <div className="absolute -left-5 top-1.5 w-3.5 h-3.5 rounded-full bg-[#0c101a] border-2 border-slate-400 group-hover:border-accent transition-colors" />

                          <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3.5 hover:border-white/15 transition-all">
                            <div className="flex items-center justify-between gap-2 mb-1">
                              <span className={`text-[9.5px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${badge.color}`}>
                                {badge.label}
                              </span>
                              <span className="text-[10px] font-mono text-slate-500">
                                {getRelativeTime(act.created_at)}
                              </span>
                            </div>

                            <h4 className="text-xs font-bold text-white mt-1">
                              {act.title}
                            </h4>

                            {act.description && (
                              <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                                {act.description}
                              </p>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* PROFESSIONAL EDIT PROFILE MODAL DIALOG                                   */}
      {/* ========================================================================= */}
      <AnimatePresence>
        {isEditingProfile && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="rounded-2xl border border-white/20 bg-[#0d111a] max-w-xl w-full p-6 sm:p-8 max-h-[92vh] overflow-y-auto shadow-2xl"
            >
              <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-5">
                <div>
                  <h3 className="text-lg font-extrabold text-white">
                    Edit Candidate Profile
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Updates will sync to Supabase and recalibrate your recommendations.
                  </p>
                </div>
                <button
                  onClick={() => setIsEditingProfile(false)}
                  className="text-slate-400 hover:text-white p-1 text-base cursor-pointer"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleSaveProfile} className="space-y-4 text-xs">
                {/* Full Name */}
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Full Name</label>
                  <input
                    type="text"
                    value={editProfileForm.name}
                    onChange={(e) =>
                      setEditProfileForm({ ...editProfileForm, name: e.target.value })
                    }
                    className="w-full bg-white/5 border border-white/15 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-1 focus:ring-accent"
                    placeholder="Enter candidate full name"
                  />
                </div>

                {/* Education Level */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Education Level</label>
                    <select
                      value={editProfileForm.education}
                      onChange={(e) =>
                        setEditProfileForm({ ...editProfileForm, education: e.target.value })
                      }
                      className="w-full bg-[#141925] border border-white/15 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-1 focus:ring-accent"
                    >
                      <option value="">Select Level</option>
                      {EDU_LEVELS.map((edu) => (
                        <option key={edu} value={edu}>
                          {edu}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Academic Stream */}
                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Academic Stream</label>
                    <select
                      value={editProfileForm.stream}
                      onChange={(e) =>
                        setEditProfileForm({ ...editProfileForm, stream: e.target.value })
                      }
                      className="w-full bg-[#141925] border border-white/15 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-1 focus:ring-accent"
                    >
                      <option value="">Select Stream</option>
                      {STREAMS.map((str) => (
                        <option key={str} value={str}>
                          {str}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Target Geography & Work Preference */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Target Country</label>
                    <select
                      value={editProfileForm.location || "India"}
                      onChange={(e) =>
                        setEditProfileForm({ ...editProfileForm, location: e.target.value })
                      }
                      className="w-full bg-[#141925] border border-white/15 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-1 focus:ring-accent"
                    >
                      {POPULAR_COUNTRIES.map((country) => (
                        <option key={country} value={country}>
                          {country}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Work Preference</label>
                    <select
                      value={editProfileForm.workPref}
                      onChange={(e) =>
                        setEditProfileForm({ ...editProfileForm, workPref: e.target.value })
                      }
                      className="w-full bg-[#141925] border border-white/15 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-1 focus:ring-accent"
                    >
                      <option value="">Select Work Style</option>
                      {WORK_PREFS.map((pref) => (
                        <option key={pref} value={pref}>
                          {pref}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="pt-4 flex items-center justify-end gap-3 border-t border-white/10 mt-6">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsEditingProfile(false)}
                    className="text-xs"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={isSavingProfile}
                    className="text-xs"
                  >
                    {isSavingProfile ? "Saving to Cloud..." : "Save & Recalibrate"}
                  </Button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </main>
  );
}
