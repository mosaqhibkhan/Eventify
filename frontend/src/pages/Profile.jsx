import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import { ProfileSkeleton } from "../components/ui/Skeleton";
import API_URL from "../services/api";
import {
  authHeaders,
  getStoredUser,
  handleUnauthorized,
} from "../utils/auth";

function Profile() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);

  const [storedUser] = useState(() => getStoredUser());
  const userEmail = storedUser?.email || "";
  const role = storedUser?.role || "";

  const [loading, setLoading] = useState(Boolean(storedUser));
  const [error, setError] = useState("");
  const [loggingOutAll, setLoggingOutAll] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  useEffect(() => {
    if (!userEmail) {
      return;
    }

    const loadProfile = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`${API_URL}/profile/me`, {
          headers: authHeaders(),
        });

        const data = await response.json();

        if (response.status === 401) {
          handleUnauthorized();
        }

        if (!response.ok) {
          throw new Error(data.message || "Unable to load profile.");
        }

        setProfile(data);
      } catch (error) {
        console.error("Profile loading error:", error);
        setError(
          error.message || "We couldn't load your profile right now."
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

  const handleLogoutAll = async () => {
    try {
      setLoggingOutAll(true);
      setLogoutError("");

      const response = await fetch(`${API_URL}/logout-all`, {
        method: "POST",
        headers: authHeaders(),
      });

      const data = await response.json().catch(() => ({}));

      if (response.ok || response.status === 401) {
        handleUnauthorized();
        navigate("/login");
        return;
      }

      throw new Error(data.message || "Unable to log out of all devices.");
    } catch (err) {
      console.error("Logout all error:", err);
      setLogoutError(
        err.message || "We couldn't log out of all devices right now."
      );
    } finally {
      setLoggingOutAll(false);
    }
  };

  if (!userEmail) {
    return (
      <div className="min-h-screen bg-paper text-ink">
        <Navbar />

        <main className="mx-auto flex min-h-[70vh] max-w-6xl items-center justify-center px-4 py-14 sm:px-6 lg:px-8">
          <div className="w-full max-w-lg border border-rule bg-surface p-8 text-center">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">
              Account Required
            </p>
            <h1 className="mt-3 font-serif text-4xl text-ink">
              Sign in to view your profile
            </h1>
            <p className="mt-3 text-sm leading-6 text-ink-muted">
              Your Eventify profile shows your account details, contribution
              points, and submitted activity.
            </p>
            <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                to="/login"
                className="rounded-[2px] border border-accent bg-accent px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-paper transition-colors hover:border-accent-hover hover:bg-accent-hover"
              >
                Login
              </Link>
              <Link
                to="/signup"
                className="rounded-[2px] border border-rule bg-paper px-5 py-2.5 font-mono text-xs uppercase tracking-wider text-ink transition-colors hover:border-rule-hover"
              >
                Create Account
              </Link>
            </div>
          </div>
        </main>

        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-paper text-ink">
      <Navbar />

      <main>
        <section className="border-b border-rule bg-paper">
          <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">
              My Eventify
            </p>
            <h1 className="mt-2 font-serif text-4xl text-ink sm:text-5xl">
              Account Ledger
            </h1>
            <p className="mt-2 text-sm leading-6 text-ink-muted sm:text-base">
              Review your verified account status, contribution totals, and
              active sessions.
            </p>
          </div>
        </section>

        <section className="py-10 sm:py-14">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            {loading && <ProfileSkeleton />}

            {!loading && error && <ErrorState message={error} />}

            {!loading && !error && profile && (
              <>
                <ProfileHeader
                  profile={profile}
                  role={role}
                  eventCount={events.length}
                  onLogoutAll={handleLogoutAll}
                  loggingOutAll={loggingOutAll}
                  logoutError={logoutError}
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

function ProfileHeader({
  profile,
  role,
  eventCount,
  onLogoutAll,
  loggingOutAll,
  logoutError,
}) {
  return (
    <div className="border border-rule bg-surface">
      <div className="p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div className="min-w-0">
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-accent">
              Verified Account
            </p>

            <h2 className="mt-2 break-all font-serif text-3xl text-ink sm:text-4xl">
              {profile.email}
            </h2>

            <span className="mt-3 inline-block rounded-[2px] border border-rule bg-paper px-2.5 py-1 font-mono text-[11px] font-medium uppercase tracking-wider text-ink-muted">
              {role || "User"} Account
            </span>
          </div>

          <div className="flex flex-col gap-2.5 sm:items-end">
            <Link
              to={role === "business" ? "/submit-offer" : "/submit-event"}
              className="inline-flex shrink-0 items-center justify-center rounded-[2px] border border-accent bg-accent px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-paper transition-colors hover:border-accent-hover hover:bg-accent-hover"
            >
              {role === "business" ? "Create an Offer" : "Submit an Event"}
            </Link>

            <button
              type="button"
              onClick={onLogoutAll}
              disabled={loggingOutAll}
              className="inline-flex shrink-0 items-center justify-center rounded-[2px] border border-error/50 bg-paper px-4 py-2 font-mono text-xs uppercase tracking-wider text-error transition-colors hover:border-error hover:bg-error-bg disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loggingOutAll ? "Logging out..." : "Log out of all devices"}
            </button>
          </div>
        </div>

        {logoutError && (
          <div className="mt-5 rounded-[2px] border border-error/40 bg-error-bg px-4 py-3">
            <p className="text-sm text-error">{logoutError}</p>
          </div>
        )}
      </div>

      {/* Ledger Totals */}
      <div className="grid border-t border-rule sm:grid-cols-2">
        <ProfileStat label="Total points" value={profile.points ?? 0} />

        <ProfileStat
          label={role === "student" ? "Events reported" : "Account type"}
          value={role === "student" ? eventCount : "Business"}
          border
        />
      </div>
    </div>
  );
}

function ProfileStat({ label, value, border = false }) {
  return (
    <div
      className={`px-6 py-5 sm:px-8 ${
        border ? "border-t border-rule sm:border-l sm:border-t-0" : ""
      }`}
    >
      <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-muted">
        {label}
      </p>
      <p className="mt-1.5 font-serif text-4xl tabular-nums text-ink">
        {value}
      </p>
    </div>
  );
}

function StudentActivity({ events }) {
  return (
    <section className="mt-10">
      <div className="mb-5 flex flex-col justify-between gap-3 border-b border-rule pb-4 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-accent">
            My Activity
          </p>
          <h2 className="mt-1 font-serif text-3xl text-ink">
            Submitted Events
          </h2>
        </div>

        <Link
          to="/submit-event"
          className="inline-flex items-center justify-center rounded-[2px] border border-rule bg-surface px-4 py-2 font-mono text-xs uppercase tracking-wider text-ink transition-colors hover:border-rule-hover"
        >
          Submit Event
        </Link>
      </div>

      {events.length > 0 ? (
        <div className="divide-y divide-rule border border-rule bg-surface">
          {events.map((event, index) => (
            <ProfileEventRow key={event._id || index} event={event} />
          ))}
        </div>
      ) : (
        <div className="border border-rule bg-surface px-6 py-12 text-center">
          <p className="font-serif text-2xl text-ink">No events reported yet</p>
          <p className="mx-auto mt-2 max-w-md text-sm text-ink-muted">
            When you report an event, it will appear here as part of your
            contribution history.
          </p>
          <Link
            to="/submit-event"
            className="mt-5 inline-block rounded-[2px] border border-accent bg-accent px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-paper transition-colors hover:border-accent-hover hover:bg-accent-hover"
          >
            Report Your First Event
          </Link>
        </div>
      )}
    </section>
  );
}

function ProfileEventRow({ event }) {
  const items = normalizeItems(event.itemsNeeded);
  const formattedDate = event.date
    ? String(event.date).slice(0, 10)
    : "Date not specified";

  return (
    <article className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center sm:p-6">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2.5 font-mono text-[11px] uppercase tracking-wider text-ink-muted">
          <span>{formattedDate}</span>
          {typeof event.pointsEarned === "number" && (
            <>
              <span aria-hidden="true">/</span>
              <span className="font-semibold text-accent">
                +{event.pointsEarned} pts
              </span>
            </>
          )}
        </div>

        <h3 className="mt-1.5 font-serif text-2xl text-ink">
          {event.eventName || "Unnamed Event"}
        </h3>

        <p className="mt-0.5 text-sm text-ink-muted">
          {event.collegeName || "College not specified"}
        </p>

        {items.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {items.slice(0, 4).map((item, index) => (
              <span
                key={`${item}-${index}`}
                className="rounded-[2px] border border-rule bg-paper px-2 py-0.5 font-mono text-[11px] text-ink-muted"
              >
                {item}
              </span>
            ))}
          </div>
        )}
      </div>

      {event._id && (
        <Link
          to={`/events/${event._id}`}
          className="shrink-0 font-mono text-xs uppercase tracking-wider text-ink underline underline-offset-4 hover:text-accent"
        >
          View Event
        </Link>
      )}
    </article>
  );
}

function BusinessActivity({ offers }) {
  return (
    <section className="mt-10">
      <div className="mb-5 border-b border-rule pb-4">
        <p className="font-mono text-xs uppercase tracking-[0.16em] text-accent">
          Business Activity
        </p>
        <h2 className="mt-1 font-serif text-3xl text-ink">
          Your offers ({offers.length})
        </h2>
      </div>

      <div className="grid gap-6 md:grid-cols-[1fr_280px]">
        <div className="border border-rule bg-surface">
          {offers.length > 0 ? (
            <ul className="divide-y divide-rule">
              {offers.map((offer) => (
                <li key={offer._id} className="p-5">
                  <p className="text-sm font-medium text-ink">
                    {offer.offerDetails}
                  </p>
                  <p className="mt-1.5 font-mono text-xs text-ink-muted">
                    {offer.event
                      ? `${offer.event.eventName} · ${offer.event.collegeName}`
                      : "Event unavailable"}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <div className="px-6 py-10 text-center">
              <p className="text-sm text-ink-muted">
                Offers you submit will appear here.
              </p>
            </div>
          )}
        </div>

        <aside className="h-fit border border-rule bg-surface p-5">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-accent">
            Sponsor Events
          </p>
          <h3 className="mt-1.5 font-serif text-2xl text-ink">
            Connect with upcoming campus events
          </h3>
          <p className="mt-2 text-sm leading-6 text-ink-muted">
            Browse active student filings and publish a relevant offer.
          </p>
          <div className="mt-5 flex flex-col gap-2.5">
            <Link
              to="/submit-offer"
              className="rounded-[2px] border border-accent bg-accent px-4 py-2.5 text-center font-mono text-xs font-semibold uppercase tracking-wider text-paper transition-colors hover:border-accent-hover hover:bg-accent-hover"
            >
              Submit an Offer
            </Link>
            <Link
              to="/"
              className="rounded-[2px] border border-rule bg-paper px-4 py-2.5 text-center font-mono text-xs uppercase tracking-wider text-ink transition-colors hover:border-rule-hover"
            >
              Browse Events
            </Link>
          </div>
        </aside>
      </div>
    </section>
  );
}

function ErrorState({ message }) {
  return (
    <div className="border border-error/40 bg-error-bg px-6 py-10 text-center">
      <p className="font-serif text-2xl text-error">Unable to load profile</p>
      <p className="mx-auto mt-2 max-w-md text-sm text-error">{message}</p>
      <Link
        to="/"
        className="mt-5 inline-block rounded-[2px] border border-rule bg-paper px-4 py-2 font-mono text-xs uppercase tracking-wider text-ink transition-colors hover:border-rule-hover"
      >
        Return Home
      </Link>
    </div>
  );
}

function normalizeItems(itemsNeeded) {
  if (Array.isArray(itemsNeeded)) {
    return itemsNeeded.map((item) => String(item).trim()).filter(Boolean);
  }
  if (typeof itemsNeeded === "string") {
    return itemsNeeded
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
}

export default Profile;
