import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import EventCard from "../components/ui/EventCard";
import {
  HomeDirectorySkeleton,
  HomeTrendingSkeleton,
} from "../components/ui/Skeleton";
import API_URL from "../services/api";

const PAGE_SIZE = 12;
const SEARCH_DELAY_MS = 300;

function Home() {
  const [events, setEvents] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);

  const [trendingEvents, setTrendingEvents] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [eventsLoading, setEventsLoading] = useState(true);
  const [trendingLoading, setTrendingLoading] = useState(true);

  const [eventsError, setEventsError] = useState("");
  const [trendingError, setTrendingError] = useState("");

  useEffect(() => {
    const timer = setTimeout(
      () => setDebouncedSearch(searchTerm.trim()),
      SEARCH_DELAY_MS
    );

    return () => clearTimeout(timer);
  }, [searchTerm]);

  useEffect(() => {
    let cancelled = false;

    const loadEvents = async () => {
      try {
        setEventsLoading(true);
        setEventsError("");

        const params = new URLSearchParams({
          page: String(page),
          limit: String(PAGE_SIZE),
        });

        if (debouncedSearch) {
          params.set("search", debouncedSearch);
        }

        const response = await fetch(`${API_URL}/events?${params}`);

        if (!response.ok) {
          throw new Error("Unable to load events.");
        }

        const data = await response.json();

        if (!cancelled) {
          setEvents(Array.isArray(data.events) ? data.events : []);
          setPagination(data.pagination || null);
        }
      } catch (error) {
        console.error("Error loading events:", error);

        if (!cancelled) {
          setEventsError(
            "We couldn't load the events right now. Please try again shortly."
          );
        }
      } finally {
        if (!cancelled) {
          setEventsLoading(false);
        }
      }
    };

    loadEvents();

    return () => {
      cancelled = true;
    };
  }, [page, debouncedSearch]);

  useEffect(() => {
    const loadTrending = async () => {
      try {
        setTrendingLoading(true);
        setTrendingError("");

        const response = await fetch(`${API_URL}/trending`);

        if (!response.ok) {
          throw new Error("Unable to load trending events.");
        }

        const data = await response.json();
        setTrendingEvents(data);
      } catch (error) {
        console.error("Error loading trending events:", error);
        setTrendingError("Trending events are temporarily unavailable.");
      } finally {
        setTrendingLoading(false);
      }
    };

    loadTrending();
  }, []);

  const resolvedTrendingEvents = useMemo(() => {
    return trendingEvents
      .filter((trendingItem) => trendingItem.event)
      .map((trendingItem) => ({
        event: trendingItem.event,
        offersCount: trendingItem.offersCount,
      }));
  }, [trendingEvents]);

  const handleSearchChange = (value) => {
    setSearchTerm(value);
    setPage(1);
  };

  const goToPage = (nextPage) => {
    setPage(nextPage);
    document.getElementById("events")?.scrollIntoView({ behavior: "smooth" });
  };

  const totalEvents = pagination?.total ?? events.length;

  return (
    <div className="min-h-screen bg-paper text-ink">
      <Navbar />

      <main>
        {/* Editorial Masthead Header & Search */}
        <section className="border-b border-rule bg-paper">
          <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <div className="max-w-2xl">
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">
                  Campus Event Bulletin
                </p>

                <h1 className="mt-2.5 font-serif text-4xl leading-[1.06] tracking-tight text-ink sm:text-5xl lg:text-6xl">
                  Upcoming college events and local business offers.
                </h1>

                <p className="mt-3.5 text-sm leading-6 text-ink-muted sm:text-base">
                  Student-reported campus schedules, item requirements, and
                  sponsorship offers from neighborhood businesses.
                </p>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-3">
                <Link
                  to="/submit-event"
                  className="rounded-[2px] border border-accent bg-accent px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-paper transition-colors hover:border-accent-hover hover:bg-accent-hover"
                >
                  Submit an Event
                </Link>

                <Link
                  to="/leaderboard"
                  className="rounded-[2px] border border-rule bg-surface px-5 py-2.5 font-mono text-xs uppercase tracking-wider text-ink transition-colors hover:border-rule-hover hover:bg-surface-muted"
                >
                  Leaderboard
                </Link>
              </div>
            </div>

            {/* Search Bar */}
            <div className="mt-8">
              <label htmlFor="collegeSearch" className="sr-only">
                Search events by college name
              </label>
              <div className="flex items-center rounded-[2px] border border-rule bg-surface transition-colors focus-within:border-ink">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center text-ink-muted">
                  <SearchIcon />
                </div>

                <input
                  id="collegeSearch"
                  type="text"
                  value={searchTerm}
                  onChange={(event) => handleSearchChange(event.target.value)}
                  placeholder="Search events by college name..."
                  className="min-w-0 flex-1 bg-transparent py-3 pr-3 text-sm text-ink outline-none placeholder:text-ink-muted"
                />

                {searchTerm && (
                  <button
                    type="button"
                    onClick={() => handleSearchChange("")}
                    className="mr-2 rounded-[2px] border border-rule bg-paper px-3 py-1.5 font-mono text-xs uppercase tracking-wider text-ink-muted transition-colors hover:border-rule-hover hover:text-ink"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Trending Top 5 Numbered Editorial Index */}
        <section className="border-b border-rule py-10 sm:py-12">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="mb-5 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">
                  Most Active
                </p>
                <h2 className="mt-1 font-serif text-3xl text-ink">
                  Trending events
                </h2>
              </div>
              <p className="font-mono text-xs uppercase tracking-wider text-ink-muted">
                Ranked by business offer count
              </p>
            </div>

            {trendingLoading ? (
              <HomeTrendingSkeleton />
            ) : trendingError ? (
              <MessageCard title="Trending unavailable" message={trendingError} />
            ) : resolvedTrendingEvents.length === 0 ? (
              <MessageCard
                title="Nothing trending yet"
                message="Trending events will appear here as businesses start submitting offers."
              />
            ) : (
              <ol className="divide-y divide-rule border border-rule bg-surface">
                {resolvedTrendingEvents.map(({ event, offersCount }, index) => (
                  <li key={event._id}>
                    <Link
                      to={`/events/${event._id}`}
                      className="group flex flex-col gap-2 px-4 py-3.5 transition-colors hover:bg-surface-muted sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-5"
                    >
                      <div className="flex min-w-0 items-baseline gap-4">
                        <span className="shrink-0 font-mono text-xs font-semibold tabular-nums text-accent">
                          {String(index + 1).padStart(2, "0")}
                        </span>

                        <div className="flex min-w-0 flex-col gap-0.5 sm:flex-row sm:items-baseline sm:gap-3">
                          <span className="truncate font-serif text-xl text-ink transition-colors group-hover:text-accent">
                            {event.eventName}
                          </span>
                          <span className="truncate text-sm text-ink-muted">
                            {event.collegeName}
                          </span>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center justify-between gap-4 pl-8 sm:justify-end sm:pl-0">
                        {event.date && (
                          <span className="font-mono text-xs text-ink-muted">
                            {String(event.date).slice(0, 10)}
                          </span>
                        )}
                        <span className="rounded-[2px] border border-rule bg-paper px-2.5 py-0.5 font-mono text-xs font-medium tabular-nums text-ink">
                          {offersCount} {offersCount === 1 ? "offer" : "offers"}
                        </span>
                      </div>
                    </Link>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </section>

        {/* Event Directory */}
        <section id="events" className="py-12 sm:py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="mb-8 flex flex-col justify-between gap-3 border-b border-rule pb-5 sm:flex-row sm:items-end">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">
                  Directory
                </p>

                <h2 className="mt-1 font-serif text-3xl text-ink sm:text-4xl">
                  College events
                </h2>
              </div>

              {!eventsLoading && !eventsError && (
                <p className="font-mono text-xs uppercase tracking-wider tabular-nums text-ink-muted">
                  {totalEvents} {totalEvents === 1 ? "event" : "events"}
                </p>
              )}
            </div>

            {eventsLoading ? (
              <HomeDirectorySkeleton />
            ) : eventsError ? (
              <MessageCard title="Unable to load events" message={eventsError} />
            ) : events.length === 0 ? (
              <MessageCard
                title="No events found"
                message={
                  debouncedSearch
                    ? `No events matched "${debouncedSearch}". Try another college prefix.`
                    : page > 1
                      ? "There are no more events on this page."
                      : "No events have been submitted yet."
                }
              />
            ) : (
              <div className="grid gap-px border border-rule bg-rule sm:grid-cols-2 lg:grid-cols-3">
                {events.map((event) => (
                  <EventCard key={event._id} event={event} />
                ))}
              </div>
            )}

            {!eventsError && pagination && pagination.totalPages > 1 && (
              <div className="mt-8 flex items-center justify-between gap-3 border-t border-rule pt-6 sm:justify-center sm:gap-6">
                <button
                  type="button"
                  onClick={() => goToPage(page - 1)}
                  disabled={!pagination.hasPrevPage || eventsLoading}
                  className="rounded-[2px] border border-rule bg-surface px-4 py-2 font-mono text-xs uppercase tracking-wider text-ink transition-colors hover:border-rule-hover hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Previous
                </button>

                <p className="font-mono text-xs uppercase tracking-wider tabular-nums text-ink-muted">
                  Page {pagination.page} of {pagination.totalPages}
                </p>

                <button
                  type="button"
                  onClick={() => goToPage(page + 1)}
                  disabled={!pagination.hasNextPage || eventsLoading}
                  className="rounded-[2px] border border-rule bg-surface px-4 py-2 font-mono text-xs uppercase tracking-wider text-ink transition-colors hover:border-rule-hover hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Submission Notice Strip */}
        <section className="border-t border-rule bg-surface py-10">
          <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-5 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">
                Student Reporting
              </p>
              <h2 className="mt-1 font-serif text-2xl text-ink sm:text-3xl">
                Know about an upcoming campus event?
              </h2>
              <p className="mt-1 text-sm text-ink-muted">
                First three student reporters on each event earn 50, 30, and 20
                points.
              </p>
            </div>

            <Link
              to="/submit-event"
              className="shrink-0 rounded-[2px] border border-ink bg-ink px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-paper transition-colors hover:border-accent hover:bg-accent"
            >
              Submit Event
            </Link>
          </div>
        </section>
      </main>

      <Footer />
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

function MessageCard({ title, message }) {
  return (
    <div className="border border-rule bg-surface px-6 py-12 text-center">
      <h3 className="font-serif text-2xl text-ink">{title}</h3>
      <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-ink-muted">
        {message}
      </p>
    </div>
  );
}

export default Home;
