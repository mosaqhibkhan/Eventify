import { Link } from "react-router-dom";

function EventCard({ event, trending = false, offersCount }) {
  const formattedDate = event.date
    ? new Date(event.date).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "Date not available";

  return (
    <article className="group flex h-full flex-col rounded-2xl border border-white/10 bg-white/[0.035] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-purple-500/30 hover:bg-white/[0.055]">
      <div className="flex items-start justify-between gap-4">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-purple-500/20 bg-purple-500/10 text-lg font-bold text-purple-400">
          {event.eventName?.charAt(0)?.toUpperCase() || "E"}
        </div>

        {trending && (
          <span className="rounded-full border border-purple-500/20 bg-purple-500/10 px-3 py-1 text-xs font-medium text-purple-300">
            Trending
          </span>
        )}
      </div>

      <div className="mt-5">
        <h3 className="text-xl font-semibold text-white transition-colors group-hover:text-purple-300">
          {event.eventName}
        </h3>

        <p className="mt-2 text-sm leading-6 text-zinc-400">
          {event.collegeName}
        </p>
      </div>

      <div className="mt-5 space-y-3">
        <div className="flex items-center gap-3 text-sm text-zinc-400">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/5 text-purple-300">
            D
          </span>

          <span>{formattedDate}</span>
        </div>

        {event.itemsNeeded?.length > 0 && (
          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-wider text-zinc-500">
              Event needs
            </p>

            <div className="flex flex-wrap gap-2">
              {event.itemsNeeded.slice(0, 3).map((item, index) => (
                <span
                  key={`${item}-${index}`}
                  className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-zinc-300"
                >
                  {item}
                </span>
              ))}

              {event.itemsNeeded.length > 3 && (
                <span className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-zinc-400">
                  +{event.itemsNeeded.length - 3} more
                </span>
              )}
            </div>
          </div>
        )}

        {typeof offersCount === "number" && (
          <div className="flex items-center justify-between rounded-xl border border-white/10 bg-black/20 px-4 py-3">
            <span className="text-sm text-zinc-400">Business offers</span>

            <span className="text-sm font-semibold text-purple-300">
              {offersCount}
            </span>
          </div>
        )}
      </div>

      <div className="mt-auto pt-6">
        <Link
          to={`/events/${event._id}`}
          className="flex w-full items-center justify-center rounded-xl bg-purple-600 px-4 py-3 text-sm font-semibold text-white transition duration-200 hover:bg-purple-500"
        >
          View Offers
        </Link>
      </div>
    </article>
  );
}

export default EventCard;