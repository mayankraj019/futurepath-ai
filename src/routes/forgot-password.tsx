import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import { useAuth } from "@/lib/supabase/AuthContext";
import { Logo } from "@/components/futurepath/Logo";
import { Button, Eyebrow } from "@/components/futurepath/primitives";

export const Route = createFileRoute("/forgot-password")({
  head: () => ({
    meta: [
      { title: "Forgot Password — FuturePath AI" },
      { name: "description", content: "Reset your FuturePath AI account password." },
    ],
  }),
  component: ForgotPasswordPage,
});

function ForgotPasswordPage() {
  const { resetPassword } = useAuth();
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    setLoading(true);
    const { error: resetError } = await resetPassword(email);
    setLoading(false);

    if (resetError) {
      setError(resetError);
    } else {
      setSubmitted(true);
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
            <Eyebrow>Recovery</Eyebrow>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-foreground">
              Reset your password
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Enter the email address associated with your account.
            </p>
          </div>
        </div>

        <div className="surface hairline border rounded-2xl p-8 backdrop-blur-2xl shadow-2xl shadow-black/50">
          {submitted ? (
            <div className="text-center py-4 space-y-4">
              <div className="w-12 h-12 mx-auto rounded-full bg-primary/15 border border-primary/30 flex items-center justify-center text-xl">
                📬
              </div>
              <h2 className="text-xl font-semibold tracking-tight text-foreground">
                Password reset link sent
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                If an account exists for{" "}
                <span className="font-semibold text-foreground">{email}</span>, you will receive an
                email with instructions to reset your password shortly.
              </p>
              <div className="pt-4">
                <Link to="/login">
                  <Button variant="outline" className="w-full justify-center">
                    Return to Sign in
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
                    Account Email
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

                <div className="pt-2">
                  <Button type="submit" disabled={loading} className="w-full justify-center">
                    {loading ? "Sending reset link..." : "Send reset link →"}
                  </Button>
                </div>
              </form>

              <div className="mt-6 pt-6 border-t border-white/10 text-center text-xs text-muted-foreground">
                Remember your password?{" "}
                <Link
                  to="/login"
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
