import { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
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
            <span className="text-[11px] opacity-75">👤</span>
          )}
        </div>

        {/* User name display (hidden on small screens) */}
        <span className="hidden md:inline text-xs font-semibold text-slate-200 group-hover:text-white transition-colors max-w-[120px] truncate">
          {displayName}
        </span>

        {/* Chevron Icon */}
        <motion.span
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.2 }}
          className="text-[10px] text-slate-400 group-hover:text-slate-200 pl-0.5"
        >
          ▼
        </motion.span>
      </button>

      {/* Dropdown Menu Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 6 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            className="absolute right-0 top-full mt-2 w-64 rounded-2xl bg-[#0d111a]/95 backdrop-blur-2xl border border-white/15 p-2 shadow-2xl shadow-black/80 z-50 overflow-hidden ring-1 ring-white/10"
          >
            {/* Header / Identity Pill */}
            <div className="p-3 bg-white/[0.03] rounded-xl border border-white/[0.05] mb-1.5 flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-slate-800 to-slate-950 border border-white/20 flex items-center justify-center text-sm font-extrabold text-white shrink-0 overflow-hidden shadow-md">
                {avatarUrl ? (
                  <img src={avatarUrl} alt={displayName} className="w-full h-full object-cover" />
                ) : (
                  <span>{displayName[0]?.toUpperCase() || "G"}</span>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-bold text-white truncate">{displayName}</div>
                <div className="text-[11px] font-mono text-slate-400 truncate mt-0.5">{userEmail}</div>
              </div>
            </div>

            {/* Navigation Links */}
            <div className="space-y-0.5">
              <Link
                to="/profile"
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-300 hover:text-white hover:bg-white/[0.08] transition-colors"
              >
                <span className="text-sm">👤</span>
                <div>
                  <span className="font-semibold block">Candidate Profile</span>
                  <span className="text-[10px] text-slate-400 block -mt-0.5">Credentials & activity history</span>
                </div>
              </Link>

              <Link
                to="/app"
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-300 hover:text-white hover:bg-white/[0.08] transition-colors"
              >
                <span className="text-sm">💼</span>
                <div>
                  <span className="font-semibold block">Workspace</span>
                  <span className="text-[10px] text-slate-400 block -mt-0.5">Assessment & career roadmap</span>
                </div>
              </Link>
            </div>

            <div className="my-1.5 h-px bg-white/10" />

            {/* Auth Action Section */}
            {authenticated ? (
              <button
                type="button"
                onClick={handleSignOut}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 transition-colors cursor-pointer text-left"
              >
                <span className="text-sm">🚪</span>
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
                  className="block w-full py-1.5 text-center text-xs text-slate-300 hover:text-white transition font-medium"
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
