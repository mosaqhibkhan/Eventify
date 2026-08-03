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
      window.removeEventListener(
        "eventify-auth-change",
        syncAuth
      );
    };
  }, []);

  const handleLogout = () => {
    clearStoredUser();

    setUser(null);
    setMenuOpen(false);

    window.dispatchEvent(
      new Event("eventify-auth-change")
    );

    navigate("/");
  };

  const closeMenu = () => {
    setMenuOpen(false);
  };

  const isStudent = user?.role === "student";
  const isBusiness = user?.role === "business";

  return (
    <header className="sticky top-0 z-50 border-b border-white/[0.06] bg-[#09090b]/80 backdrop-blur-xl">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link
          to="/"
          onClick={closeMenu}
          className="group flex items-center gap-2.5"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-purple-500/25 bg-purple-500/10 transition group-hover:border-purple-400/40 group-hover:bg-purple-500/15">
            <span className="text-sm font-bold text-purple-300">
              E
            </span>
          </div>

          <span className="text-lg font-bold tracking-tight text-white">
            Eventify
          </span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-1 md:flex">
          <NavigationLink to="/">
            Home
          </NavigationLink>

          {isStudent && (
            <NavigationLink to="/submit-event">
              Submit Event
            </NavigationLink>
          )}

          {isBusiness && (
            <NavigationLink to="/submit-offer">
              Submit Offer
            </NavigationLink>
          )}

          <NavigationLink to="/leaderboard">
            Leaderboard
          </NavigationLink>

          {user && (
            <NavigationLink to="/profile">
              Profile
            </NavigationLink>
          )}
        </div>

        {/* Desktop Account Actions */}
        <div className="hidden items-center gap-3 md:flex">
          {!user ? (
            <>
              <Link
                to="/login"
                className="rounded-xl px-4 py-2 text-sm font-medium text-zinc-400 transition hover:bg-white/5 hover:text-white"
              >
                Login
              </Link>

              <Link
                to="/signup"
                className="rounded-xl bg-purple-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-purple-500"
              >
                Sign Up
              </Link>
            </>
          ) : (
            <>
              <div className="hidden text-right lg:block">
                <p className="max-w-[180px] truncate text-xs font-medium text-zinc-300">
                  {user.email}
                </p>

                <p className="mt-0.5 text-[11px] capitalize text-zinc-600">
                  {user.role} account
                </p>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                className="rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm font-medium text-zinc-300 transition hover:border-white/20 hover:bg-white/[0.08] hover:text-white"
              >
                Logout
              </button>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMenuOpen((current) => !current)}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-zinc-300 transition hover:bg-white/[0.08] hover:text-white md:hidden"
          aria-label="Toggle navigation"
          aria-expanded={menuOpen}
        >
          {menuOpen ? (
            <CloseIcon />
          ) : (
            <MenuIcon />
          )}
        </button>
      </nav>

      {/* Mobile Navigation */}
      <div
        className={`overflow-hidden border-t border-white/[0.06] transition-all duration-300 md:hidden ${
          menuOpen
            ? "max-h-[600px] opacity-100"
            : "max-h-0 border-transparent opacity-0"
        }`}
      >
        <div className="mx-auto max-w-7xl px-5 py-4 sm:px-6">
          {/* Logged-in user */}
          {user && (
            <div className="mb-4 rounded-2xl border border-white/10 bg-white/[0.035] px-4 py-3">
              <p className="truncate text-sm font-medium text-zinc-200">
                {user.email}
              </p>

              <p className="mt-1 text-xs capitalize text-zinc-600">
                {user.role} account
              </p>
            </div>
          )}

          <div className="space-y-1">
            <MobileNavigationLink
              to="/"
              onClick={closeMenu}
            >
              Home
            </MobileNavigationLink>

            {isStudent && (
              <MobileNavigationLink
                to="/submit-event"
                onClick={closeMenu}
              >
                Submit Event
              </MobileNavigationLink>
            )}

            {isBusiness && (
              <MobileNavigationLink
                to="/submit-offer"
                onClick={closeMenu}
              >
                Submit Offer
              </MobileNavigationLink>
            )}

            <MobileNavigationLink
              to="/leaderboard"
              onClick={closeMenu}
            >
              Leaderboard
            </MobileNavigationLink>

            {user && (
              <MobileNavigationLink
                to="/profile"
                onClick={closeMenu}
              >
                Profile
              </MobileNavigationLink>
            )}
          </div>

          {/* Mobile Account Actions */}
          <div className="mt-4 border-t border-white/[0.06] pt-4">
            {!user ? (
              <div className="grid grid-cols-2 gap-3">
                <Link
                  to="/login"
                  onClick={closeMenu}
                  className="rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-center text-sm font-medium text-zinc-300 transition hover:bg-white/[0.08] hover:text-white"
                >
                  Login
                </Link>

                <Link
                  to="/signup"
                  onClick={closeMenu}
                  className="rounded-xl bg-purple-600 px-4 py-3 text-center text-sm font-semibold text-white transition hover:bg-purple-500"
                >
                  Sign Up
                </Link>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleLogout}
                className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm font-medium text-zinc-300 transition hover:border-white/20 hover:bg-white/[0.08] hover:text-white"
              >
                Logout
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

function NavigationLink({ to, children }) {
  return (
    <NavLink
      to={to}
      end={to === "/"}
      className={({ isActive }) =>
        `relative rounded-xl px-3.5 py-2 text-sm font-medium transition ${
          isActive
            ? "bg-purple-500/10 text-purple-300"
            : "text-zinc-400 hover:bg-white/5 hover:text-white"
        }`
      }
    >
      {children}
    </NavLink>
  );
}

function MobileNavigationLink({
  to,
  children,
  onClick,
}) {
  return (
    <NavLink
      to={to}
      end={to === "/"}
      onClick={onClick}
      className={({ isActive }) =>
        `block rounded-xl px-4 py-3 text-sm font-medium transition ${
          isActive
            ? "bg-purple-500/10 text-purple-300"
            : "text-zinc-400 hover:bg-white/5 hover:text-white"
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
      strokeWidth="1.8"
      strokeLinecap="round"
      className="h-5 w-5"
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
      strokeWidth="1.8"
      strokeLinecap="round"
      className="h-5 w-5"
    >
      <path d="M6 6l12 12" />
      <path d="M18 6 6 18" />
    </svg>
  );
}

export default Navbar;