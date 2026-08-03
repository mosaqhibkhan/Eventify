import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import API_URL from "../services/api";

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

      // Automatically consider the newly created user logged in
      // using Eventify's current localStorage-based auth system.
      localStorage.setItem("email", trimmedEmail);
      localStorage.setItem("role", role);

      // Notify Navbar that authentication has changed.
      window.dispatchEvent(
        new Event("eventify-auth-change")
      );

      // Redirect based on account type.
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
    <div className="min-h-screen text-white">
      <Navbar />

      <main className="relative overflow-hidden">
        {/* Background glow */}
        <div className="pointer-events-none absolute left-1/2 top-20 -z-10 h-[550px] w-[750px] -translate-x-1/2 rounded-full bg-purple-700/10 blur-[130px]" />

        <section className="mx-auto max-w-7xl px-5 py-16 sm:px-6 sm:py-20 lg:px-8">
          <div className="mx-auto max-w-md">
            {/* Heading */}
            <div className="text-center">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-purple-400">
                Join Eventify
              </p>

              <h1 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Create your account
              </h1>

              <p className="mt-4 text-sm leading-7 text-zinc-400">
                Join the campus event network as a student contributor or a
                business looking to connect with college communities.
              </p>
            </div>

            {/* Signup Card */}
            <div className="mt-10 rounded-3xl border border-white/10 bg-white/[0.035] p-6 shadow-2xl shadow-black/20 sm:p-8">
              <form onSubmit={handleSubmit}>
                {/* Role Selection */}
                <div>
                  <label className="text-sm font-medium text-zinc-300">
                    Create account as
                  </label>

                  <div className="mt-3 grid grid-cols-2 gap-3">
                    {/* Student */}
                    <button
                      type="button"
                      onClick={() => {
                        setRole("student");
                        setError("");
                      }}
                      className={`rounded-xl border px-4 py-4 text-left transition ${
                        role === "student"
                          ? "border-purple-500/50 bg-purple-500/10"
                          : "border-white/10 bg-white/[0.025] hover:border-white/20 hover:bg-white/[0.05]"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`flex h-9 w-9 items-center justify-center rounded-lg text-sm font-bold ${
                            role === "student"
                              ? "bg-purple-500/20 text-purple-300"
                              : "bg-white/5 text-zinc-400"
                          }`}
                        >
                          S
                        </div>

                        <div>
                          <p
                            className={`text-sm font-semibold ${
                              role === "student"
                                ? "text-white"
                                : "text-zinc-300"
                            }`}
                          >
                            Student
                          </p>

                          <p className="mt-0.5 text-xs text-zinc-500">
                            Report events
                          </p>
                        </div>
                      </div>
                    </button>

                    {/* Business */}
                    <button
                      type="button"
                      onClick={() => {
                        setRole("business");
                        setError("");
                      }}
                      className={`rounded-xl border px-4 py-4 text-left transition ${
                        role === "business"
                          ? "border-purple-500/50 bg-purple-500/10"
                          : "border-white/10 bg-white/[0.025] hover:border-white/20 hover:bg-white/[0.05]"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`flex h-9 w-9 items-center justify-center rounded-lg text-sm font-bold ${
                            role === "business"
                              ? "bg-purple-500/20 text-purple-300"
                              : "bg-white/5 text-zinc-400"
                          }`}
                        >
                          B
                        </div>

                        <div>
                          <p
                            className={`text-sm font-semibold ${
                              role === "business"
                                ? "text-white"
                                : "text-zinc-300"
                            }`}
                          >
                            Business
                          </p>

                          <p className="mt-0.5 text-xs text-zinc-500">
                            Reach students
                          </p>
                        </div>
                      </div>
                    </button>
                  </div>
                </div>

                {/* Email */}
                <div className="mt-6">
                  <label
                    htmlFor="signupEmail"
                    className="text-sm font-medium text-zinc-300"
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
                    className="mt-2 w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-purple-500/60 focus:bg-black/30"
                  />
                </div>

                {/* Password */}
                <div className="mt-5">
                  <label
                    htmlFor="signupPassword"
                    className="text-sm font-medium text-zinc-300"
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
                      className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3.5 pr-20 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-purple-500/60 focus:bg-black/30"
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setShowPassword((current) => !current)
                      }
                      className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-zinc-400 transition hover:bg-white/5 hover:text-white"
                    >
                      {showPassword ? "Hide" : "Show"}
                    </button>
                  </div>
                </div>

                {/* Confirm Password */}
                <div className="mt-5">
                  <label
                    htmlFor="confirmPassword"
                    className="text-sm font-medium text-zinc-300"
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
                      className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3.5 pr-20 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-purple-500/60 focus:bg-black/30"
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setShowConfirmPassword((current) => !current)
                      }
                      className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-zinc-400 transition hover:bg-white/5 hover:text-white"
                    >
                      {showConfirmPassword ? "Hide" : "Show"}
                    </button>
                  </div>
                </div>

                {/* Error */}
                {error && (
                  <div className="mt-5 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3">
                    <p className="text-sm leading-6 text-red-300">
                      {error}
                    </p>
                  </div>
                )}

                {/* Submit */}
                <button
                  type="submit"
                  disabled={loading}
                  className="mt-6 flex w-full items-center justify-center rounded-xl bg-purple-600 px-4 py-3.5 text-sm font-semibold text-white transition hover:bg-purple-500 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading
                    ? "Creating account..."
                    : `Create ${
                        role === "student" ? "Student" : "Business"
                      } Account`}
                </button>
              </form>

              {/* Login Link */}
              <div className="mt-7 border-t border-white/10 pt-6 text-center">
                <p className="text-sm text-zinc-400">
                  Already have an account?{" "}
                  <Link
                    to="/login"
                    className="font-semibold text-purple-400 transition hover:text-purple-300"
                  >
                    Sign in
                  </Link>
                </p>
              </div>
            </div>

            {/* Home */}
            <div className="mt-6 text-center">
              <Link
                to="/"
                className="text-sm text-zinc-500 transition hover:text-zinc-300"
              >
                Back to Eventify
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default Signup;