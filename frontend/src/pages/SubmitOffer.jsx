import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import API_URL from "../services/api";

function SubmitOffer() {
  const [events, setEvents] = useState([]);
  const [eventsLoading, setEventsLoading] = useState(true);
  const [eventsError, setEventsError] = useState("");

  const [eventId, setEventId] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [offerDetails, setOfferDetails] = useState("");

  const [userEmail, setUserEmail] = useState("");
  const [checkingAuth, setCheckingAuth] = useState(true);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const email = localStorage.getItem("email");
    const role = localStorage.getItem("role");

    if (!email || role !== "business") {
      setCheckingAuth(false);
      return;
    }

    setUserEmail(email);
    setCheckingAuth(false);
  }, []);

  useEffect(() => {
    if (checkingAuth || !userEmail) {
      return;
    }

    const loadEvents = async () => {
      try {
        setEventsLoading(true);
        setEventsError("");

        const response = await fetch(`${API_URL}/events`);

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load events.");
        }

        setEvents(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error("Events loading error:", error);

        setEventsError(
          error.message ||
            "We couldn't load the available events right now."
        );
      } finally {
        setEventsLoading(false);
      }
    };

    loadEvents();
  }, [checkingAuth, userEmail]);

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

    if (
      !eventId ||
      !businessName.trim() ||
      !offerDetails.trim()
    ) {
      setError("Please complete all offer fields.");
      return;
    }

    try {
      setSubmitting(true);

      const response = await fetch(`${API_URL}/add-offer`, {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          eventId,
          businessName: businessName.trim(),
          offerDetails: offerDetails.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to submit your offer."
        );
      }

      setSuccess(
        data.message || "Offer submitted successfully."
      );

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
                  B
                </span>
              </div>

              <p className="mt-6 text-sm font-semibold uppercase tracking-[0.2em] text-purple-400">
                Business access
              </p>

              <h1 className="mt-3 text-3xl font-bold text-white">
                Sign in to submit offers
              </h1>

              <p className="mt-4 text-sm leading-7 text-zinc-400">
                Business offers are available to registered business
                accounts. Sign in to connect your business with upcoming
                campus events.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
                <Link
                  to="/login"
                  className="rounded-xl bg-purple-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-purple-500"
                >
                  Business Login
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
        {/* Background */}
        <div className="pointer-events-none absolute left-1/2 top-16 -z-10 h-[600px] w-[850px] -translate-x-1/2 rounded-full bg-purple-700/10 blur-[140px]" />

        {/* Heading */}
        <section className="mx-auto max-w-7xl px-5 pb-8 pt-16 sm:px-6 sm:pt-20 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-purple-400">
              Create an offer
            </p>

            <h1 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-5xl">
              Connect with campus communities
            </h1>

            <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-zinc-400 sm:text-base">
              Choose an upcoming event and create an offer that is relevant to
              the students attending it.
            </p>
          </div>
        </section>

        {/* Content */}
        <section className="mx-auto max-w-7xl px-5 pb-20 sm:px-6 lg:px-8">
          <div className="mx-auto grid max-w-5xl gap-8 lg:grid-cols-[1fr_320px]">
            {/* Form */}
            <div className="rounded-3xl border border-white/10 bg-white/[0.035] p-6 shadow-2xl shadow-black/20 sm:p-8">
              <div className="border-b border-white/10 pb-6">
                <h2 className="text-xl font-semibold text-white">
                  Offer information
                </h2>

                <p className="mt-2 text-sm leading-6 text-zinc-500">
                  Select the event you want to support and describe the offer
                  students can receive.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="mt-7">
                {/* Event Select */}
                <div>
                  <label
                    htmlFor="eventSelect"
                    className="text-sm font-medium text-zinc-300"
                  >
                    Select event
                  </label>

                  {eventsLoading ? (
                    <div className="mt-2 flex min-h-12 items-center rounded-xl border border-white/10 bg-black/20 px-4">
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/10 border-t-purple-500" />

                      <span className="ml-3 text-sm text-zinc-500">
                        Loading available events...
                      </span>
                    </div>
                  ) : eventsError ? (
                    <div className="mt-2 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3">
                      <p className="text-sm text-red-300">
                        {eventsError}
                      </p>
                    </div>
                  ) : events.length === 0 ? (
                    <div className="mt-2 rounded-xl border border-white/10 bg-black/20 px-4 py-4">
                      <p className="text-sm text-zinc-400">
                        No events are currently available.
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
                      className="mt-2 w-full rounded-xl border border-white/10 bg-zinc-950 px-4 py-3.5 text-sm text-zinc-300 outline-none transition focus:border-purple-500/60"
                    >
                      <option value="">
                        Choose an event
                      </option>

                      {events.map((event) => (
                        <option
                          key={event._id}
                          value={event._id}
                        >
                          {event.eventName} — {event.collegeName}
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                {/* Selected Event Preview */}
                {selectedEvent && (
                  <div className="mt-4 rounded-xl border border-purple-500/20 bg-purple-500/10 p-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-purple-400">
                      Selected event
                    </p>

                    <h3 className="mt-2 font-semibold text-white">
                      {selectedEvent.eventName}
                    </h3>

                    <p className="mt-1 text-sm text-zinc-400">
                      {selectedEvent.collegeName}
                    </p>

                    {selectedEvent.date && (
                      <p className="mt-2 text-xs text-zinc-500">
                        {formatDate(selectedEvent.date)}
                      </p>
                    )}
                  </div>
                )}

                {/* Business Name */}
                <div className="mt-5">
                  <label
                    htmlFor="businessName"
                    className="text-sm font-medium text-zinc-300"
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
                    className="mt-2 w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-purple-500/60 focus:bg-black/30"
                  />
                </div>

                {/* Offer Details */}
                <div className="mt-5">
                  <label
                    htmlFor="offerDetails"
                    className="text-sm font-medium text-zinc-300"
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
                    placeholder="e.g. Get 20% off food and beverages by showing your event registration."
                    rows={6}
                    required
                    className="mt-2 w-full resize-none rounded-xl border border-white/10 bg-black/20 px-4 py-3.5 text-sm leading-6 text-white outline-none transition placeholder:text-zinc-600 focus:border-purple-500/60 focus:bg-black/30"
                  />

                  <p className="mt-2 text-xs leading-5 text-zinc-500">
                    Keep the offer clear and include the discount, benefit, or
                    service students will receive.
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
                  disabled={
                    submitting ||
                    eventsLoading ||
                    Boolean(eventsError) ||
                    events.length === 0
                  }
                  className="mt-7 flex w-full items-center justify-center rounded-xl bg-purple-600 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-purple-500 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting
                    ? "Submitting offer..."
                    : "Submit Business Offer"}
                </button>
              </form>
            </div>

            {/* Sidebar */}
            <aside className="space-y-5">
              {/* Account */}
              <div className="rounded-2xl border border-white/10 bg-white/[0.035] p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-500">
                  Business account
                </p>

                <p className="mt-3 break-all text-sm font-medium text-zinc-200">
                  {userEmail}
                </p>

                <div className="mt-3 inline-flex rounded-lg border border-purple-500/20 bg-purple-500/10 px-2.5 py-1">
                  <span className="text-xs font-semibold text-purple-300">
                    Business
                  </span>
                </div>
              </div>

              {/* How It Works */}
              <div className="rounded-2xl border border-white/10 bg-white/[0.035] p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-purple-400">
                  How offers work
                </p>

                <h3 className="mt-2 text-lg font-semibold text-white">
                  Reach the right students
                </h3>

                <p className="mt-2 text-sm leading-6 text-zinc-500">
                  Eventify connects your offer directly to a specific campus
                  event.
                </p>

                <div className="mt-5 space-y-4">
                  <ProcessStep
                    number="01"
                    title="Choose an event"
                    description="Select the campus event your offer is relevant to."
                  />

                  <ProcessStep
                    number="02"
                    title="Create your offer"
                    description="Explain the benefit your business is providing."
                  />

                  <ProcessStep
                    number="03"
                    title="Reach students"
                    description="Your offer appears on that event's details page."
                  />
                </div>
              </div>

              {/* Tip */}
              <div className="rounded-2xl border border-white/10 bg-black/20 p-5">
                <p className="text-sm font-semibold text-zinc-300">
                  Make it relevant
                </p>

                <p className="mt-2 text-xs leading-6 text-zinc-500">
                  Offers work best when they match the event&apos;s needs or
                  provide a clear benefit to students attending it.
                </p>
              </div>

              <Link
                to="/"
                className="block text-center text-sm font-medium text-zinc-500 transition hover:text-zinc-300"
              >
                Browse events
              </Link>
            </aside>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

function ProcessStep({ number, title, description }) {
  return (
    <div className="flex gap-3">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-purple-500/20 bg-purple-500/10 text-xs font-semibold text-purple-300">
        {number}
      </div>

      <div>
        <p className="text-sm font-medium text-zinc-300">
          {title}
        </p>

        <p className="mt-1 text-xs leading-5 text-zinc-500">
          {description}
        </p>
      </div>
    </div>
  );
}

function formatDate(date) {
  if (!date) {
    return "";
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

export default SubmitOffer;