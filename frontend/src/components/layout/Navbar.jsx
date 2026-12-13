import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";

import {
  clearStoredUser,
  getStoredUser,
} from "../../utils/auth";

function Navbar() {
  const navigate = useNavigate();

  const [user, setUser] = useState(() => getStoredUser());
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const syncAuth = () => {
      setUser(getStoredUser());
    };

    window.addEventListener("storage", syncAuth);
    window.addEventListener("eventify-auth-change", syncAuth);

    return () => {
      window.removeEventListener("storage", syncAuth);
      window.removeEventListener("eventify-auth-change", syncAuth);
    };
  }, []);

  const handleLogout = () => {
    clearStoredUser();
    setUser(null);
    setMenuOpen(false);
    window.dispatchEvent(new Event("eventify-auth-change"));
    navigate("/");
  };

  const closeMenu = () => {
    setMenuOpen(false);
  };

  const isStudent = user?.role === "student";
  const isBusiness = user?.role === "business";

  return (
    <header className="sticky top-0 z-50 border-b border-rule bg-paper">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Masthead Wordmark */}
        <Link
          to="/"
          onClick={closeMenu}
          className="flex shrink-0 items-center gap-2.5 text-ink"
        >
          <span
            aria-hidden="true"
            className="inline-block h-2.5 w-2.5 bg-accent"
          />
          <span className="font-mono text-sm font-semibold uppercase tracking-[0.22em]">
            EVENTIFY
          </span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-6 md:flex">
          <NavigationLink to="/">Home</NavigationLink>

          {isStudent && (
            <NavigationLink to="/submit-event">Submit Event</NavigationLink>
          )}

          {isBusiness && (
            <NavigationLink to="/submit-offer">Submit Offer</NavigationLink>
          )}

          <NavigationLink to="/leaderboard">Leaderboard</NavigationLink>

          {user && <NavigationLink to="/profile">Profile</NavigationLink>}
        </div>

        {/* Desktop Account Actions */}
        <div className="hidden items-center gap-3 md:flex">
          {!user ? (
            <>
              <Link
                to="/login"
                className="px-3 py-2 font-mono text-xs uppercase tracking-wider text-ink-muted transition-colors hover:text-ink"
              >
                Login
              </Link>

              <Link
                to="/signup"
                className="rounded-[2px] border border-accent bg-accent px-4 py-2 font-mono text-xs font-semibold uppercase tracking-wider text-paper transition-colors hover:border-accent-hover hover:bg-accent-hover"
              >
                Sign Up
              </Link>
            </>
          ) : (
            <>
              <div className="hidden items-center gap-2 lg:flex">
                <span className="max-w-[175px] truncate font-mono text-xs text-ink-muted">
                  {user.email}
                </span>
                <span className="rounded-[2px] border border-rule bg-surface px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-ink">
                  {user.role}
                </span>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                className="rounded-[2px] border border-rule bg-surface px-3.5 py-1.5 font-mono text-xs uppercase tracking-wider text-ink transition-colors hover:border-rule-hover hover:bg-surface-muted"
              >
                Logout
              </button>
            </>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          onClick={() => setMenuOpen((current) => !current)}
          className="flex h-9 w-9 items-center justify-center rounded-[2px] border border-rule bg-surface text-ink transition-colors hover:border-rule-hover md:hidden"
          aria-label="Toggle navigation"
          aria-expanded={menuOpen}
        >
          {menuOpen ? <CloseIcon /> : <MenuIcon />}
        </button>
      </nav>

      {/* Mobile Navigation */}
      {menuOpen && (
        <div className="border-t border-rule bg-surface md:hidden">
          <div className="mx-auto max-w-6xl space-y-4 px-4 py-4 sm:px-6">
            {user && (
              <div className="flex items-center justify-between gap-2 border border-rule bg-paper px-3 py-2.5">
                <span className="min-w-0 truncate font-mono text-xs text-ink">
                  {user.email}
                </span>
                <span className="shrink-0 rounded-[2px] border border-rule bg-surface px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-ink-muted">
                  {user.role}
                </span>
              </div>
            )}

            <div className="flex flex-col divide-y divide-rule border border-rule bg-paper">
              <MobileNavigationLink to="/" onClick={closeMenu}>
                Home
              </MobileNavigationLink>

              {isStudent && (
                <MobileNavigationLink to="/submit-event" onClick={closeMenu}>
                  Submit Event
                </MobileNavigationLink>
              )}

              {isBusiness && (
                <MobileNavigationLink to="/submit-offer" onClick={closeMenu}>
                  Submit Offer
                </MobileNavigationLink>
              )}

              <MobileNavigationLink to="/leaderboard" onClick={closeMenu}>
                Leaderboard
              </MobileNavigationLink>

              {user && (
                <MobileNavigationLink to="/profile" onClick={closeMenu}>
                  Profile
                </MobileNavigationLink>
              )}
            </div>

            {!user ? (
              <div className="grid grid-cols-2 gap-3">
                <Link
                  to="/login"
                  onClick={closeMenu}
                  className="rounded-[2px] border border-rule bg-paper px-4 py-2.5 text-center font-mono text-xs uppercase tracking-wider text-ink transition-colors hover:border-rule-hover"
                >
                  Login
                </Link>

                <Link
                  to="/signup"
                  onClick={closeMenu}
                  className="rounded-[2px] border border-accent bg-accent px-4 py-2.5 text-center font-mono text-xs font-semibold uppercase tracking-wider text-paper transition-colors hover:border-accent-hover hover:bg-accent-hover"
                >
                  Sign Up
                </Link>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleLogout}
                className="w-full rounded-[2px] border border-rule bg-paper px-4 py-2.5 font-mono text-xs uppercase tracking-wider text-ink transition-colors hover:border-rule-hover"
              >
                Logout
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

function NavigationLink({ to, children }) {
  return (
    <NavLink
      to={to}
      end={to === "/"}
      className={({ isActive }) =>
        `py-1 text-sm font-medium transition-colors ${
          isActive
            ? "text-accent underline decoration-2 underline-offset-8"
            : "text-ink-muted hover:text-ink"
        }`
      }
    >
      {children}
    </NavLink>
  );
}

function MobileNavigationLink({ to, children, onClick }) {
  return (
    <NavLink
      to={to}
      end={to === "/"}
      onClick={onClick}
      className={({ isActive }) =>
        `block px-3.5 py-2.5 text-sm font-medium transition-colors ${
          isActive
            ? "bg-surface-muted text-accent"
            : "text-ink hover:bg-surface-muted"
        }`
      }
    >
      {children}
    </NavLink>
  );
}

function MenuIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="square"
      className="h-4 w-4"
      aria-hidden="true"
    >
      <path d="M4 7h16" />
      <path d="M4 12h16" />
      <path d="M4 17h16" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="square"
      className="h-4 w-4"
      aria-hidden="true"
    >
      <path d="M6 6l12 12" />
      <path d="M18 6 6 18" />
    </svg>
  );
}

export default Navbar;
