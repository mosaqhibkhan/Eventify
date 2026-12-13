import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import { LeaderboardSkeleton } from "../components/ui/Skeleton";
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

        const response = await fetch(`${API_URL}/event-leaderboard?limit=100`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load leaderboard.");
        }

        setEvents(Array.isArray(data.events) ? data.events : []);
      } catch (error) {
        console.error("Leaderboard loading error:", error);
        setError(
          error.message || "We couldn't load the leaderboard right now."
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
      const eventName = event.eventName?.toLowerCase() || "";
      const collegeName = event.collegeName?.toLowerCase() || "";

      return eventName.includes(query) || collegeName.includes(query);
    });
  }, [events, search]);

  const totalReporters = useMemo(() => {
    return events.reduce((total, event) => {
      return (
        total + (Array.isArray(event.leaderboard) ? event.leaderboard.length : 0)
      );
    }, 0);
  }, [events]);

  const activeEvents = useMemo(() => {
    return events.filter(
      (event) =>
        Array.isArray(event.leaderboard) && event.leaderboard.length > 0
    ).length;
  }, [events]);

  return (
    <div className="min-h-screen bg-paper text-ink">
      <Navbar />

      <main>
        {/* Editorial Header & Reward Schedule */}
        <section className="border-b border-rule bg-paper">
          <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">
              Contributor Ledger
            </p>

            <h1 className="mt-2.5 font-serif text-4xl leading-tight text-ink sm:text-5xl">
              Recognizing students who report first.
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-6 text-ink-muted sm:text-base">
              Each campus event credits its first three verified student
              contributors. Reporter identities remain masked in public listings.
            </p>

            {/* Hairline Reward Schedule Bar */}
            <div className="mt-8 grid divide-y divide-rule border border-rule bg-surface sm:grid-cols-3 sm:divide-x sm:divide-y-0">
              <div className="flex items-center justify-between px-4 py-3 sm:block">
                <p className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                  1st reporter
                </p>
                <p className="font-mono text-lg font-semibold tabular-nums text-accent sm:mt-1">
                  +50 pts
                </p>
              </div>
              <div className="flex items-center justify-between px-4 py-3 sm:block">
                <p className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                  2nd reporter
                </p>
                <p className="font-mono text-lg font-semibold tabular-nums text-ink sm:mt-1">
                  +30 pts
                </p>
              </div>
              <div className="flex items-center justify-between px-4 py-3 sm:block">
                <p className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                  3rd reporter
                </p>
                <p className="font-mono text-lg font-semibold tabular-nums text-ink sm:mt-1">
                  +20 pts
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Stats & Search & Ledgers */}
        <section className="py-10 sm:py-12">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            {!loading && !error && events.length > 0 && (
              <div className="mb-8 grid grid-cols-2 divide-x divide-rule border border-rule bg-surface">
                <div className="px-4 py-4 sm:px-6">
                  <p className="font-serif text-3xl tabular-nums text-ink">
                    {activeEvents}
                  </p>
                  <p className="mt-1 font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                    Events with reporters
                  </p>
                </div>

                <div className="px-4 py-4 sm:px-6">
                  <p className="font-serif text-3xl tabular-nums text-ink">
                    {totalReporters}
                  </p>
                  <p className="mt-1 font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                    Top reporter entries
                  </p>
                </div>
              </div>
            )}

            {!loading && !error && events.length > 0 && (
              <div className="mb-8">
                <label htmlFor="leaderboardSearch" className="sr-only">
                  Search leaderboard
                </label>

                <div className="flex items-center rounded-[2px] border border-rule bg-surface transition-colors focus-within:border-ink">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center text-ink-muted">
                    <SearchIcon />
                  </div>

                  <input
                    id="leaderboardSearch"
                    type="text"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search by event or college..."
                    className="min-w-0 flex-1 bg-transparent py-3 pr-3 text-sm text-ink outline-none placeholder:text-ink-muted"
                  />

                  {search && (
                    <button
                      type="button"
                      onClick={() => setSearch("")}
                      className="mr-2 rounded-[2px] border border-rule bg-paper px-3 py-1.5 font-mono text-xs uppercase tracking-wider text-ink-muted transition-colors hover:border-rule-hover hover:text-ink"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>
            )}

            {loading && <LeaderboardSkeleton />}

            {!loading && error && <ErrorState message={error} />}

            {!loading && !error && events.length === 0 && <EmptyState />}

            {!loading &&
              !error &&
              events.length > 0 &&
              filteredEvents.length === 0 && (
                <div className="border border-rule bg-surface px-6 py-12 text-center">
                  <p className="font-serif text-2xl text-ink">
                    No matching events
                  </p>
                  <p className="mx-auto mt-2 max-w-md text-sm text-ink-muted">
                    We couldn&apos;t find an event or college matching your
                    search.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSearch("")}
                    className="mt-5 rounded-[2px] border border-rule bg-paper px-4 py-2 font-mono text-xs uppercase tracking-wider text-ink transition-colors hover:border-rule-hover"
                  >
                    Clear Search
                  </button>
                </div>
              )}

            {!loading && !error && filteredEvents.length > 0 && (
              <div className="space-y-6">
                {filteredEvents.map((event, index) => (
                  <EventLeaderboard
                    key={`${event.eventName}-${event.collegeName}-${index}`}
                    event={event}
                    number={index + 1}
                  />
                ))}
              </div>
            )}

            {!loading && !error && (
              <div className="mt-12 flex flex-col items-start justify-between gap-4 border border-rule bg-surface p-6 sm:flex-row sm:items-center">
                <div>
                  <p className="font-mono text-xs uppercase tracking-[0.16em] text-accent">
                    Contribute
                  </p>
                  <h2 className="mt-1 font-serif text-2xl text-ink">
                    Found an event before everyone else?
                  </h2>
                  <p className="mt-1 text-sm text-ink-muted">
                    Report upcoming campus events and earn points for early
                    submissions.
                  </p>
                </div>

                <Link
                  to="/submit-event"
                  className="shrink-0 rounded-[2px] border border-accent bg-accent px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-paper transition-colors hover:border-accent-hover hover:bg-accent-hover"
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
    <article className="border border-rule bg-surface">
      <div className="flex flex-col justify-between gap-3 border-b border-rule bg-surface-muted px-5 py-4 sm:flex-row sm:items-center">
        <div className="min-w-0">
          <div className="flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-wider text-ink-muted">
            <span className="font-semibold text-accent">
              {String(number).padStart(2, "0")}
            </span>
            <span aria-hidden="true">/</span>
            <span>{event.collegeName || "College not specified"}</span>
          </div>

          <h2 className="mt-1 font-serif text-2xl text-ink">
            {event.eventName || "Unnamed Event"}
          </h2>
        </div>

        <div className="shrink-0 font-mono text-xs uppercase tracking-wider text-ink-muted">
          Top reporters:{" "}
          <span className="font-semibold tabular-nums text-ink">
            {leaderboard.length}
          </span>
        </div>
      </div>

      {leaderboard.length > 0 ? (
        <div className="divide-y divide-rule">
          {leaderboard.map((reporter, index) => (
            <ReporterRow
              key={`${reporter.position}-${index}`}
              reporter={reporter}
              fallbackPosition={index + 1}
            />
          ))}
        </div>
      ) : (
        <div className="px-5 py-8 text-center">
          <p className="text-sm font-medium text-ink">No reporters yet</p>
          <p className="mt-1 text-xs text-ink-muted">
            This event doesn&apos;t have leaderboard entries yet.
          </p>
        </div>
      )}
    </article>
  );
}

function ReporterRow({ reporter, fallbackPosition }) {
  const position = reporter.position || fallbackPosition;
  const reward = reporter.reward ?? (position === 1 ? 50 : position === 2 ? 30 : position === 3 ? 20 : 0);

  return (
    <div className="flex items-center justify-between gap-3 px-5 py-3.5 transition-colors hover:bg-paper">
      <div className="flex min-w-0 items-center gap-3 sm:gap-5">
        <span
          className={`w-7 shrink-0 font-mono text-xs font-semibold tabular-nums ${
            position === 1 ? "text-accent" : "text-ink-muted"
          }`}
        >
          #{position}
        </span>

        <div className="min-w-0">
          <p className="truncate font-mono text-sm font-medium text-ink">
            {reporter.displayName || "Unknown reporter"}
          </p>
          <p className="text-xs text-ink-muted">{getPositionLabel(position)}</p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-3 sm:gap-5">
        {reward > 0 && (
          <span className="rounded-[2px] border border-rule bg-paper px-2 py-0.5 font-mono text-[11px] font-medium tabular-nums text-accent">
            +{reward}
          </span>
        )}
        <span className="min-w-[70px] text-right font-mono text-sm font-semibold tabular-nums text-ink">
          {reporter.points ?? 0} pts
        </span>
      </div>
    </div>
  );
}

function SearchIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      className="h-4 w-4"
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

function ErrorState({ message }) {
  return (
    <div className="border border-error/40 bg-error-bg px-6 py-10 text-center">
      <p className="font-serif text-2xl text-error">
        Unable to load leaderboard
      </p>
      <p className="mx-auto mt-2 max-w-md text-sm text-error">{message}</p>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="border border-rule bg-surface px-6 py-12 text-center">
      <p className="font-serif text-2xl text-ink">
        No leaderboard entries yet
      </p>
      <p className="mx-auto mt-2 max-w-md text-sm text-ink-muted">
        Reporter rankings will appear here once students start submitting campus
        events.
      </p>
      <Link
        to="/submit-event"
        className="mt-5 inline-block rounded-[2px] border border-accent bg-accent px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-paper transition-colors hover:border-accent-hover hover:bg-accent-hover"
      >
        Submit an Event
      </Link>
    </div>
  );
}

function getPositionLabel(position) {
  if (position === 1) return "First reporter";
  if (position === 2) return "Second reporter";
  if (position === 3) return "Third reporter";
  return `Reporter #${position}`;
}

export default Leaderboard;
