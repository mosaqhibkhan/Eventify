import { Link } from "react-router-dom";

function EventCard({ event, offersCount }) {
  const formattedDate = event.date ? String(event.date).slice(0, 10) : "TBD";

  const reporterLabel =
    typeof event.reporterCount === "number"
      ? `${event.reporterCount} ${event.reporterCount === 1 ? "REPORTER" : "REPORTERS"}`
      : null;

  return (
    <article className="group flex h-full flex-col bg-surface p-5 transition-colors hover:bg-surface-muted sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-wider text-ink-muted">
        <time dateTime={formattedDate}>{formattedDate}</time>
        {reporterLabel && <span>{reporterLabel}</span>}
      </div>

      <div className="mt-3.5">
        <h3 className="font-serif text-2xl leading-snug text-ink transition-colors group-hover:text-accent">
          <Link to={`/events/${event._id}`} className="focus:outline-none">
            {event.eventName}
          </Link>
        </h3>

        <p className="mt-1.5 text-sm leading-6 text-ink-muted">
          {event.collegeName}
        </p>
      </div>

      {event.itemsNeeded?.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-1.5">
          {event.itemsNeeded.slice(0, 3).map((item, index) => (
            <span
              key={`${item}-${index}`}
              className="rounded-[2px] border border-rule bg-paper px-2 py-0.5 font-mono text-[11px] text-ink-muted"
            >
              {item}
            </span>
          ))}

          {event.itemsNeeded.length > 3 && (
            <span className="rounded-[2px] border border-rule bg-paper px-2 py-0.5 font-mono text-[11px] text-ink-muted">
              +{event.itemsNeeded.length - 3} more
            </span>
          )}
        </div>
      )}

      {typeof offersCount === "number" && (
        <div className="mt-4 flex items-center justify-between border border-rule bg-paper px-3 py-2 font-mono text-xs">
          <span className="uppercase tracking-wider text-ink-muted">
            Offers
          </span>
          <span className="font-semibold tabular-nums text-accent">
            {offersCount}
          </span>
        </div>
      )}

      <div className="mt-auto pt-5">
        <div className="flex items-center justify-between border-t border-rule pt-4">
          <Link
            to={`/events/${event._id}`}
            className="inline-flex items-center gap-1.5 font-mono text-xs font-medium uppercase tracking-wider text-ink transition-colors group-hover:text-accent group-hover:underline"
          >
            <span>View Offers</span>
            <ArrowIcon />
          </Link>
        </div>
      </div>
    </article>
  );
}

function ArrowIcon() {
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
      <path d="M5 12h14" />
      <path d="m13 6 6 6-6 6" />
    </svg>
  );
}

export default EventCard;
