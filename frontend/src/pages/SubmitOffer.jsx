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

function SubmitOffer() {
  const [events, setEvents] = useState([]);
  const [eventsLoading, setEventsLoading] = useState(true);
  const [eventsError, setEventsError] = useState("");

  const [eventId, setEventId] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [offerDetails, setOfferDetails] = useState("");

  const [userEmail] = useState(() => {
    const user = getStoredUser();
    return user?.role === "business" ? user.email : "";
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (!userEmail) {
      return;
    }

    const loadEvents = async () => {
      try {
        setEventsLoading(true);
        setEventsError("");

        const response = await fetch(`${API_URL}/events?limit=50&upcoming=true`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load events.");
        }

        setEvents(Array.isArray(data.events) ? data.events : []);
      } catch (error) {
        console.error("Events loading error:", error);
        setEventsError(
          error.message || "We couldn't load the available events right now."
        );
      } finally {
        setEventsLoading(false);
      }
    };

    loadEvents();
  }, [userEmail]);

  const selectedEvent = useMemo(() => {
    return events.find((event) => event._id === eventId);
  }, [events, eventId]);

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!userEmail) {
      setError("You must be logged in as a business to submit an offer.");
      return;
    }

    if (!eventId || !businessName.trim() || !offerDetails.trim()) {
      setError("Please complete all offer fields.");
      return;
    }

    try {
      setSubmitting(true);

      const response = await fetch(`${API_URL}/add-offer`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...authHeaders(),
        },
        body: JSON.stringify({
          eventId,
          businessName: businessName.trim(),
          offerDetails: offerDetails.trim(),
        }),
      });

      const data = await response.json();

      if (response.status === 401) {
        handleUnauthorized();
      }

      if (!response.ok) {
        throw new Error(data.message || "Unable to submit your offer.");
      }

      setSuccess(data.message || "Offer submitted successfully.");
      setEventId("");
      setBusinessName("");
      setOfferDetails("");
    } catch (error) {
      console.error("Submit offer error:", error);
      setError(
        error.message ||
          "We couldn't submit your offer right now. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (!userEmail) {
    return (
      <div className="min-h-screen bg-paper text-ink">
        <Navbar />

        <main className="mx-auto flex min-h-[70vh] max-w-6xl items-center justify-center px-4 py-14 sm:px-6 lg:px-8">
          <div className="w-full max-w-lg border border-rule bg-surface p-8 text-center">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">
              Business Access
            </p>
            <h1 className="mt-3 font-serif text-4xl text-ink">
              Sign in to submit offers
            </h1>
            <p className="mt-3 text-sm leading-6 text-ink-muted">
              Business offers are available to registered business accounts.
              Sign in to connect your business with upcoming campus events.
            </p>
            <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                to="/login"
                className="rounded-[2px] border border-accent bg-accent px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-paper transition-colors hover:border-accent-hover hover:bg-accent-hover"
              >
                Business Login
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
              Business Sponsorship
            </p>
            <h1 className="mt-2 font-serif text-4xl text-ink sm:text-5xl">
              Submit an event offer
            </h1>
            <p className="mt-2.5 max-w-2xl text-sm leading-6 text-ink-muted sm:text-base">
              Select an upcoming campus event and describe the discount, stall,
              or supply offer your business is providing.
            </p>
          </div>
        </section>

        <section className="py-10 sm:py-14">
          <div className="mx-auto grid max-w-5xl gap-8 px-4 sm:px-6 lg:grid-cols-[1fr_300px] lg:px-8">
            {/* Form Sheet */}
            <div className="border border-rule bg-surface p-6 sm:p-8">
              <div className="border-b border-rule pb-5">
                <h2 className="font-serif text-2xl text-ink">
                  Offer information
                </h2>
                <p className="mt-1 text-sm text-ink-muted">
                  Published offers appear immediately on the selected
                  event&apos;s ledger.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                <div>
                  <label
                    htmlFor="eventSelect"
                    className="block font-mono text-xs uppercase tracking-wider text-ink-muted"
                  >
                    Select event
                  </label>

                  {eventsLoading ? (
                    <div className="mt-2 flex h-11 items-center rounded-[2px] border border-rule bg-paper px-3.5">
                      <div className="h-3.5 w-48 animate-pulse rounded-[2px] bg-skeleton" />
                    </div>
                  ) : eventsError ? (
                    <div className="mt-2 rounded-[2px] border border-error/40 bg-error-bg px-4 py-3">
                      <p className="text-sm text-error">{eventsError}</p>
                    </div>
                  ) : events.length === 0 ? (
                    <div className="mt-2 rounded-[2px] border border-rule bg-paper px-4 py-3">
                      <p className="text-sm text-ink-muted">
                        No upcoming events are currently available.
                      </p>
                    </div>
                  ) : (
                    <select
                      id="eventSelect"
                      value={eventId}
                      onChange={(event) => {
                        setEventId(event.target.value);
                        setError("");
                        setSuccess("");
                      }}
                      required
                      className="mt-2 w-full rounded-[2px] border border-rule bg-paper px-3.5 py-2.5 text-sm text-ink outline-none transition-colors focus:border-ink"
                    >
                      <option value="" className="bg-surface text-ink">
                        Choose an event
                      </option>
                      {events.map((event) => (
                        <option
                          key={event._id}
                          value={event._id}
                          className="bg-surface text-ink"
                        >
                          {event.eventName} · {event.collegeName}
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                {selectedEvent && (
                  <div className="border border-rule bg-surface-muted p-4">
                    <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-accent">
                      Selected Event
                    </p>
                    <h3 className="mt-1 font-serif text-2xl text-ink">
                      {selectedEvent.eventName}
                    </h3>
                    <p className="mt-0.5 text-sm text-ink-muted">
                      {selectedEvent.collegeName}
                    </p>
                    {selectedEvent.date && (
                      <p className="mt-1.5 font-mono text-xs text-ink-muted">
                        {String(selectedEvent.date).slice(0, 10)}
                      </p>
                    )}
                  </div>
                )}

                <div>
                  <label
                    htmlFor="businessName"
                    className="block font-mono text-xs uppercase tracking-wider text-ink-muted"
                  >
                    Business name
                  </label>
                  <input
                    id="businessName"
                    type="text"
                    value={businessName}
                    onChange={(event) => {
                      setBusinessName(event.target.value);
                      setError("");
                      setSuccess("");
                    }}
                    placeholder="e.g. Campus Cafe"
                    required
                    className="mt-2 w-full rounded-[2px] border border-rule bg-paper px-3.5 py-2.5 text-sm text-ink outline-none transition-colors placeholder:text-ink-muted/60 focus:border-ink"
                  />
                </div>

                <div>
                  <label
                    htmlFor="offerDetails"
                    className="block font-mono text-xs uppercase tracking-wider text-ink-muted"
                  >
                    Offer details
                  </label>
                  <textarea
                    id="offerDetails"
                    value={offerDetails}
                    onChange={(event) => {
                      setOfferDetails(event.target.value);
                      setError("");
                      setSuccess("");
                    }}
                    placeholder="e.g. 20% off food and beverages for students showing event registration."
                    rows={5}
                    required
                    className="mt-2 w-full resize-none rounded-[2px] border border-rule bg-paper px-3.5 py-2.5 text-sm leading-6 text-ink outline-none transition-colors placeholder:text-ink-muted/60 focus:border-ink"
                  />
                  <p className="mt-1.5 text-xs text-ink-muted">
                    Specify exact discounts, quantities, or redemption terms.
                  </p>
                </div>

                {error && (
                  <div className="rounded-[2px] border border-error/40 bg-error-bg px-4 py-3">
                    <p className="text-sm text-error">{error}</p>
                  </div>
                )}

                {success && (
                  <div className="rounded-[2px] border border-success/40 bg-success-bg px-4 py-3">
                    <p className="text-sm font-medium text-success">{success}</p>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={
                    submitting ||
                    eventsLoading ||
                    Boolean(eventsError) ||
                    events.length === 0
                  }
                  className="w-full rounded-[2px] border border-accent bg-accent px-5 py-3 font-mono text-xs font-semibold uppercase tracking-wider text-paper transition-colors hover:border-accent-hover hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? "Submitting offer..." : "Submit Business Offer"}
                </button>
              </form>
            </div>

            {/* Sidebar */}
            <aside className="space-y-5">
              <div className="border border-rule bg-surface p-5">
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-muted">
                  Business account
                </p>
                <p className="mt-2 break-all font-mono text-sm text-ink">
                  {userEmail}
                </p>
                <span className="mt-2.5 inline-block rounded-[2px] border border-rule bg-paper px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-ink">
                  Business
                </span>
              </div>

              <div className="border border-rule bg-surface p-5">
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-accent">
                  How Offers Work
                </p>
                <ol className="mt-4 divide-y divide-rule border-t border-rule text-xs leading-5 text-ink-muted">
                  <li className="py-2.5">
                    <span className="font-mono font-semibold text-ink">
                      01.
                    </span>{" "}
                    Choose an upcoming campus event from the directory.
                  </li>
                  <li className="py-2.5">
                    <span className="font-mono font-semibold text-ink">
                      02.
                    </span>{" "}
                    Match your offer to the event&apos;s listed item needs.
                  </li>
                  <li className="py-2.5">
                    <span className="font-mono font-semibold text-ink">
                      03.
                    </span>{" "}
                    Your listing appears on that event&apos;s public page.
                  </li>
                </ol>
              </div>
            </aside>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default SubmitOffer;
