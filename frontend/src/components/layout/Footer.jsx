import { Link } from "react-router-dom";

function Footer() {
  return (
    <footer className="border-t border-rule bg-surface">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-5">
          {/* Colophon */}
          <div className="sm:col-span-2">
            <Link
              to="/"
              className="inline-flex items-center gap-2.5 text-ink"
            >
              <span
                aria-hidden="true"
                className="inline-block h-2.5 w-2.5 bg-accent"
              />
              <span className="font-mono text-sm font-semibold uppercase tracking-[0.22em]">
                EVENTIFY
              </span>
            </Link>

            <p className="mt-4 max-w-sm text-sm leading-6 text-ink-muted">
              A student-reported directory of upcoming campus events and local
              business sponsorships across college communities.
            </p>
          </div>

          {/* Directory */}
          <div>
            <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-ink">
              Directory
            </h3>

            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link
                  to="/"
                  className="text-ink-muted transition-colors hover:text-accent hover:underline"
                >
                  Events Home
                </Link>
              </li>
              <li>
                <Link
                  to="/leaderboard"
                  className="text-ink-muted transition-colors hover:text-accent hover:underline"
                >
                  Leaderboard
                </Link>
              </li>
              <li>
                <Link
                  to="/submit-event"
                  className="text-ink-muted transition-colors hover:text-accent hover:underline"
                >
                  Submit Event
                </Link>
              </li>
              <li>
                <Link
                  to="/submit-offer"
                  className="text-ink-muted transition-colors hover:text-accent hover:underline"
                >
                  Submit Offer
                </Link>
              </li>
            </ul>
          </div>

          {/* Account */}
          <div>
            <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-ink">
              Account
            </h3>

            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link
                  to="/login"
                  className="text-ink-muted transition-colors hover:text-accent hover:underline"
                >
                  Login
                </Link>
              </li>
              <li>
                <Link
                  to="/signup"
                  className="text-ink-muted transition-colors hover:text-accent hover:underline"
                >
                  Create Account
                </Link>
              </li>
              <li>
                <Link
                  to="/profile"
                  className="text-ink-muted transition-colors hover:text-accent hover:underline"
                >
                  Profile
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-ink">
              Legal
            </h3>

            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link
                  to="/terms"
                  className="text-ink-muted transition-colors hover:text-accent hover:underline"
                >
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link
                  to="/privacy"
                  className="text-ink-muted transition-colors hover:text-accent hover:underline"
                >
                  Privacy Policy
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-rule pt-6 font-mono text-xs text-ink-muted sm:flex-row sm:items-center">
          <p>© 2026 EVENTIFY CAMPUS BULLETIN</p>
          <div className="flex items-center gap-5">
            <Link to="/terms" className="hover:text-ink hover:underline">
              Terms
            </Link>
            <Link to="/privacy" className="hover:text-ink hover:underline">
              Privacy
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
