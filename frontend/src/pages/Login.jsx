import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import API_URL from "../services/api";
import { storeSession } from "../utils/auth";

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
        throw new Error(data.message || "Login failed.");
      }

      storeSession(data);
      setMessage("Login successful.");
      setMessageType("success");

      if (data.role === "business") {
        navigate("/submit-offer");
      } else {
        navigate("/");
      }
    } catch (error) {
      console.error("Login error:", error);
      setMessage(error.message || "Unable to login. Please try again.");
      setMessageType("error");
    } finally {
      setLoadingRole("");
    }
  };

  return (
    <div className="min-h-screen bg-paper text-ink">
      <Navbar />

      <main className="mx-auto flex min-h-[75vh] max-w-6xl items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
        <div className="w-full max-w-lg border border-rule bg-surface p-6 sm:p-10">
          <div className="border-b border-rule pb-6">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">
              Account Access
            </p>
            <h1 className="mt-2 font-serif text-4xl text-ink">
              Login to Eventify
            </h1>
            <p className="mt-2 text-sm leading-6 text-ink-muted">
              Enter your credentials and choose your account type to continue.
            </p>
          </div>

          <div className="mt-7 space-y-5">
            <div>
              <label
                htmlFor="loginEmail"
                className="block font-mono text-xs uppercase tracking-wider text-ink-muted"
              >
                Email address
              </label>

              <input
                id="loginEmail"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                className="mt-2 w-full rounded-[2px] border border-rule bg-paper px-3.5 py-2.5 text-sm text-ink outline-none transition-colors placeholder:text-ink-muted/60 focus:border-ink"
              />
            </div>

            <div>
              <label
                htmlFor="loginPassword"
                className="block font-mono text-xs uppercase tracking-wider text-ink-muted"
              >
                Password
              </label>

              <input
                id="loginPassword"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter your password"
                autoComplete="current-password"
                className="mt-2 w-full rounded-[2px] border border-rule bg-paper px-3.5 py-2.5 text-sm text-ink outline-none transition-colors placeholder:text-ink-muted/60 focus:border-ink"
              />
            </div>

            {message && (
              <div
                className={`rounded-[2px] border px-4 py-3 text-sm ${
                  messageType === "success"
                    ? "border-success/40 bg-success-bg text-success"
                    : "border-error/40 bg-error-bg text-error"
                }`}
              >
                {message}
              </div>
            )}

            <div className="grid gap-3 pt-1 sm:grid-cols-2">
              <button
                type="button"
                disabled={Boolean(loadingRole)}
                onClick={() => handleLogin("student")}
                className="rounded-[2px] border border-accent bg-accent px-4 py-3 font-mono text-xs font-semibold uppercase tracking-wider text-paper transition-colors hover:border-accent-hover hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loadingRole === "student" ? "Signing in..." : "Login as Student"}
              </button>

              <button
                type="button"
                disabled={Boolean(loadingRole)}
                onClick={() => handleLogin("business")}
                className="rounded-[2px] border border-rule-hover bg-paper px-4 py-3 font-mono text-xs font-medium uppercase tracking-wider text-ink transition-colors hover:border-ink hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loadingRole === "business"
                  ? "Signing in..."
                  : "Login as Business"}
              </button>
            </div>
          </div>

          <div className="mt-8 border-t border-rule pt-6 text-center">
            <p className="text-sm text-ink-muted">
              Don&apos;t have an account?{" "}
              <Link
                to="/signup"
                className="font-medium text-accent underline underline-offset-4 hover:text-accent-hover"
              >
                Create one
              </Link>
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default Login;
