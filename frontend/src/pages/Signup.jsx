import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import API_URL from "../services/api";
import { storeSession } from "../utils/auth";

function Signup() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [role, setRole] = useState("student");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();

    const trimmedEmail = email.trim();

    if (!trimmedEmail || !password || !confirmPassword) {
      setError("Please complete all fields.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/signup`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: trimmedEmail,
          password,
          role,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Signup failed.");
      }

      storeSession(data);

      if (role === "business") {
        navigate("/submit-offer");
      } else {
        navigate("/");
      }
    } catch (error) {
      console.error("Signup error:", error);
      setError(
        error.message ||
          "We couldn't create your account right now. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-paper text-ink">
      <Navbar />

      <main className="mx-auto flex min-h-[75vh] max-w-6xl items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
        <div className="w-full max-w-lg border border-rule bg-surface p-6 sm:p-10">
          <div className="border-b border-rule pb-6">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">
              Registration
            </p>
            <h1 className="mt-2 font-serif text-4xl text-ink">
              Create your account
            </h1>
            <p className="mt-2 text-sm leading-6 text-ink-muted">
              Register as a student contributor to report events or as a
              business to submit sponsorship offers.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-7 space-y-5">
            {/* Role Selection */}
            <div>
              <p className="font-mono text-xs uppercase tracking-wider text-ink-muted">
                Create account as
              </p>

              <div className="mt-2 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setRole("student");
                    setError("");
                  }}
                  className={`rounded-[2px] border px-4 py-3 text-left transition-colors ${
                    role === "student"
                      ? "border-ink bg-surface-muted"
                      : "border-rule bg-paper hover:border-rule-hover"
                  }`}
                >
                  <p className="font-mono text-xs font-semibold uppercase tracking-wider text-ink">
                    Student
                  </p>
                  <p className="mt-1 text-xs text-ink-muted">Report events</p>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setRole("business");
                    setError("");
                  }}
                  className={`rounded-[2px] border px-4 py-3 text-left transition-colors ${
                    role === "business"
                      ? "border-ink bg-surface-muted"
                      : "border-rule bg-paper hover:border-rule-hover"
                  }`}
                >
                  <p className="font-mono text-xs font-semibold uppercase tracking-wider text-ink">
                    Business
                  </p>
                  <p className="mt-1 text-xs text-ink-muted">Reach students</p>
                </button>
              </div>
            </div>

            {/* Email */}
            <div>
              <label
                htmlFor="signupEmail"
                className="block font-mono text-xs uppercase tracking-wider text-ink-muted"
              >
                Email address
              </label>

              <input
                id="signupEmail"
                type="email"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  setError("");
                }}
                placeholder="you@example.com"
                autoComplete="email"
                required
                className="mt-2 w-full rounded-[2px] border border-rule bg-paper px-3.5 py-2.5 text-sm text-ink outline-none transition-colors placeholder:text-ink-muted/60 focus:border-ink"
              />
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="signupPassword"
                className="block font-mono text-xs uppercase tracking-wider text-ink-muted"
              >
                Password
              </label>

              <div className="relative mt-2">
                <input
                  id="signupPassword"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    setError("");
                  }}
                  placeholder="Create a password"
                  autoComplete="new-password"
                  required
                  className="w-full rounded-[2px] border border-rule bg-paper px-3.5 py-2.5 pr-16 text-sm text-ink outline-none transition-colors placeholder:text-ink-muted/60 focus:border-ink"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((current) => !current)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 px-2 py-1 font-mono text-[11px] uppercase tracking-wider text-ink-muted hover:text-ink"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            {/* Confirm Password */}
            <div>
              <label
                htmlFor="confirmPassword"
                className="block font-mono text-xs uppercase tracking-wider text-ink-muted"
              >
                Confirm password
              </label>

              <div className="relative mt-2">
                <input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(event) => {
                    setConfirmPassword(event.target.value);
                    setError("");
                  }}
                  placeholder="Enter your password again"
                  autoComplete="new-password"
                  required
                  className="w-full rounded-[2px] border border-rule bg-paper px-3.5 py-2.5 pr-16 text-sm text-ink outline-none transition-colors placeholder:text-ink-muted/60 focus:border-ink"
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowConfirmPassword((current) => !current)
                  }
                  className="absolute right-2 top-1/2 -translate-y-1/2 px-2 py-1 font-mono text-[11px] uppercase tracking-wider text-ink-muted hover:text-ink"
                >
                  {showConfirmPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            {error && (
              <div className="rounded-[2px] border border-error/40 bg-error-bg px-4 py-3">
                <p className="text-sm text-error">{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-[2px] border border-accent bg-accent px-4 py-3 font-mono text-xs font-semibold uppercase tracking-wider text-paper transition-colors hover:border-accent-hover hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading
                ? "Creating account..."
                : `Create ${
                    role === "student" ? "Student" : "Business"
                  } Account`}
            </button>
          </form>

          <div className="mt-8 border-t border-rule pt-6 text-center">
            <p className="text-sm text-ink-muted">
              Already have an account?{" "}
              <Link
                to="/login"
                className="font-medium text-accent underline underline-offset-4 hover:text-accent-hover"
              >
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default Signup;
