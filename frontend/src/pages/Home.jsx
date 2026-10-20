import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import EventCard from "../components/ui/EventCard";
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

  // Search runs on the server now, so wait until the user stops typing
  useEffect(() => {
    const timer = setTimeout(
      () => setDebouncedSearch(searchTerm.trim()),
      SEARCH_DELAY_MS
    );

    return () => clearTimeout(timer);
  }, [searchTerm]);

  useEffect(() => {
    // Ignore responses that arrive after a newer page or search was requested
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
        setTrendingError(
          "Trending events are temporarily unavailable."
        );
      } finally {
        setTrendingLoading(false);
      }
    };

    loadTrending();
  }, []);

  // The trending endpoint now returns each event with its offer count, so the
  // home page no longer needs the full event list to display it.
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
    document
      .getElementById("events")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  const totalEvents = pagination?.total ?? events.length;

  return (
    <div className="min-h-screen bg-transparent text-white">
      <Navbar />

      <main>
        {/* Hero */}
        <section className="relative overflow-hidden">
          <div className="pointer-events-none absolute left-1/2 top-0 -z-10 h-[500px] w-[700px] -translate-x-1/2 rounded-full bg-purple-700/10 blur-[120px]" />

          <div className="mx-auto max-w-7xl px-5 pb-20 pt-20 text-center sm:px-6 sm:pt-28 lg:px-8 lg:pb-28">
            <div className="mx-auto max-w-4xl">
              <div className="mb-6 inline-flex items-center rounded-full border border-purple-500/20 bg-purple-500/10 px-4 py-2 text-xs font-medium tracking-wide text-purple-300">
                Built for college communities
              </div>

              <h1 className="text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl lg:text-7xl">
                Discover what&apos;s happening{" "}
                <span className="text-purple-400">around campus.</span>
              </h1>

              <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-zinc-400 sm:text-lg">
                Find college events, discover what they need, and explore
                exclusive offers from businesses connected to your campus
                community.
              </p>

              {/* Search */}
              <div className="mx-auto mt-10 max-w-2xl">
                <div className="flex items-center rounded-2xl border border-white/10 bg-white/[0.05] p-2 shadow-2xl shadow-black/20 transition focus-within:border-purple-500/40">
                  <div className="hidden h-11 w-11 shrink-0 items-center justify-center text-zinc-500 sm:flex">
                    <span className="text-sm font-semibold">S</span>
                  </div>

                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(event) => handleSearchChange(event.target.value)}
                    placeholder="Search events by college name..."
                    className="min-w-0 flex-1 bg-transparent px-3 py-3 text-sm text-white outline-none placeholder:text-zinc-500 sm:text-base"
                  />

                  {searchTerm && (
                    <button
                      type="button"
                      onClick={() => handleSearchChange("")}
                      className="mr-1 rounded-xl px-4 py-2.5 text-sm font-medium text-zinc-400 transition hover:bg-white/5 hover:text-white"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <a
                  href="#events"
                  className="w-full rounded-xl bg-purple-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-purple-500 sm:w-auto"
                >
                  Explore Events
                </a>

                <Link
                  to="/submit-event"
                  className="w-full rounded-xl border border-white/10 bg-white/[0.03] px-6 py-3 text-sm font-semibold text-zinc-300 transition hover:border-white/20 hover:bg-white/[0.06] hover:text-white sm:w-auto"
                >
                  Submit an Event
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Events */}
        <section
          id="events"
          className="border-t border-white/5 bg-black/10 py-20"
        >
          <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
            <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-purple-400">
                  Discover
                </p>

                <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
                  College events
                </h2>

                <p className="mt-3 max-w-2xl text-sm leading-7 text-zinc-400 sm:text-base">
                  Explore events reported by students across college
                  communities.
                </p>
              </div>

              {!eventsLoading && !eventsError && (
                <p className="text-sm text-zinc-500">
                  {totalEvents}{" "}
                  {totalEvents === 1 ? "event" : "events"}
                </p>
              )}
            </div>

            {eventsLoading ? (
              <EventGridSkeleton />
            ) : eventsError ? (
              <MessageCard
                title="Unable to load events"
                message={eventsError}
              />
            ) : events.length === 0 ? (
              <MessageCard
                title="No events found"
                message={
                  debouncedSearch
                    ? `No events matched "${debouncedSearch}". Try another college name.`
                    : page > 1
                      ? "There are no more events on this page."
                      : "No events have been submitted yet."
                }
              />
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {events.map((event) => (
                  <EventCard key={event._id} event={event} />
                ))}
              </div>
            )}

            {!eventsError && pagination && pagination.totalPages > 1 && (
              <div className="mt-10 flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => goToPage(page - 1)}
                  disabled={!pagination.hasPrevPage || eventsLoading}
                  className="rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm font-medium text-zinc-300 transition hover:border-white/20 hover:bg-white/[0.08] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Previous
                </button>

                <p className="text-sm text-zinc-500">
                  Page {pagination.page} of {pagination.totalPages}
                </p>

                <button
                  type="button"
                  onClick={() => goToPage(page + 1)}
                  disabled={!pagination.hasNextPage || eventsLoading}
                  className="rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm font-medium text-zinc-300 transition hover:border-white/20 hover:bg-white/[0.08] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Trending */}
        <section className="py-20">
          <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
            <div className="mb-10">
              <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-purple-400">
                Trending now
              </p>

              <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Events getting attention
              </h2>

              <p className="mt-3 max-w-2xl text-sm leading-7 text-zinc-400 sm:text-base">
                Discover events attracting offers and interest from local
                businesses.
              </p>
            </div>

            {trendingLoading ? (
              <EventGridSkeleton count={3} />
            ) : trendingError ? (
              <MessageCard
                title="Trending unavailable"
                message={trendingError}
              />
            ) : resolvedTrendingEvents.length === 0 ? (
              <MessageCard
                title="Nothing trending yet"
                message="Trending events will appear here as businesses start submitting offers."
              />
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {resolvedTrendingEvents.map(({ event, offersCount }) => (
                  <EventCard
                    key={event._id}
                    event={event}
                    trending
                    offersCount={offersCount}
                  />
                ))}
              </div>
            )}
          </div>
        </section>

        {/* How Eventify Works */}
        <section className="border-y border-white/5 bg-white/[0.02] py-20">
          <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-3xl text-center">
              <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-purple-400">
                How it works
              </p>

              <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
                One platform for campus opportunities
              </h2>

              <p className="mt-4 leading-7 text-zinc-400">
                Eventify connects students who know what&apos;s happening with
                businesses that can contribute relevant offers and services.
              </p>
            </div>

            <div className="mt-14 grid gap-5 md:grid-cols-3">
              <HowItWorksCard
                number="01"
                title="Discover events"
                description="Find upcoming college events reported by students across campus communities."
              />

              <HowItWorksCard
                number="02"
                title="Contribute first"
                description="Students can report useful event information and help others discover opportunities earlier."
              />

              <HowItWorksCard
                number="03"
                title="Connect & grow"
                description="Businesses can provide relevant offers while active student contributors build recognition."
              />
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-20">
          <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
            <div className="relative overflow-hidden rounded-3xl border border-purple-500/20 bg-purple-500/[0.07] px-6 py-12 text-center sm:px-12 sm:py-16">
              <div className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-purple-600/20 blur-[100px]" />

              <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Know about an upcoming event?
              </h2>

              <p className="mx-auto mt-4 max-w-2xl leading-7 text-zinc-400">
                Help your campus community discover it early by submitting the
                event to Eventify.
              </p>

              <Link
                to="/submit-event"
                className="mt-8 inline-flex rounded-xl bg-purple-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-purple-500"
              >
                Submit Event
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

function HowItWorksCard({ number, title, description }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-black/20 p-6">
      <span className="text-sm font-semibold text-purple-400">{number}</span>

      <h3 className="mt-5 text-xl font-semibold text-white">{title}</h3>

      <p className="mt-3 text-sm leading-7 text-zinc-400">{description}</p>
    </div>
  );
}

function MessageCard({ title, message }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-6 py-14 text-center">
      <h3 className="text-lg font-semibold text-white">{title}</h3>

      <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-zinc-400">
        {message}
      </p>
    </div>
  );
}

function EventGridSkeleton({ count = 6 }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="h-80 animate-pulse rounded-2xl border border-white/10 bg-white/[0.03]"
        />
      ))}
    </div>
  );
}

export default Home;