import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import API_URL from "../services/api";
import {
  authHeaders,
  getStoredUser,
  handleUnauthorized,
} from "../utils/auth";

function Profile() {
  const [profile, setProfile] = useState(null);

  // Read once on first render (no effect needed)
  const [storedUser] = useState(() => getStoredUser());
  const userEmail = storedUser?.email || "";
  const role = storedUser?.role || "";

  const [loading, setLoading] = useState(Boolean(storedUser));
  const [error, setError] = useState("");

  useEffect(() => {
    if (!userEmail) {
      return;
    }

    const loadProfile = async () => {
      try {
        setLoading(true);
        setError("");

        // The server identifies the account from the token, so one user can
        // no longer load another user's profile by changing the URL.
        const response = await fetch(`${API_URL}/profile/me`, {
          headers: authHeaders(),
        });

        const data = await response.json();

        if (response.status === 401) {
          handleUnauthorized();
        }

        if (!response.ok) {
          throw new Error(
            data.message || "Unable to load profile."
          );
        }

        setProfile(data);
      } catch (error) {
        console.error("Profile loading error:", error);

        setError(
          error.message ||
            "We couldn't load your profile right now."
        );
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, [userEmail]);

  const events = useMemo(() => {
    if (!Array.isArray(profile?.events)) {
      return [];
    }

    return profile.events;
  }, [profile]);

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
                Account required
              </p>

              <h1 className="mt-3 text-3xl font-bold text-white">
                Sign in to view your profile
              </h1>

              <p className="mt-4 text-sm leading-7 text-zinc-400">
                Your Eventify profile contains your account information,
                contribution points and activity.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
                <Link
                  to="/login"
                  className="rounded-xl bg-purple-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-purple-500"
                >
                  Login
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
        <div className="pointer-events-none absolute left-1/2 top-10 -z-10 h-[600px] w-[900px] -translate-x-1/2 rounded-full bg-purple-700/10 blur-[150px]" />

        {/* Page Heading */}
        <section className="mx-auto max-w-7xl px-5 pb-8 pt-16 sm:px-6 sm:pt-20 lg:px-8">
          <div className="mx-auto max-w-5xl">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-purple-400">
              My Eventify
            </p>

            <h1 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-5xl">
              Your contribution dashboard
            </h1>

            <p className="mt-4 max-w-2xl text-sm leading-7 text-zinc-400 sm:text-base">
              View your Eventify account, contribution activity and
              participation across campus events.
            </p>
          </div>
        </section>

        {/* Profile Content */}
        <section className="mx-auto max-w-7xl px-5 pb-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-5xl">
            {loading && <LoadingState />}

            {!loading && error && (
              <ErrorState message={error} />
            )}

            {!loading && !error && profile && (
              <>
                <ProfileHeader
                  profile={profile}
                  role={role}
                  eventCount={events.length}
                />

                {role === "student" ? (
                  <StudentActivity events={events} />
                ) : (
                  <BusinessActivity offers={profile.offers || []} />
                )}
              </>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

function ProfileHeader({ profile, role, eventCount }) {
  const initials = getInitials(profile.email);

  return (
    <div className="overflow-hidden rounded-3xl border border-white/10 bg-white/[0.035] shadow-2xl shadow-black/20">
      {/* Main account information */}
      <div className="p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div className="flex min-w-0 items-center gap-4">
            {/* Avatar */}
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-purple-500/25 bg-purple-500/10 text-xl font-bold text-purple-300 sm:h-20 sm:w-20 sm:text-2xl">
              {initials}
            </div>

            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-purple-400">
                Eventify account
              </p>

              <h2 className="mt-2 break-all text-xl font-semibold text-white sm:text-2xl">
                {profile.email}
              </h2>

              <div className="mt-3 inline-flex rounded-lg border border-white/10 bg-white/5 px-3 py-1.5">
                <span className="text-xs font-semibold capitalize text-zinc-300">
                  {role || "User"} Account
                </span>
              </div>
            </div>
          </div>

          <Link
            to={role === "business" ? "/submit-offer" : "/submit-event"}
            className="inline-flex shrink-0 items-center justify-center rounded-xl bg-purple-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-purple-500"
          >
            {role === "business"
              ? "Create an Offer"
              : "Submit an Event"}
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid border-t border-white/10 sm:grid-cols-2">
        <ProfileStat
          label="Total points"
          value={profile.points ?? 0}
        />

        <ProfileStat
          label={
            role === "student"
              ? "Events reported"
              : "Account type"
          }
          value={
            role === "student"
              ? eventCount
              : "Business"
          }
          border
        />
      </div>
    </div>
  );
}

function ProfileStat({ label, value, border = false }) {
  return (
    <div
      className={`px-6 py-6 sm:px-8 ${
        border
          ? "border-t border-white/10 sm:border-l sm:border-t-0"
          : ""
      }`}
    >
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-zinc-600">
        {label}
      </p>

      <p className="mt-2 text-2xl font-bold text-white sm:text-3xl">
        {value}
      </p>
    </div>
  );
}

function StudentActivity({ events }) {
  return (
    <section className="mt-10">
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-purple-400">
            My activity
          </p>

          <h2 className="mt-2 text-2xl font-semibold text-white">
            Submitted Events
          </h2>

          <p className="mt-2 text-sm text-zinc-500">
            Events you have reported to the Eventify community.
          </p>
        </div>

        <Link
          to="/submit-event"
          className="inline-flex items-center justify-center rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-medium text-zinc-300 transition hover:border-white/20 hover:bg-white/10 hover:text-white"
        >
          Submit Event
        </Link>
      </div>

      {events.length > 0 ? (
        <div className="grid gap-5 md:grid-cols-2">
          {events.map((event, index) => (
            <ProfileEventCard
              key={event._id || index}
              event={event}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-3xl border border-white/10 bg-white/[0.035] px-6 py-14 text-center">
          <p className="text-lg font-semibold text-white">
            No events reported yet
          </p>

          <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-zinc-500">
            When you report an event, it will appear here as part of
            your Eventify contribution history.
          </p>

          <Link
            to="/submit-event"
            className="mt-6 inline-flex rounded-xl bg-purple-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-purple-500"
          >
            Report Your First Event
          </Link>
        </div>
      )}
    </section>
  );
}

function ProfileEventCard({ event }) {
  const items = normalizeItems(event.itemsNeeded);

  return (
    <article className="group flex flex-col rounded-2xl border border-white/10 bg-white/[0.035] p-5 transition hover:-translate-y-1 hover:border-purple-500/20 hover:bg-white/[0.05] sm:p-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-purple-400">
          Submitted event
        </p>

        <h3 className="mt-3 text-lg font-semibold text-white">
          {event.eventName || "Unnamed Event"}
        </h3>

        <p className="mt-2 text-sm leading-6 text-zinc-500">
          {event.collegeName || "College not specified"}
        </p>
      </div>

      <div className="mt-5 border-t border-white/5 pt-5">
        <div className="flex items-center justify-between gap-4">
          <span className="text-xs text-zinc-600">
            Event date
          </span>

          <span className="text-sm font-medium text-zinc-300">
            {formatDate(event.date)}
          </span>
        </div>

        {items.length > 0 && (
          <div className="mt-5">
            <p className="text-xs text-zinc-600">
              Event requirements
            </p>

            <div className="mt-3 flex flex-wrap gap-2">
              {items.slice(0, 4).map((item, index) => (
                <span
                  key={`${item}-${index}`}
                  className="rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1.5 text-xs text-zinc-400"
                >
                  {item}
                </span>
              ))}

              {items.length > 4 && (
                <span className="rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1.5 text-xs text-zinc-500">
                  +{items.length - 4} more
                </span>
              )}
            </div>
          </div>
        )}
      </div>

      {event._id && (
        <div className="mt-auto pt-6">
          <Link
            to={`/events/${event._id}`}
            className="inline-flex text-sm font-semibold text-purple-400 transition group-hover:text-purple-300"
          >
            View Event
          </Link>
        </div>
      )}
    </article>
  );
}

function BusinessActivity({ offers }) {
  return (
    <section className="mt-10">
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-purple-400">
          Business activity
        </p>

        <h2 className="mt-2 text-2xl font-semibold text-white">
          Connect with upcoming events
        </h2>
      </div>

      <div className="mt-6 grid gap-5 md:grid-cols-2">
        {/* Create Offer */}
        <div className="rounded-3xl border border-purple-500/15 bg-purple-500/[0.06] p-6">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-purple-400">
            Business offers
          </p>

          <h3 className="mt-3 text-xl font-semibold text-white">
            Create an event-specific offer
          </h3>

          <p className="mt-3 text-sm leading-7 text-zinc-400">
            Browse available campus events and create offers that are
            relevant to students attending them.
          </p>

          <Link
            to="/submit-offer"
            className="mt-6 inline-flex rounded-xl bg-purple-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-purple-500"
          >
            Submit an Offer
          </Link>
        </div>

        {/* Offers created by this business account */}
        <div className="rounded-3xl border border-white/10 bg-white/[0.035] p-6">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-zinc-500">
            Offer history
          </p>

          <h3 className="mt-3 text-xl font-semibold text-white">
            Your offers ({offers.length})
          </h3>

          {offers.length > 0 ? (
            <ul className="mt-4 space-y-3">
              {offers.map((offer) => (
                <li
                  key={offer._id}
                  className="rounded-xl border border-white/10 bg-black/20 px-4 py-3"
                >
                  <p className="text-sm font-medium text-zinc-200">
                    {offer.offerDetails}
                  </p>

                  <p className="mt-1 text-xs text-zinc-500">
                    {offer.event
                      ? `${offer.event.eventName} · ${offer.event.collegeName}`
                      : "Event unavailable"}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-sm leading-7 text-zinc-500">
              Offers you submit will appear here.
            </p>
          )}

          <Link
            to="/"
            className="mt-6 inline-flex rounded-xl border border-white/10 bg-white/5 px-5 py-3 text-sm font-medium text-zinc-300 transition hover:border-white/20 hover:bg-white/10 hover:text-white"
          >
            Browse Events
          </Link>
        </div>
      </div>
    </section>
  );
}

function LoadingState() {
  return (
    <div className="rounded-3xl border border-white/10 bg-white/[0.035] px-6 py-20 text-center">
      <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-white/10 border-t-purple-500" />

      <p className="mt-4 text-sm text-zinc-500">
        Loading your profile...
      </p>
    </div>
  );
}

function ErrorState({ message }) {
  return (
    <div className="rounded-3xl border border-red-500/20 bg-red-500/[0.06] px-6 py-14 text-center">
      <p className="text-lg font-semibold text-red-200">
        Unable to load profile
      </p>

      <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-red-300/70">
        {message}
      </p>

      <Link
        to="/"
        className="mt-6 inline-flex rounded-xl border border-white/10 bg-white/5 px-5 py-3 text-sm font-medium text-zinc-300 transition hover:bg-white/10 hover:text-white"
      >
        Return Home
      </Link>
    </div>
  );
}

function normalizeItems(itemsNeeded) {
  if (Array.isArray(itemsNeeded)) {
    return itemsNeeded
      .map((item) => String(item).trim())
      .filter(Boolean);
  }

  if (typeof itemsNeeded === "string") {
    return itemsNeeded
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }

  return [];
}

function formatDate(date) {
  if (!date) {
    return "Date not specified";
  }

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return date;
  }

  return parsedDate.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function getInitials(email) {
  if (!email) {
    return "E";
  }

  const username = email.split("@")[0];

  const parts = username
    .split(/[._\-\s]+/)
    .filter(Boolean);

  if (parts.length >= 2) {
    return (
      parts[0][0] + parts[1][0]
    ).toUpperCase();
  }

  return username.slice(0, 2).toUpperCase();
}

export default Profile;