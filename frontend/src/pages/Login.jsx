import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import API_URL from "../services/api";

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loadingRole, setLoadingRole] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const handleLogin = async (role) => {
    if (!email.trim() || !password) {
      setMessage("Please enter your email and password.");
      setMessageType("error");
      return;
    }

    try {
      setLoadingRole(role);
      setMessage("");
      setMessageType("");

      const response = await fetch(`${API_URL}/login`, {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          email: email.trim(),
          password,
          role,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Login failed."
        );
      }

      localStorage.setItem("email", data.email);
      localStorage.setItem("role", data.role);

      window.dispatchEvent(
        new Event("eventify-auth-change")
      );

      setMessage("Login successful.");
      setMessageType("success");

      if (data.role === "business") {
        navigate("/submit-offer");
      } else {
        navigate("/");
      }
    } catch (error) {
      console.error("Login error:", error);

      setMessage(
        error.message ||
          "Unable to login. Please try again."
      );

      setMessageType("error");
    } finally {
      setLoadingRole("");
    }
  };

  return (
    <div className="min-h-screen text-white">
      <Navbar />

      <main className="relative overflow-hidden">
        {/* Background glow */}
        <div className="pointer-events-none absolute left-1/2 top-16 -z-10 h-[550px] w-[750px] -translate-x-1/2 rounded-full bg-purple-700/10 blur-[150px]" />

        <section className="mx-auto flex min-h-[72vh] max-w-7xl items-center justify-center px-5 py-16 sm:px-6 lg:px-8">
          <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl border border-white/10 bg-white/[0.025] shadow-2xl shadow-black/30 lg:grid-cols-2">
            {/* Left panel */}
            <div className="hidden border-r border-white/10 bg-purple-500/[0.04] p-10 lg:flex lg:flex-col lg:justify-between">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-purple-400">
                  Eventify
                </p>

                <h1 className="mt-5 text-4xl font-bold leading-tight text-white">
                  Stay connected to your campus community.
                </h1>

                <p className="mt-5 max-w-md text-sm leading-7 text-zinc-400">
                  Sign in as a student to discover and report campus
                  events, or continue as a business to create relevant
                  offers.
                </p>
              </div>

              <div className="mt-12 space-y-4">
                <Feature
                  number="01"
                  title="Discover campus events"
                />

                <Feature
                  number="02"
                  title="Earn points for early reports"
                />

                <Feature
                  number="03"
                  title="Connect events with businesses"
                />
              </div>
            </div>

            {/* Login Form */}
            <div className="p-6 sm:p-10">
              <div className="mx-auto max-w-md">
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-purple-400">
                  Welcome back
                </p>

                <h2 className="mt-3 text-3xl font-bold text-white">
                  Login to Eventify
                </h2>

                <p className="mt-3 text-sm leading-6 text-zinc-500">
                  Enter your account details and select how you want
                  to continue.
                </p>

                <div className="mt-8 space-y-5">
                  <div>
                    <label
                      htmlFor="loginEmail"
                      className="text-sm font-medium text-zinc-300"
                    >
                      Email address
                    </label>

                    <input
                      id="loginEmail"
                      type="email"
                      value={email}
                      onChange={(event) =>
                        setEmail(event.target.value)
                      }
                      placeholder="you@example.com"
                      autoComplete="email"
                      className="mt-2 w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-purple-500/50 focus:bg-white/[0.06]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="loginPassword"
                      className="text-sm font-medium text-zinc-300"
                    >
                      Password
                    </label>

                    <input
                      id="loginPassword"
                      type="password"
                      value={password}
                      onChange={(event) =>
                        setPassword(event.target.value)
                      }
                      placeholder="Enter your password"
                      autoComplete="current-password"
                      className="mt-2 w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-purple-500/50 focus:bg-white/[0.06]"
                    />
                  </div>

                  {message && (
                    <div
                      className={`rounded-xl border px-4 py-3 text-sm ${
                        messageType === "success"
                          ? "border-green-500/20 bg-green-500/[0.06] text-green-300"
                          : "border-red-500/20 bg-red-500/[0.06] text-red-300"
                      }`}
                    >
                      {message}
                    </div>
                  )}

                  <div className="grid gap-3 sm:grid-cols-2">
                    <button
                      type="button"
                      disabled={Boolean(loadingRole)}
                      onClick={() =>
                        handleLogin("student")
                      }
                      className="rounded-xl bg-purple-600 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-purple-500 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {loadingRole === "student"
                        ? "Signing in..."
                        : "Login as Student"}
                    </button>

                    <button
                      type="button"
                      disabled={Boolean(loadingRole)}
                      onClick={() =>
                        handleLogin("business")
                      }
                      className="rounded-xl border border-white/10 bg-white/[0.05] px-5 py-3.5 text-sm font-semibold text-zinc-200 transition hover:border-white/20 hover:bg-white/[0.08] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {loadingRole === "business"
                        ? "Signing in..."
                        : "Login as Business"}
                    </button>
                  </div>
                </div>

                <p className="mt-7 text-center text-sm text-zinc-500">
                  Don't have an account?{" "}
                  <Link
                    to="/signup"
                    className="font-semibold text-purple-400 transition hover:text-purple-300"
                  >
                    Create one
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

function Feature({ number, title }) {
  return (
    <div className="flex items-center gap-4">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-purple-500/20 bg-purple-500/10 text-xs font-semibold text-purple-300">
        {number}
      </span>

      <p className="text-sm font-medium text-zinc-300">
        {title}
      </p>
    </div>
  );
}

export default Login;