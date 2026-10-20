import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import API_URL from "../services/api";

function Leaderboard() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    const loadLeaderboard = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          // Paginated on the server; 100 events is the maximum page size
          `${API_URL}/event-leaderboard?limit=100`
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Unable to load leaderboard."
          );
        }

        setEvents(Array.isArray(data.events) ? data.events : []);
      } catch (error) {
        console.error("Leaderboard loading error:", error);

        setError(
          error.message ||
            "We couldn't load the leaderboard right now."
        );
      } finally {
        setLoading(false);
      }
    };

    loadLeaderboard();
  }, []);

  const filteredEvents = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) {
      return events;
    }

    return events.filter((event) => {
      const eventName =
        event.eventName?.toLowerCase() || "";

      const collegeName =
        event.collegeName?.toLowerCase() || "";

      return (
        eventName.includes(query) ||
        collegeName.includes(query)
      );
    });
  }, [events, search]);

  const totalReporters = useMemo(() => {
    return events.reduce((total, event) => {
      return (
        total +
        (Array.isArray(event.leaderboard)
          ? event.leaderboard.length
          : 0)
      );
    }, 0);
  }, [events]);

  const activeEvents = useMemo(() => {
    return events.filter(
      (event) =>
        Array.isArray(event.leaderboard) &&
        event.leaderboard.length > 0
    ).length;
  }, [events]);

  return (
    <div className="min-h-screen text-white">
      <Navbar />

      <main className="relative overflow-hidden">
        {/* Background glow */}
        <div className="pointer-events-none absolute left-1/2 top-10 -z-10 h-[600px] w-[900px] -translate-x-1/2 rounded-full bg-purple-700/10 blur-[150px]" />

        {/* Hero */}
        <section className="mx-auto max-w-7xl px-5 pb-10 pt-16 sm:px-6 sm:pt-20 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-purple-400">
              Top contributors
            </p>

            <h1 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-5xl">
              Recognizing students who report first
            </h1>

            <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-zinc-400 sm:text-base">
              Students earn points by discovering and reporting campus
              events early. Each event highlights its first three
              contributors.
            </p>
          </div>

          {/* Reward Summary */}
          <div className="mx-auto mt-10 grid max-w-3xl gap-3 sm:grid-cols-3">
            <RewardCard
              position="1st reporter"
              points="50"
              featured
            />

            <RewardCard
              position="2nd reporter"
              points="30"
            />

            <RewardCard
              position="3rd reporter"
              points="20"
            />
          </div>
        </section>

        {/* Stats */}
        {!loading && !error && events.length > 0 && (
          <section className="mx-auto max-w-7xl px-5 pb-8 sm:px-6 lg:px-8">
            <div className="mx-auto grid max-w-3xl grid-cols-2 gap-4">
              <StatCard
                value={activeEvents}
                label="Events with reporters"
              />

              <StatCard
                value={totalReporters}
                label="Top reporter entries"
              />
            </div>
          </section>
        )}

        {/* Leaderboard */}
        <section className="mx-auto max-w-7xl px-5 pb-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-5xl">
            {/* Search */}
            {!loading && !error && events.length > 0 && (
              <div className="mb-8">
                <label
                  htmlFor="leaderboardSearch"
                  className="sr-only"
                >
                  Search leaderboard
                </label>

                <div className="relative">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-zinc-600"
                  >
                    <circle cx="11" cy="11" r="7" />
                    <path d="m20 20-3.5-3.5" />
                  </svg>

                  <input
                    id="leaderboardSearch"
                    type="text"
                    value={search}
                    onChange={(event) =>
                      setSearch(event.target.value)
                    }
                    placeholder="Search by event or college..."
                    className="w-full rounded-2xl border border-white/10 bg-white/[0.035] py-4 pl-12 pr-4 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-purple-500/50 focus:bg-white/[0.05]"
                  />
                </div>
              </div>
            )}

            {/* Loading */}
            {loading && (
              <LoadingState />
            )}

            {/* Error */}
            {!loading && error && (
              <ErrorState message={error} />
            )}

            {/* No leaderboard data */}
            {!loading &&
              !error &&
              events.length === 0 && (
                <EmptyState />
              )}

            {/* Search has no results */}
            {!loading &&
              !error &&
              events.length > 0 &&
              filteredEvents.length === 0 && (
                <div className="rounded-3xl border border-white/10 bg-white/[0.035] px-6 py-16 text-center">
                  <p className="text-lg font-semibold text-white">
                    No matching events
                  </p>

                  <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-zinc-500">
                    We couldn't find an event or college matching
                    your search.
                  </p>

                  <button
                    type="button"
                    onClick={() => setSearch("")}
                    className="mt-6 rounded-xl border border-white/10 bg-white/5 px-5 py-2.5 text-sm font-medium text-zinc-300 transition hover:border-white/20 hover:bg-white/10 hover:text-white"
                  >
                    Clear Search
                  </button>
                </div>
              )}

            {/* Event Leaderboards */}
            {!loading &&
              !error &&
              filteredEvents.length > 0 && (
                <div className="space-y-6">
                  {filteredEvents.map(
                    (event, index) => (
                      <EventLeaderboard
                        key={`${event.eventName}-${event.collegeName}-${index}`}
                        event={event}
                        number={index + 1}
                      />
                    )
                  )}
                </div>
              )}

            {/* Bottom CTA */}
            {!loading && !error && (
              <div className="mt-12 rounded-3xl border border-purple-500/15 bg-purple-500/[0.06] px-6 py-8 text-center sm:px-10">
                <p className="text-sm font-semibold uppercase tracking-[0.18em] text-purple-400">
                  Contribute to Eventify
                </p>

                <h2 className="mt-3 text-2xl font-semibold text-white">
                  Found an event before everyone else?
                </h2>

                <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-zinc-400">
                  Report upcoming campus events and earn points for
                  being one of the first contributors.
                </p>

                <Link
                  to="/submit-event"
                  className="mt-6 inline-flex rounded-xl bg-purple-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-purple-500"
                >
                  Submit an Event
                </Link>
              </div>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

function EventLeaderboard({ event, number }) {
  const leaderboard = Array.isArray(event.leaderboard)
    ? event.leaderboard
    : [];

  return (
    <article className="overflow-hidden rounded-3xl border border-white/10 bg-white/[0.035] shadow-xl shadow-black/10">
      {/* Event Header */}
      <div className="border-b border-white/10 px-5 py-6 sm:px-7">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-3">
              <span className="flex h-8 min-w-8 items-center justify-center rounded-lg border border-purple-500/20 bg-purple-500/10 px-2 text-xs font-semibold text-purple-300">
                {String(number).padStart(2, "0")}
              </span>

              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-purple-400">
                Event leaderboard
              </p>
            </div>

            <h2 className="mt-4 text-xl font-semibold text-white sm:text-2xl">
              {event.eventName || "Unnamed Event"}
            </h2>

            <p className="mt-1 text-sm text-zinc-500">
              {event.collegeName || "College not specified"}
            </p>
          </div>

          <div className="rounded-xl border border-white/10 bg-black/20 px-4 py-2.5">
            <p className="text-xs text-zinc-500">
              Top reporters
            </p>

            <p className="mt-0.5 text-lg font-semibold text-white">
              {leaderboard.length}
            </p>
          </div>
        </div>
      </div>

      {/* Rankings */}
      {leaderboard.length > 0 ? (
        <div>
          {leaderboard.map((reporter, index) => (
            <ReporterRow
              key={`${reporter.position}-${index}`}
              reporter={reporter}
              fallbackPosition={index + 1}
              isLast={index === leaderboard.length - 1}
            />
          ))}
        </div>
      ) : (
        <div className="px-6 py-10 text-center">
          <p className="text-sm font-medium text-zinc-400">
            No reporters yet
          </p>

          <p className="mt-2 text-xs leading-5 text-zinc-600">
            This event doesn't have leaderboard entries yet.
          </p>
        </div>
      )}
    </article>
  );
}

function ReporterRow({
  reporter,
  fallbackPosition,
  isLast,
}) {
  const position =
    reporter.position || fallbackPosition;

  const rankStyles = {
    1: "border-purple-400/30 bg-purple-500/15 text-purple-200",
    2: "border-white/15 bg-white/[0.07] text-zinc-200",
    3: "border-white/10 bg-white/[0.04] text-zinc-400",
  };

  const rankStyle =
    rankStyles[position] ||
    "border-white/10 bg-black/20 text-zinc-400";

  return (
    <div
      className={`flex flex-col gap-4 px-5 py-5 transition hover:bg-white/[0.025] sm:flex-row sm:items-center sm:justify-between sm:px-7 ${
        !isLast ? "border-b border-white/5" : ""
      }`}
    >
      <div className="flex min-w-0 items-center gap-4">
        {/* Rank */}
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border text-sm font-bold ${rankStyle}`}
        >
          {position}
        </div>

        {/* Reporter */}
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-zinc-200 sm:text-base">
            {/* The API returns a masked name, never the reporter's email */}
            {reporter.displayName || "Unknown reporter"}
          </p>

          <p className="mt-1 text-xs text-zinc-600">
            {getPositionLabel(position)}
          </p>
        </div>
      </div>

      {/* Points */}
      <div className="flex items-center justify-between sm:block sm:text-right">
        <span className="text-xs text-zinc-600 sm:hidden">
          Total points
        </span>

        <p className="text-sm font-semibold text-purple-300">
          {reporter.points ?? 0} pts
        </p>
      </div>
    </div>
  );
}

function RewardCard({
  position,
  points,
  featured = false,
}) {
  return (
    <div
      className={`rounded-2xl border px-5 py-5 text-center ${
        featured
          ? "border-purple-500/25 bg-purple-500/10"
          : "border-white/10 bg-white/[0.035]"
      }`}
    >
      <p
        className={`text-sm font-medium ${
          featured
            ? "text-purple-200"
            : "text-zinc-400"
        }`}
      >
        {position}
      </p>

      <p
        className={`mt-2 text-2xl font-bold ${
          featured
            ? "text-purple-300"
            : "text-white"
        }`}
      >
        +{points}
      </p>

      <p className="mt-1 text-xs text-zinc-600">
        points
      </p>
    </div>
  );
}

function StatCard({ value, label }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.025] px-5 py-5 text-center">
      <p className="text-2xl font-bold text-white">
        {value}
      </p>

      <p className="mt-1 text-xs text-zinc-500 sm:text-sm">
        {label}
      </p>
    </div>
  );
}

function LoadingState() {
  return (
    <div className="rounded-3xl border border-white/10 bg-white/[0.035] px-6 py-20 text-center">
      <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-white/10 border-t-purple-500" />

      <p className="mt-4 text-sm text-zinc-500">
        Loading leaderboard...
      </p>
    </div>
  );
}

function ErrorState({ message }) {
  return (
    <div className="rounded-3xl border border-red-500/20 bg-red-500/[0.06] px-6 py-14 text-center">
      <p className="text-lg font-semibold text-red-200">
        Unable to load leaderboard
      </p>

      <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-red-300/70">
        {message}
      </p>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="rounded-3xl border border-white/10 bg-white/[0.035] px-6 py-16 text-center">
      <p className="text-lg font-semibold text-white">
        No leaderboard entries yet
      </p>

      <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-zinc-500">
        Reporter rankings will appear here once students start
        submitting campus events.
      </p>

      <Link
        to="/submit-event"
        className="mt-6 inline-flex rounded-xl bg-purple-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-purple-500"
      >
        Submit an Event
      </Link>
    </div>
  );
}

function getPositionLabel(position) {
  if (position === 1) {
    return "First reporter";
  }

  if (position === 2) {
    return "Second reporter";
  }

  if (position === 3) {
    return "Third reporter";
  }

  return `Reporter #${position}`;
}

export default Leaderboard;