import { Link } from "react-router-dom";

import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";

function Privacy() {
  return (
    <div className="min-h-screen bg-paper text-ink">
      <Navbar />

      <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="border-b border-rule pb-8">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">
            Data Handling
          </p>
          <h1 className="mt-3 font-serif text-4xl leading-tight text-ink sm:text-5xl">
            Privacy Policy
          </h1>
          <p className="mt-3 font-mono text-xs text-ink-muted">
            EFFECTIVE DATE: 2026-01-01 · MINIMAL DATA COLLECTION
          </p>
        </div>

        <div className="divide-y divide-rule border-b border-rule">
          <section className="py-7">
            <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-ink">
              01. Information We Store
            </h2>
            <p className="mt-3 text-sm leading-7 text-ink-muted">
              Eventify stores your normalized email address, your account role
              (student or business), a bcrypt hash of your password, and a
              token version counter used for session revocation. Event reports
              and business offers are linked to your internal account identifier.
            </p>
          </section>

          <section className="py-7">
            <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-ink">
              02. Public Listings and Masked Leaderboard Names
            </h2>
            <p className="mt-3 text-sm leading-7 text-ink-muted">
              Email addresses are never exposed in public event listings, event
              details, business offer feeds, or leaderboard responses. Public
              leaderboard rows display only masked prefixes (such as{" "}
              <span className="font-mono text-ink">aa***</span>) alongside
              earned points.
            </p>
          </section>

          <section className="py-7">
            <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-ink">
              03. Browser Session Storage
            </h2>
            <p className="mt-3 text-sm leading-7 text-ink-muted">
              Authentication uses signed JSON Web Tokens stored in browser{" "}
              <span className="font-mono text-ink">sessionStorage</span> rather
              than persistent tracking cookies. Tokens expire automatically and
              are cleared when you close the tab, click Logout, or revoke all
              devices from your Profile page.
            </p>
          </section>

          <section className="py-7">
            <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-ink">
              04. Profile Access
            </h2>
            <p className="mt-3 text-sm leading-7 text-ink-muted">
              Profile details are served exclusively to the authenticated owner
              of the verified token via{" "}
              <span className="font-mono text-ink">/profile/me</span>. Other
              users cannot query your full email address or private contribution
              history.
            </p>
          </section>
        </div>

        <div className="mt-8 flex items-center justify-between font-mono text-xs text-ink-muted">
          <Link to="/terms" className="hover:text-accent hover:underline">
            Read Terms of Service
          </Link>
          <Link to="/" className="hover:text-ink hover:underline">
            Return to Bulletin
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default Privacy;
