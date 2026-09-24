import { createFileRoute, Link, useNavigate, useRouter } from "@tanstack/react-router";
import { useState, useEffect, type FormEvent } from "react";
import { motion } from "framer-motion";
import { useAuth } from "@/lib/supabase/AuthContext";
import { Logo } from "@/components/futurepath/Logo";
import { Button, Eyebrow } from "@/components/futurepath/primitives";

export const Route = createFileRoute("/signup")({
  head: () => ({
    meta: [
      { title: "Sign Up — FuturePath AI" },
      {
        name: "description",
        content:
          "Create your FuturePath AI account to save your career assessment and personalized recommendations.",
      },
    ],
  }),
  component: SignupPage,
});

function SignupPage() {
  const { signUp, authenticated } = useAuth();
  const navigate = useNavigate();
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [verificationPending, setVerificationPending] = useState(false);

  // Parse redirect destination
  const searchParams =
    typeof window !== "undefined" ? new URLSearchParams(window.location.search) : null;
  const redirectPath = searchParams?.get("redirect") || "/";

  // Redirect if already authenticated
  useEffect(() => {
    if (authenticated && !verificationPending && typeof window !== "undefined") {
      navigate({ href: redirectPath });
    }
  }, [authenticated, verificationPending, navigate, redirectPath]);

  const validate = (): string | null => {
    if (!email.trim()) return "Please enter your email address.";
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) return "Please enter a valid email address.";
    if (!password) return "Please enter a password.";
    if (password.length < 6) return "Password must be at least 6 characters long.";
    if (password !== confirmPassword) return "Passwords do not match.";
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
    const { error: authError, needsEmailVerification } = await signUp(email, password);
    setLoading(false);

    if (authError) {
      setError(authError);
    } else if (needsEmailVerification) {
      setVerificationPending(true);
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
            <Eyebrow>Account Creation</Eyebrow>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-foreground">
              Begin your journey
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Create an account to save your career assessment and access AI guidance.
            </p>
          </div>
        </div>

        <div className="surface hairline border rounded-2xl p-8 backdrop-blur-2xl shadow-2xl shadow-black/50">
          {verificationPending ? (
            <div className="text-center py-4 space-y-4">
              <div className="w-12 h-12 mx-auto rounded-full bg-primary/15 border border-primary/30 flex items-center justify-center text-xl">
                ✉️
              </div>
              <h2 className="text-xl font-semibold tracking-tight text-foreground">
                Check your email to verify your account
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                We sent a confirmation link to{" "}
                <span className="font-semibold text-foreground">{email}</span>. Please click the
                link in the email to verify your account and complete sign-in.
              </p>
              <div className="pt-4">
                <Link to="/login">
                  <Button variant="outline" className="w-full justify-center">
                    Proceed to Sign in →
                  </Button>
                </Link>
              </div>
            </div>
          ) : (
            <>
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
                  <label
                    htmlFor="pass"
                    className="block text-xs font-medium uppercase tracking-wider text-muted-foreground mb-1.5"
                  >
                    Password
                  </label>
                  <input
                    id="pass"
                    type="password"
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    className="w-full bg-white/[0.04] border border-white/15 rounded-xl px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:border-white/40 focus:ring-1 focus:ring-white/30 transition"
                  />
                </div>

                <div>
                  <label
                    htmlFor="confirmPass"
                    className="block text-xs font-medium uppercase tracking-wider text-muted-foreground mb-1.5"
                  >
                    Confirm Password
                  </label>
                  <input
                    id="confirmPass"
                    type="password"
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="w-full bg-white/[0.04] border border-white/15 rounded-xl px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:border-white/40 focus:ring-1 focus:ring-white/30 transition"
                  />
                </div>

                <div className="pt-2">
                  <Button type="submit" disabled={loading} className="w-full justify-center">
                    {loading ? "Creating account..." : "Create account →"}
                  </Button>
                </div>
              </form>

              <div className="mt-6 pt-6 border-t border-white/10 text-center text-xs text-muted-foreground">
                Already have an account?{" "}
                <Link
                  to="/login"
                  search={{ redirect: redirectPath }}
                  className="text-foreground font-medium hover:underline underline-offset-4 ml-1"
                >
                  Sign in
                </Link>
              </div>
            </>
          )}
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
