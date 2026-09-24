import { createFileRoute, Link, useNavigate, useRouter } from "@tanstack/react-router";
import { useState, useEffect, type FormEvent } from "react";
import { motion } from "framer-motion";
import { useAuth } from "@/lib/supabase/AuthContext";
import { Logo } from "@/components/futurepath/Logo";
import { Button, Eyebrow } from "@/components/futurepath/primitives";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Sign In — FuturePath AI" },
      {
        name: "description",
        content:
          "Sign in to access your personalized career roadmap, readiness scores, and AI guidance.",
      },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const { signIn, authenticated } = useAuth();
  const navigate = useNavigate();
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Parse redirect destination safely
  const searchParams =
    typeof window !== "undefined" ? new URLSearchParams(window.location.search) : null;
  const redirectPath = searchParams?.get("redirect") || "/";

  // Redirect if already authenticated
  useEffect(() => {
    if (authenticated && typeof window !== "undefined") {
      navigate({ href: redirectPath });
    }
  }, [authenticated, navigate, redirectPath]);

  const validate = (): string | null => {
    if (!email.trim()) return "Please enter your email address.";
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) return "Please enter a valid email address.";
    if (!password) return "Please enter your password.";
    return null;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);
    const { error: authError } = await signIn(email, password);
    setLoading(false);

    if (authError) {
      setError(authError);
    } else {
      router.invalidate();
      navigate({ href: redirectPath });
    }
  };

  return (
    <div className="relative min-h-[100svh] flex flex-col justify-center items-center px-4 py-16">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 hover:opacity-85 transition">
            <Logo size={36} withWordmark />
          </Link>
          <div className="mt-6">
            <Eyebrow>Account Access</Eyebrow>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-foreground">
              Welcome back
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Sign in to sync your assessment profile and career roadmap.
            </p>
          </div>
        </div>

        <div className="surface hairline border rounded-2xl p-8 backdrop-blur-2xl shadow-2xl shadow-black/50">
          {error && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              className="mb-6 p-3.5 rounded-xl bg-destructive/15 border border-destructive/30 text-destructive text-sm leading-relaxed"
            >
              {error}
            </motion.div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="email"
                className="block text-xs font-medium uppercase tracking-wider text-muted-foreground mb-1.5"
              >
                Email
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full bg-white/[0.04] border border-white/15 rounded-xl px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:border-white/40 focus:ring-1 focus:ring-white/30 transition"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="pass"
                  className="block text-xs font-medium uppercase tracking-wider text-muted-foreground"
                >
                  Password
                </label>
                <Link
                  to="/forgot-password"
                  className="text-xs text-muted-foreground hover:text-foreground transition underline underline-offset-4"
                >
                  Forgot password?
                </Link>
              </div>
              <input
                id="pass"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-white/[0.04] border border-white/15 rounded-xl px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:border-white/40 focus:ring-1 focus:ring-white/30 transition"
              />
            </div>

            <div className="pt-2">
              <Button type="submit" disabled={loading} className="w-full justify-center">
                {loading ? "Signing in..." : "Sign in →"}
              </Button>
            </div>
          </form>

          <div className="mt-6 pt-6 border-t border-white/10 text-center text-xs text-muted-foreground">
            Don't have an account?{" "}
            <Link
              to="/signup"
              search={{ redirect: redirectPath }}
              className="text-foreground font-medium hover:underline underline-offset-4 ml-1"
            >
              Sign up
            </Link>
          </div>
        </div>

        <div className="mt-8 text-center text-xs text-muted-foreground">
          <Link to="/" className="hover:text-foreground transition">
            ← Back to FuturePath AI
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
