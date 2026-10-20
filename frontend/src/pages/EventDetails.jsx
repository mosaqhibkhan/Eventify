import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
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

        // Fetch only this event instead of downloading every event
        const response = await fetch(
          `${API_URL}/events/${encodeURIComponent(id)}`
        );

        // 400 = malformed id, 404 = no such event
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

  const formattedDate = event?.date
    ? new Date(event.date).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "";

  return (
    <div className="min-h-screen text-white">
      <Navbar />

      <main>
        {/* Page Header */}
        <section className="border-b border-white/5">
          <div className="mx-auto max-w-7xl px-5 py-10 sm:px-6 lg:px-8">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-sm font-medium text-zinc-400 transition hover:text-purple-400"
            >
              <span aria-hidden="true">←</span>
              Back to events
            </Link>

            <div className="mt-8">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-purple-400">
                Event details
              </p>

              <h1 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
                Event offers
              </h1>

              <p className="mt-4 max-w-2xl text-sm leading-7 text-zinc-400 sm:text-base">
                View event information and discover offers submitted by
                businesses for this campus event.
              </p>
            </div>
          </div>
        </section>

        {/* Event Information */}
        <section className="py-12">
          <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
            {eventLoading ? (
              <EventInfoSkeleton />
            ) : eventError ? (
              <MessageCard
                title="Event unavailable"
                message={eventError}
              />
            ) : event ? (
              <div className="relative overflow-hidden rounded-3xl border border-purple-500/20 bg-purple-500/[0.06] p-6 sm:p-8 lg:p-10">
                <div className="pointer-events-none absolute right-0 top-0 h-64 w-64 rounded-full bg-purple-600/10 blur-[90px]" />

                <div className="relative">
                  <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-start">
                    <div className="max-w-3xl">
                      <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl border border-purple-500/20 bg-purple-500/10 text-xl font-bold text-purple-300">
                        {event.eventName?.charAt(0)?.toUpperCase() || "E"}
                      </div>

                      <h2 className="text-2xl font-bold text-white sm:text-3xl">
                        {event.eventName}
                      </h2>

                      <p className="mt-3 text-base leading-7 text-zinc-400">
                        {event.collegeName}
                      </p>
                    </div>

                    <div className="shrink-0 rounded-2xl border border-white/10 bg-black/20 px-5 py-4">
                      <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">
                        Event date
                      </p>

                      <p className="mt-2 font-semibold text-zinc-200">
                        {formattedDate}
                      </p>
                    </div>
                  </div>

                  {event.itemsNeeded?.length > 0 && (
                    <div className="mt-8 border-t border-white/10 pt-7">
                      <p className="text-xs font-semibold uppercase tracking-[0.15em] text-zinc-500">
                        Event needs
                      </p>

                      <div className="mt-3 flex flex-wrap gap-2">
                        {event.itemsNeeded.map((item, index) => (
                          <span
                            key={`${item}-${index}`}
                            className="rounded-lg border border-white/10 bg-white/[0.05] px-3 py-1.5 text-sm text-zinc-300"
                          >
                            {item}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ) : null}
          </div>
        </section>

        {/* Offers */}
        <section className="border-t border-white/5 bg-black/10 py-16">
          <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
            <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-purple-400">
                  Business offers
                </p>

                <h2 className="mt-2 text-3xl font-bold tracking-tight text-white">
                  Offers for this event
                </h2>

                <p className="mt-3 max-w-2xl text-sm leading-7 text-zinc-400 sm:text-base">
                  Explore offers submitted by businesses interested in
                  supporting or serving this event.
                </p>
              </div>

              {!offersLoading && !offersError && (
                <p className="text-sm text-zinc-500">
                  {offers.length} {offers.length === 1 ? "offer" : "offers"}
                </p>
              )}
            </div>

            {offersLoading ? (
              <OfferGridSkeleton />
            ) : offersError ? (
              <MessageCard
                title="Offers unavailable"
                message={offersError}
              />
            ) : offers.length === 0 ? (
              <MessageCard
                title="No offers yet"
                message="No businesses have submitted an offer for this event yet."
              />
            ) : (
              <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {offers.map((offer, index) => (
                  <OfferCard
                    key={offer._id || `${offer.businessName}-${index}`}
                    offer={offer}
                  />
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Business CTA */}
        <section className="py-16">
          <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
            <div className="flex flex-col items-start justify-between gap-6 rounded-3xl border border-white/10 bg-white/[0.03] p-7 sm:p-9 md:flex-row md:items-center">
              <div>
                <p className="text-sm font-semibold text-purple-400">
                  For businesses
                </p>

                <h2 className="mt-2 text-2xl font-bold text-white">
                  Want to contribute an offer?
                </h2>

                <p className="mt-3 max-w-2xl text-sm leading-7 text-zinc-400">
                  Connect with students attending campus events by submitting a
                  relevant business offer.
                </p>
              </div>

              <Link
                to="/submit-offer"
                className="shrink-0 rounded-xl bg-purple-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-purple-500"
              >
                Submit an Offer
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

function OfferCard({ offer }) {
  return (
    <article className="group flex h-full flex-col rounded-2xl border border-white/10 bg-white/[0.035] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-purple-500/30 hover:bg-white/[0.055]">
      <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-purple-500/20 bg-purple-500/10 text-lg font-bold text-purple-300">
        {offer.businessName?.charAt(0)?.toUpperCase() || "B"}
      </div>

      <div className="mt-5">
        <p className="text-xs font-semibold uppercase tracking-[0.15em] text-purple-400">
          Business offer
        </p>

        <h3 className="mt-2 text-xl font-semibold text-white transition group-hover:text-purple-300">
          {offer.businessName}
        </h3>

        <p className="mt-4 text-sm leading-7 text-zinc-400">
          {offer.offerDetails}
        </p>
      </div>

      <div className="mt-auto pt-6">
        <div className="border-t border-white/10 pt-4">
          <p className="text-xs text-zinc-500">
            Submitted for this Eventify event
          </p>
        </div>
      </div>
    </article>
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

function EventInfoSkeleton() {
  return (
    <div className="h-64 animate-pulse rounded-3xl border border-white/10 bg-white/[0.03]" />
  );
}

function OfferGridSkeleton() {
  return (
    <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 3 }).map((_, index) => (
        <div
          key={index}
          className="h-64 animate-pulse rounded-2xl border border-white/10 bg-white/[0.03]"
        />
      ))}
    </div>
  );
}

export default EventDetails;