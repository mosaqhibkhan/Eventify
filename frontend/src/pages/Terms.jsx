import { Link } from "react-router-dom";

import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";

function Terms() {
  return (
    <div className="min-h-screen bg-paper text-ink">
      <Navbar />

      <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="border-b border-rule pb-8">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">
            Publication Rules
          </p>
          <h1 className="mt-3 font-serif text-4xl leading-tight text-ink sm:text-5xl">
            Terms of Service
          </h1>
          <p className="mt-3 font-mono text-xs text-ink-muted">
            EFFECTIVE DATE: 2026-01-01 · APPLIES TO STUDENT AND BUSINESS ACCOUNTS
          </p>
        </div>

        <div className="divide-y divide-rule border-b border-rule">
          <section className="py-7">
            <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-ink">
              01. Platform Purpose
            </h2>
            <p className="mt-3 text-sm leading-7 text-ink-muted">
              Eventify publishes upcoming college events reported by registered
              students alongside relevant offers submitted by registered
              businesses. Account roles are assigned at registration and enforced
              by the API on every write request.
            </p>
          </section>

          <section className="py-7">
            <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-ink">
              02. Crowd-Reporting and Reward Points
            </h2>
            <p className="mt-3 text-sm leading-7 text-ink-muted">
              Duplicate reports for the same normalized college name, event
              name, and UTC calendar date are merged into a single event record.
              The first three distinct student reporters receive 50, 30, and 20
              points respectively. Later reporters for the same event receive 0
              points. Daily report submissions are capped per student account to
              prevent automated or low-effort point farming.
            </p>
          </section>

          <section className="py-7">
            <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-ink">
              03. Business Offers
            </h2>
            <p className="mt-3 text-sm leading-7 text-ink-muted">
              Business accounts may submit offers tied to upcoming events.
              Businesses are solely responsible for honoring the discounts,
              materials, or services described in their submissions.
            </p>
          </section>

          <section className="py-7">
            <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-ink">
              04. Account Sessions and Revocation
            </h2>
            <p className="mt-3 text-sm leading-7 text-ink-muted">
              You are responsible for keeping your login credentials
              confidential. If you suspect unauthorized access, use the
              &ldquo;Log out of all devices&rdquo; control on your Profile page
              to immediately invalidate all previously issued access tokens.
            </p>
          </section>
        </div>

        <div className="mt-8 flex items-center justify-between font-mono text-xs text-ink-muted">
          <Link to="/privacy" className="hover:text-accent hover:underline">
            Read Privacy Policy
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

export default Terms;
