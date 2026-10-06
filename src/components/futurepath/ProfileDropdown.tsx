import { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import { UserRound, BriefcaseBusiness, LogOut, ChevronDown } from "lucide-react";
import { useAuth } from "@/lib/supabase/AuthContext";
import { useLocalStorage } from "@/lib/futurepath/storage";
import { EMPTY_PROFILE, type Profile } from "@/lib/futurepath/data";

interface ProfileDropdownProps {
  onSignOut?: () => Promise<void> | void;
  className?: string;
}

export function ProfileDropdown({ onSignOut, className = "" }: ProfileDropdownProps) {
  const { user, authenticated, signOut } = useAuth();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const [avatarUrl] = useLocalStorage<string>("fp:avatar", "");
  const [profile] = useLocalStorage<Profile>("fp:profile", EMPTY_PROFILE);

  const displayName =
    profile.name?.trim() ||
    (user?.user_metadata?.display_name as string) ||
    (user?.email ? user.email.split("@")[0] : "Guest Explorer");

  const userEmail = user?.email || "Guest Session";

  // Handle outside clicks and escape key
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent | TouchEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("touchstart", handleClickOutside);
      document.addEventListener("keydown", handleKeyDown);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const handleSignOut = async () => {
    setIsOpen(false);
    if (onSignOut) {
      await onSignOut();
    } else {
      await signOut();
      navigate({ to: "/" });
    }
  };

  return (
    <div ref={dropdownRef} className={`relative inline-block text-left select-none ${className}`}>
      {/* Profile Section Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex items-center gap-2 px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-full bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 hover:border-white/20 transition-all duration-200 cursor-pointer shadow-sm group focus:outline-none focus:ring-1 focus:ring-accent/50"
        aria-expanded={isOpen}
        aria-haspopup="true"
        title="Account & Profile options"
      >
        {/* Avatar Circle */}
        <div className="w-7 h-7 rounded-full bg-gradient-to-br from-slate-800 to-slate-900 border border-white/20 flex items-center justify-center text-xs font-bold text-white uppercase shrink-0 overflow-hidden shadow-inner">
          {avatarUrl ? (
            <img src={avatarUrl} alt={displayName} className="w-full h-full object-cover" />
          ) : authenticated ? (
            <span>{displayName[0]?.toUpperCase() || "U"}</span>
          ) : (
            <UserRound size={13} strokeWidth={1.8} aria-hidden="true" className="text-muted-foreground" />
          )}
        </div>

        {/* User name display (hidden on small screens) */}
        <span className="hidden md:inline text-xs font-semibold text-foreground group-hover:text-white transition-colors max-w-[120px] truncate">
          {displayName}
        </span>

        {/* Chevron Icon */}
        <ChevronDown
          size={13}
          strokeWidth={2}
          aria-hidden="true"
          className={`text-muted-foreground group-hover:text-foreground transition-transform duration-200 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {/* Dropdown Menu Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 6 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            className="absolute right-0 top-full mt-2 w-64 rounded-2xl bg-[#0c101a]/95 backdrop-blur-2xl border border-white/[0.08] p-1.5 shadow-2xl shadow-black/80 z-50 overflow-hidden ring-1 ring-white/[0.05]"
          >
            {/* Header / Identity Pill */}
            <div className="p-2.5 bg-white/[0.03] rounded-xl border border-white/[0.06] mb-1.5 flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-slate-800 to-slate-950 border border-white/20 flex items-center justify-center text-sm font-extrabold text-white shrink-0 overflow-hidden shadow-md">
                {avatarUrl ? (
                  <img src={avatarUrl} alt={displayName} className="w-full h-full object-cover" />
                ) : (
                  <span>{displayName[0]?.toUpperCase() || "G"}</span>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-bold text-foreground truncate">{displayName}</div>
                <div className="text-[11px] font-mono text-muted-foreground truncate mt-0.5">{userEmail}</div>
              </div>
            </div>

            {/* Navigation Links */}
            <div className="space-y-0.5">
              <Link
                to="/profile"
                onClick={() => setIsOpen(false)}
                className="group flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-white/[0.08] transition-colors duration-150 focus:outline-none focus:bg-white/[0.08]"
              >
                <UserRound
                  size={18}
                  strokeWidth={1.8}
                  aria-hidden="true"
                  className="shrink-0 text-muted-foreground group-hover:text-foreground transition-colors duration-150"
                />
                <div className="min-w-0 flex-1">
                  <span className="font-semibold block text-foreground group-hover:text-white transition-colors duration-150 leading-tight">
                    Candidate Profile
                  </span>
                  <span className="text-[10px] text-muted-foreground group-hover:text-foreground transition-colors duration-150 block mt-0.5 truncate leading-tight">
                    Credentials & activity history
                  </span>
                </div>
              </Link>

              <Link
                to="/app"
                onClick={() => setIsOpen(false)}
                className="group flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-white/[0.08] transition-colors duration-150 focus:outline-none focus:bg-white/[0.08]"
              >
                <BriefcaseBusiness
                  size={18}
                  strokeWidth={1.8}
                  aria-hidden="true"
                  className="shrink-0 text-muted-foreground group-hover:text-foreground transition-colors duration-150"
                />
                <div className="min-w-0 flex-1">
                  <span className="font-semibold block text-foreground group-hover:text-white transition-colors duration-150 leading-tight">
                    Workspace
                  </span>
                  <span className="text-[10px] text-muted-foreground group-hover:text-foreground transition-colors duration-150 block mt-0.5 truncate leading-tight">
                    Assessment & career roadmap
                  </span>
                </div>
              </Link>
            </div>

            <div className="my-1.5 h-px bg-white/[0.08]" />

            {/* Auth Action Section */}
            {authenticated ? (
              <button
                type="button"
                onClick={handleSignOut}
                className="group w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 transition-colors duration-150 cursor-pointer text-left focus:outline-none focus:bg-rose-500/10"
              >
                <LogOut
                  size={18}
                  strokeWidth={1.8}
                  aria-hidden="true"
                  className="shrink-0 text-rose-400 group-hover:text-rose-300 transition-colors duration-150"
                />
                <span>Sign out</span>
              </button>
            ) : (
              <div className="p-1 space-y-1.5">
                <Link
                  to="/signup"
                  onClick={() => setIsOpen(false)}
                  className="block w-full py-2 px-3 rounded-xl bg-accent hover:bg-accent/90 text-accent-foreground text-xs font-bold text-center transition shadow-md"
                >
                  Create Account / Sign Up
                </Link>
                <Link
                  to="/login"
                  onClick={() => setIsOpen(false)}
                  className="block w-full py-1.5 text-center text-xs text-muted-foreground hover:text-foreground transition font-medium"
                >
                  Already have an account? <span className="underline font-semibold">Sign In</span>
                </Link>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
