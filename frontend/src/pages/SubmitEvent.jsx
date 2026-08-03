import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import API_URL from "../services/api";

function SubmitEvent() {
  const navigate = useNavigate();

  const [collegeName, setCollegeName] = useState("");
  const [eventName, setEventName] = useState("");
  const [date, setDate] = useState("");
  const [itemsNeeded, setItemsNeeded] = useState("");

  const [userEmail, setUserEmail] = useState("");
  const [checkingAuth, setCheckingAuth] = useState(true);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const email = localStorage.getItem("email");
    const role = localStorage.getItem("role");

    if (!email || role !== "student") {
      setCheckingAuth(false);
      return;
    }

    setUserEmail(email);
    setCheckingAuth(false);
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!userEmail) {
      setError("You must be logged in as a student to submit an event.");
      return;
    }

    if (
      !collegeName.trim() ||
      !eventName.trim() ||
      !date ||
      !itemsNeeded.trim()
    ) {
      setError("Please complete all event fields.");
      return;
    }

    const formattedItems = itemsNeeded
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

    if (formattedItems.length === 0) {
      setError("Please enter at least one event requirement.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(`${API_URL}/add-event`, {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          collegeName: collegeName.trim(),
          eventName: eventName.trim(),
          date,
          itemsNeeded: formattedItems,
          submittedBy: userEmail,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to submit event.");
      }

      setSuccess(data.message || "Event submitted successfully.");

      setCollegeName("");
      setEventName("");
      setDate("");
      setItemsNeeded("");
    } catch (error) {
      console.error("Submit event error:", error);

      setError(
        error.message ||
          "We couldn't submit the event right now. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  if (checkingAuth) {
    return (
      <div className="min-h-screen text-white">
        <Navbar />

        <main className="flex min-h-[65vh] items-center justify-center px-6">
          <div className="text-center">
            <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-white/10 border-t-purple-500" />

            <p className="mt-4 text-sm text-zinc-400">
              Checking your account...
            </p>
          </div>
        </main>

        <Footer />
      </div>
    );
  }

  if (!userEmail) {
    return (
      <div className="min-h-screen text-white">
        <Navbar />

        <main className="relative overflow-hidden">
          <div className="pointer-events-none absolute left-1/2 top-20 -z-10 h-[450px] w-[650px] -translate-x-1/2 rounded-full bg-purple-700/10 blur-[130px]" />

          <section className="mx-auto flex min-h-[65vh] max-w-7xl items-center justify-center px-5 py-16 sm:px-6 lg:px-8">
            <div className="w-full max-w-lg rounded-3xl border border-white/10 bg-white/[0.035] p-8 text-center shadow-2xl shadow-black/20">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-purple-500/20 bg-purple-500/10">
                <span className="text-lg font-bold text-purple-300">
                  E
                </span>
              </div>

              <p className="mt-6 text-sm font-semibold uppercase tracking-[0.2em] text-purple-400">
                Student access
              </p>

              <h1 className="mt-3 text-3xl font-bold text-white">
                Sign in to report events
              </h1>

              <p className="mt-4 text-sm leading-7 text-zinc-400">
                Event submissions are available to student accounts. Sign in
                with your student account to report an event and earn points.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
                <Link
                  to="/login"
                  className="rounded-xl bg-purple-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-purple-500"
                >
                  Student Login
                </Link>

                <Link
                  to="/signup"
                  className="rounded-xl border border-white/10 bg-white/5 px-6 py-3 text-sm font-semibold text-zinc-300 transition hover:border-white/20 hover:bg-white/10 hover:text-white"
                >
                  Create Account
                </Link>
              </div>
            </div>
          </section>
        </main>

        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen text-white">
      <Navbar />

      <main className="relative overflow-hidden">
        {/* Background glow */}
        <div className="pointer-events-none absolute left-1/2 top-16 -z-10 h-[600px] w-[850px] -translate-x-1/2 rounded-full bg-purple-700/10 blur-[140px]" />

        {/* Heading */}
        <section className="mx-auto max-w-7xl px-5 pb-8 pt-16 sm:px-6 sm:pt-20 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-purple-400">
              Report an event
            </p>

            <h1 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-5xl">
              Help your campus stay informed
            </h1>

            <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-zinc-400 sm:text-base">
              Share an upcoming college event with the Eventify community.
              Early reporters earn points and recognition for helping students
              discover what&apos;s happening around campus.
            </p>
          </div>
        </section>

        {/* Main Content */}
        <section className="mx-auto max-w-7xl px-5 pb-20 sm:px-6 lg:px-8">
          <div className="mx-auto grid max-w-5xl gap-8 lg:grid-cols-[1fr_320px]">
            {/* Form */}
            <div className="rounded-3xl border border-white/10 bg-white/[0.035] p-6 shadow-2xl shadow-black/20 sm:p-8">
              <div className="border-b border-white/10 pb-6">
                <h2 className="text-xl font-semibold text-white">
                  Event information
                </h2>

                <p className="mt-2 text-sm leading-6 text-zinc-500">
                  Enter accurate information so other students and businesses
                  can understand the event.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="mt-7">
                {/* College Name */}
                <div>
                  <label
                    htmlFor="collegeName"
                    className="text-sm font-medium text-zinc-300"
                  >
                    College name
                  </label>

                  <input
                    id="collegeName"
                    type="text"
                    value={collegeName}
                    onChange={(event) => {
                      setCollegeName(event.target.value);
                      setError("");
                      setSuccess("");
                    }}
                    placeholder="e.g. Nitte Meenakshi Institute of Technology"
                    required
                    className="mt-2 w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-purple-500/60 focus:bg-black/30"
                  />
                </div>

                {/* Event Name */}
                <div className="mt-5">
                  <label
                    htmlFor="eventName"
                    className="text-sm font-medium text-zinc-300"
                  >
                    Event name
                  </label>

                  <input
                    id="eventName"
                    type="text"
                    value={eventName}
                    onChange={(event) => {
                      setEventName(event.target.value);
                      setError("");
                      setSuccess("");
                    }}
                    placeholder="e.g. Annual Tech Fest"
                    required
                    className="mt-2 w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-purple-500/60 focus:bg-black/30"
                  />
                </div>

                {/* Date */}
                <div className="mt-5">
                  <label
                    htmlFor="eventDate"
                    className="text-sm font-medium text-zinc-300"
                  >
                    Event date
                  </label>

                  <input
                    id="eventDate"
                    type="date"
                    value={date}
                    onChange={(event) => {
                      setDate(event.target.value);
                      setError("");
                      setSuccess("");
                    }}
                    required
                    className="mt-2 w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3.5 text-sm text-zinc-300 outline-none transition focus:border-purple-500/60 focus:bg-black/30"
                  />
                </div>

                {/* Items Needed */}
                <div className="mt-5">
                  <label
                    htmlFor="itemsNeeded"
                    className="text-sm font-medium text-zinc-300"
                  >
                    Event requirements
                  </label>

                  <input
                    id="itemsNeeded"
                    type="text"
                    value={itemsNeeded}
                    onChange={(event) => {
                      setItemsNeeded(event.target.value);
                      setError("");
                      setSuccess("");
                    }}
                    placeholder="e.g. Catering, T-shirts, Photography"
                    required
                    className="mt-2 w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-purple-500/60 focus:bg-black/30"
                  />

                  <p className="mt-2 text-xs leading-5 text-zinc-500">
                    Separate multiple requirements with commas. These help
                    businesses understand what services may be useful for the
                    event.
                  </p>
                </div>

                {/* Error */}
                {error && (
                  <div className="mt-6 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3">
                    <p className="text-sm leading-6 text-red-300">
                      {error}
                    </p>
                  </div>
                )}

                {/* Success */}
                {success && (
                  <div className="mt-6 rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3">
                    <p className="text-sm font-medium leading-6 text-emerald-300">
                      {success}
                    </p>
                  </div>
                )}

                {/* Submit */}
                <button
                  type="submit"
                  disabled={loading}
                  className="mt-7 flex w-full items-center justify-center rounded-xl bg-purple-600 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-purple-500 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? "Submitting event..." : "Submit Event"}
                </button>
              </form>
            </div>

            {/* Sidebar */}
            <aside className="space-y-5">
              {/* Logged In */}
              <div className="rounded-2xl border border-white/10 bg-white/[0.035] p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-500">
                  Submitting as
                </p>

                <p className="mt-3 break-all text-sm font-medium text-zinc-200">
                  {userEmail}
                </p>

                <div className="mt-3 inline-flex rounded-lg border border-purple-500/20 bg-purple-500/10 px-2.5 py-1">
                  <span className="text-xs font-semibold text-purple-300">
                    Student
                  </span>
                </div>
              </div>

              {/* Rewards */}
              <div className="rounded-2xl border border-white/10 bg-white/[0.035] p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-purple-400">
                  Reporting rewards
                </p>

                <h3 className="mt-2 text-lg font-semibold text-white">
                  Be early. Earn more.
                </h3>

                <p className="mt-2 text-sm leading-6 text-zinc-500">
                  Eventify rewards the first students who report the same
                  event.
                </p>

                <div className="mt-5 space-y-3">
                  <RewardRow
                    position="1st reporter"
                    points="50 points"
                    highlighted
                  />

                  <RewardRow
                    position="2nd reporter"
                    points="30 points"
                  />

                  <RewardRow
                    position="3rd reporter"
                    points="20 points"
                  />
                </div>
              </div>

              {/* Tip */}
              <div className="rounded-2xl border border-white/10 bg-black/20 p-5">
                <p className="text-sm font-semibold text-zinc-300">
                  Before submitting
                </p>

                <p className="mt-2 text-xs leading-6 text-zinc-500">
                  Check the event name, college and date carefully. Eventify
                  uses these details to determine whether the event has already
                  been reported.
                </p>
              </div>

              <Link
                to="/"
                className="block text-center text-sm font-medium text-zinc-500 transition hover:text-zinc-300"
              >
                Back to events
              </Link>
            </aside>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

function RewardRow({ position, points, highlighted = false }) {
  return (
    <div
      className={`flex items-center justify-between rounded-xl border px-3.5 py-3 ${
        highlighted
          ? "border-purple-500/20 bg-purple-500/10"
          : "border-white/5 bg-black/20"
      }`}
    >
      <span
        className={`text-sm ${
          highlighted ? "font-medium text-purple-200" : "text-zinc-400"
        }`}
      >
        {position}
      </span>

      <span
        className={`text-sm font-semibold ${
          highlighted ? "text-purple-300" : "text-zinc-300"
        }`}
      >
        {points}
      </span>
    </div>
  );
}

export default SubmitEvent;