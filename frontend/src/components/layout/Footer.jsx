import { Link } from "react-router-dom";

function Footer() {
  return (
    <footer className="border-t border-white/10 bg-black/20">
      <div className="mx-auto max-w-7xl px-5 py-12 sm:px-6 lg:px-8">

        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">

          {/* Brand */}
          <div className="sm:col-span-2">
            <Link to="/" className="inline-flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-600 font-bold text-white">
                E
              </div>

              <span className="text-xl font-bold text-white">
                Event
                <span className="text-purple-400">ify</span>
              </span>
            </Link>

            <p className="mt-5 max-w-md text-sm leading-7 text-zinc-400">
              A student-driven platform for discovering college events,
              sharing campus opportunities, and connecting businesses with
              active college communities.
            </p>
          </div>

          {/* Explore */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-zinc-200">
              Explore
            </h3>

            <div className="mt-5 flex flex-col gap-3">
              <Link
                to="/"
                className="text-sm text-zinc-400 transition hover:text-purple-400"
              >
                Home
              </Link>

              <Link
                to="/submit-event"
                className="text-sm text-zinc-400 transition hover:text-purple-400"
              >
                Submit Event
              </Link>

              <Link
                to="/leaderboard"
                className="text-sm text-zinc-400 transition hover:text-purple-400"
              >
                Leaderboard
              </Link>
            </div>
          </div>

          {/* Account */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-zinc-200">
              Account
            </h3>

            <div className="mt-5 flex flex-col gap-3">
              <Link
                to="/login"
                className="text-sm text-zinc-400 transition hover:text-purple-400"
              >
                Login
              </Link>

              <Link
                to="/signup"
                className="text-sm text-zinc-400 transition hover:text-purple-400"
              >
                Create Account
              </Link>

              <Link
                to="/profile"
                className="text-sm text-zinc-400 transition hover:text-purple-400"
              >
                Profile
              </Link>
            </div>
          </div>

        </div>

        <div className="mt-10 border-t border-white/10 pt-6">
          <p className="text-center text-sm text-zinc-500 sm:text-left">
            © 2026 Eventify. All rights reserved.
          </p>
        </div>

      </div>
    </footer>
  );
}

export default Footer;