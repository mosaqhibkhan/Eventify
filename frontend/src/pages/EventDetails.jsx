import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import {
  EventDetailsSkeleton,
  OffersLedgerSkeleton,
} from "../components/ui/Skeleton";
import API_URL from "../services/api";

function EventDetails() {
  const { id } = useParams();

  const [event, setEvent] = useState(null);
  const [offers, setOffers] = useState([]);

  const [eventLoading, setEventLoading] = useState(true);
  const [offersLoading, setOffersLoading] = useState(true);

  const [eventError, setEventError] = useState("");
  const [offersError, setOffersError] = useState("");

  useEffect(() => {
    const loadEvent = async () => {
      try {
        setEventLoading(true);
        setEventError("");

        const response = await fetch(
          `${API_URL}/events/${encodeURIComponent(id)}`
        );

        if (response.status === 404 || response.status === 400) {
          setEventError("The requested event could not be found.");
          return;
        }

        if (!response.ok) {
          throw new Error("Unable to load event.");
        }

        setEvent(await response.json());
      } catch (error) {
        console.error("Error loading event:", error);
        setEventError(
          "We couldn't load this event right now. Please try again shortly."
        );
      } finally {
        setEventLoading(false);
      }
    };

    loadEvent();
  }, [id]);

  useEffect(() => {
    const loadOffers = async () => {
      try {
        setOffersLoading(true);
        setOffersError("");

        const response = await fetch(`${API_URL}/offers/${id}`);

        if (!response.ok) {
          throw new Error("Unable to load offers.");
        }

        const data = await response.json();
        setOffers(data);
      } catch (error) {
        console.error("Error loading offers:", error);
        setOffersError(
          "We couldn't load the offers for this event right now."
        );
      } finally {
        setOffersLoading(false);
      }
    };

    if (id) {
      loadOffers();
    }
  }, [id]);

  const formattedDate = event?.date ? String(event.date).slice(0, 10) : "";

  return (
    <div className="min-h-screen bg-paper text-ink">
      <Navbar />

      <main>
        {/* Newspaper Masthead Header */}
        <section className="border-b border-rule bg-paper">
          <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
            <Link
              to="/"
              className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-ink-muted transition-colors hover:text-accent hover:underline"
            >
              <BackArrowIcon />
              <span>Back to events</span>
            </Link>

            {eventLoading ? (
              <div className="mt-6">
                <EventDetailsSkeleton />
              </div>
            ) : eventError ? (
              <div className="mt-6">
                <MessageCard title="Event unavailable" message={eventError} />
              </div>
            ) : event ? (
              <div className="mt-6">
                <div className="flex flex-wrap items-center gap-3 font-mono text-xs uppercase tracking-wider text-ink-muted">
                  <span className="text-accent">Campus Dispatch</span>
                  <span aria-hidden="true">/</span>
                  <time dateTime={formattedDate}>{formattedDate}</time>
                  {typeof event.reporterCount === "number" && (
                    <>
                      <span aria-hidden="true">/</span>
                      <span>
                        {event.reporterCount}{" "}
                        {event.reporterCount === 1 ? "reporter" : "reporters"}
                      </span>
                    </>
                  )}
                </div>

                <h1 className="mt-3 font-serif text-4xl leading-tight text-ink sm:text-5xl">
                  {event.eventName}
                </h1>

                <p className="mt-2 text-base text-ink-muted sm:text-lg">
                  {event.collegeName}
                </p>
              </div>
            ) : null}
          </div>
        </section>

        {/* Two-Column Details & Offers Ledger */}
        <section className="py-10 sm:py-14">
          <div className="mx-auto grid max-w-6xl gap-8 px-4 sm:px-6 lg:grid-cols-[300px_1fr] lg:px-8">
            {/* Left Column: Event Needs & Business Action */}
            <aside className="space-y-6">
              <div className="border border-rule bg-surface p-5">
                <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-ink">
                  Items Needed
                </p>

                {eventLoading ? (
                  <div className="mt-4 space-y-2.5">
                    <div className="h-4 w-3/4 animate-pulse rounded-[2px] bg-skeleton" />
                    <div className="h-4 w-2/3 animate-pulse rounded-[2px] bg-skeleton" />
                    <div className="h-4 w-1/2 animate-pulse rounded-[2px] bg-skeleton" />
                  </div>
                ) : event?.itemsNeeded?.length > 0 ? (
                  <ul className="mt-4 divide-y divide-rule border-t border-rule">
                    {event.itemsNeeded.map((item, index) => (
                      <li
                        key={`${item}-${index}`}
                        className="flex items-baseline gap-2.5 py-2.5 text-sm text-ink"
                      >
                        <span
                          aria-hidden="true"
                          className="font-mono text-xs text-accent"
                        >
                          -
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-3 text-sm text-ink-muted">
                    No specific requirements listed yet.
                  </p>
                )}
              </div>

              <div className="border border-rule bg-surface p-5">
                <p className="font-mono text-xs uppercase tracking-[0.16em] text-accent">
                  For Businesses
                </p>
                <h2 className="mt-2 font-serif text-2xl text-ink">
                  Want to sponsor this event?
                </h2>
                <p className="mt-2 text-sm leading-6 text-ink-muted">
                  Submit a discount, food stall, or supply offer tied directly to
                  this event listing.
                </p>
                <Link
                  to="/submit-offer"
                  className="mt-5 inline-block rounded-[2px] border border-accent bg-accent px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-paper transition-colors hover:border-accent-hover hover:bg-accent-hover"
                >
                  Submit an Offer
                </Link>
              </div>
            </aside>

            {/* Right Column: Business Offers Ledger */}
            <div>
              <div className="mb-5 flex flex-col justify-between gap-2 border-b border-rule pb-4 sm:flex-row sm:items-end">
                <div>
                  <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">
                    Business Ledger
                  </p>
                  <h2 className="mt-1 font-serif text-3xl text-ink">
                    Offers for this event
                  </h2>
                </div>

                {!offersLoading && !offersError && (
                  <p className="font-mono text-xs uppercase tracking-wider tabular-nums text-ink-muted">
                    {offers.length} {offers.length === 1 ? "offer" : "offers"}
                  </p>
                )}
              </div>

              {offersLoading ? (
                <OffersLedgerSkeleton />
              ) : offersError ? (
                <MessageCard title="Offers unavailable" message={offersError} />
              ) : offers.length === 0 ? (
                <MessageCard
                  title="No offers yet"
                  message="No businesses have submitted an offer for this event yet."
                />
              ) : (
                <div className="divide-y divide-rule border border-rule bg-surface">
                  {offers.map((offer, index) => (
                    <article
                      key={offer._id || `${offer.businessName}-${index}`}
                      className="p-5 sm:p-6"
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <div className="flex items-baseline gap-3">
                          <span className="font-mono text-xs font-semibold tabular-nums text-accent">
                            {String(index + 1).padStart(2, "0")}
                          </span>
                          <h3 className="font-serif text-2xl text-ink">
                            {offer.businessName}
                          </h3>
                        </div>

                        {offer.createdAt && (
                          <span className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                            {String(offer.createdAt).slice(0, 10)}
                          </span>
                        )}
                      </div>

                      <p className="mt-3 pl-7 text-sm leading-6 text-ink-muted">
                        {offer.offerDetails}
                      </p>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

function BackArrowIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="square"
      className="h-3.5 w-3.5"
      aria-hidden="true"
    >
      <path d="M19 12H5" />
      <path d="m11 18-6-6 6-6" />
    </svg>
  );
}

function MessageCard({ title, message }) {
  return (
    <div className="border border-rule bg-surface px-6 py-10 text-center">
      <h3 className="font-serif text-2xl text-ink">{title}</h3>
      <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-ink-muted">
        {message}
      </p>
    </div>
  );
}

export default EventDetails;
