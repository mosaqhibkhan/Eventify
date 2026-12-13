import { useState } from "react";
import { Link } from "react-router-dom";

import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import API_URL from "../services/api";
import {
  authHeaders,
  getStoredUser,
  handleUnauthorized,
} from "../utils/auth";

function SubmitEvent() {
  const [collegeName, setCollegeName] = useState("");
  const [eventName, setEventName] = useState("");
  const [date, setDate] = useState("");
  const [itemsNeeded, setItemsNeeded] = useState("");

  const [userEmail] = useState(() => {
    const user = getStoredUser();
    return user?.role === "student" ? user.email : "";
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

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
          ...authHeaders(),
        },
        body: JSON.stringify({
          collegeName: collegeName.trim(),
          eventName: eventName.trim(),
          date,
          itemsNeeded: formattedItems,
        }),
      });

      const data = await response.json();

      if (response.status === 401) {
        handleUnauthorized();
      }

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

  if (!userEmail) {
    return (
      <div className="min-h-screen bg-paper text-ink">
        <Navbar />

        <main className="mx-auto flex min-h-[70vh] max-w-6xl items-center justify-center px-4 py-14 sm:px-6 lg:px-8">
          <div className="w-full max-w-lg border border-rule bg-surface p-8 text-center">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">
              Student Access
            </p>
            <h1 className="mt-3 font-serif text-4xl text-ink">
              Sign in to report events
            </h1>
            <p className="mt-3 text-sm leading-6 text-ink-muted">
              Event submissions are available to student accounts. Sign in with
              your student credentials to report an upcoming event and earn
              points.
            </p>
            <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                to="/login"
                className="rounded-[2px] border border-accent bg-accent px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-paper transition-colors hover:border-accent-hover hover:bg-accent-hover"
              >
                Student Login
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
              Student Filing
            </p>
            <h1 className="mt-2 font-serif text-4xl text-ink sm:text-5xl">
              Report an upcoming event
            </h1>
            <p className="mt-2.5 max-w-2xl text-sm leading-6 text-ink-muted sm:text-base">
              Submit verified campus event details so local businesses can
              respond with sponsorships and student discounts.
            </p>
          </div>
        </section>

        <section className="py-10 sm:py-14">
          <div className="mx-auto grid max-w-5xl gap-8 px-4 sm:px-6 lg:grid-cols-[1fr_300px] lg:px-8">
            {/* Form Sheet */}
            <div className="border border-rule bg-surface p-6 sm:p-8">
              <div className="border-b border-rule pb-5">
                <h2 className="font-serif text-2xl text-ink">
                  Event information
                </h2>
                <p className="mt-1 text-sm text-ink-muted">
                  College name, event name, and date determine duplicate
                  matching.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                <div>
                  <label
                    htmlFor="collegeName"
                    className="block font-mono text-xs uppercase tracking-wider text-ink-muted"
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
                    placeholder="e.g. NIE Mysuru"
                    required
                    className="mt-2 w-full rounded-[2px] border border-rule bg-paper px-3.5 py-2.5 text-sm text-ink outline-none transition-colors placeholder:text-ink-muted/60 focus:border-ink"
                  />
                </div>

                <div>
                  <label
                    htmlFor="eventName"
                    className="block font-mono text-xs uppercase tracking-wider text-ink-muted"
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
                    className="mt-2 w-full rounded-[2px] border border-rule bg-paper px-3.5 py-2.5 text-sm text-ink outline-none transition-colors placeholder:text-ink-muted/60 focus:border-ink"
                  />
                </div>

                <div>
                  <label
                    htmlFor="eventDate"
                    className="block font-mono text-xs uppercase tracking-wider text-ink-muted"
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
                    className="mt-2 w-full rounded-[2px] border border-rule bg-paper px-3.5 py-2.5 font-mono text-sm text-ink outline-none transition-colors focus:border-ink"
                  />
                </div>

                <div>
                  <label
                    htmlFor="itemsNeeded"
                    className="block font-mono text-xs uppercase tracking-wider text-ink-muted"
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
                    placeholder="e.g. Catering, T-shirts, Stage lighting"
                    required
                    className="mt-2 w-full rounded-[2px] border border-rule bg-paper px-3.5 py-2.5 text-sm text-ink outline-none transition-colors placeholder:text-ink-muted/60 focus:border-ink"
                  />
                  <p className="mt-1.5 text-xs text-ink-muted">
                    Separate multiple requirements with commas.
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
                  disabled={loading}
                  className="w-full rounded-[2px] border border-accent bg-accent px-5 py-3 font-mono text-xs font-semibold uppercase tracking-wider text-paper transition-colors hover:border-accent-hover hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? "Submitting event..." : "Submit Event"}
                </button>
              </form>
            </div>

            {/* Sidebar */}
            <aside className="space-y-5">
              <div className="border border-rule bg-surface p-5">
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-muted">
                  Submitting as
                </p>
                <p className="mt-2 break-all font-mono text-sm text-ink">
                  {userEmail}
                </p>
                <span className="mt-2.5 inline-block rounded-[2px] border border-rule bg-paper px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-ink">
                  Student
                </span>
              </div>

              <div className="border border-rule bg-surface p-5">
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-accent">
                  Reporting Rewards
                </p>
                <h3 className="mt-1.5 font-serif text-2xl text-ink">
                  Points by order
                </h3>
                <div className="mt-4 divide-y divide-rule border-t border-rule font-mono text-xs">
                  <div className="flex items-center justify-between py-2.5">
                    <span className="text-ink-muted">1st reporter</span>
                    <span className="font-semibold text-accent">+50 pts</span>
                  </div>
                  <div className="flex items-center justify-between py-2.5">
                    <span className="text-ink-muted">2nd reporter</span>
                    <span className="font-semibold text-ink">+30 pts</span>
                  </div>
                  <div className="flex items-center justify-between py-2.5">
                    <span className="text-ink-muted">3rd reporter</span>
                    <span className="font-semibold text-ink">+20 pts</span>
                  </div>
                </div>
              </div>

              <div className="border border-rule bg-surface p-5">
                <p className="font-mono text-xs font-semibold uppercase tracking-wider text-ink">
                  Before submitting
                </p>
                <p className="mt-2 text-xs leading-5 text-ink-muted">
                  Verify the college name, event title, and calendar date. Daily
                  submissions are capped per account to keep listings accurate.
                </p>
              </div>
            </aside>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default SubmitEvent;
