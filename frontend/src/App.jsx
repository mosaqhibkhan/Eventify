import { Link, Route, Routes } from "react-router-dom";

import Navbar from "./components/layout/Navbar";
import Footer from "./components/layout/Footer";
import Home from "./pages/Home";
import EventDetails from "./pages/EventDetails";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import SubmitEvent from "./pages/SubmitEvent";
import SubmitOffer from "./pages/SubmitOffer";
import Leaderboard from "./pages/Leaderboard";
import Profile from "./pages/Profile";
import Terms from "./pages/Terms";
import Privacy from "./pages/Privacy";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/events/:id" element={<EventDetails />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/submit-event" element={<SubmitEvent />} />
      <Route path="/submit-offer" element={<SubmitOffer />} />
      <Route path="/leaderboard" element={<Leaderboard />} />
      <Route path="/profile" element={<Profile />} />
      <Route path="/terms" element={<Terms />} />
      <Route path="/privacy" element={<Privacy />} />

      <Route
        path="*"
        element={
          <div className="flex min-h-screen flex-col bg-paper text-ink">
            <Navbar />
            <main className="mx-auto flex w-full max-w-3xl flex-1 items-center justify-center px-4 py-16 sm:px-6">
              <div className="w-full border border-rule bg-surface p-8 text-center sm:p-12">
                <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">
                  Error 404
                </p>
                <h1 className="mt-3 font-serif text-4xl text-ink">
                  Page not found
                </h1>
                <p className="mt-3 text-sm text-ink-muted">
                  The page you requested is not in this edition of Eventify.
                </p>
                <Link
                  to="/"
                  className="mt-6 inline-block rounded-[2px] border border-ink bg-ink px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-paper transition-colors hover:border-accent hover:bg-accent"
                >
                  Return to Bulletin
                </Link>
              </div>
            </main>
            <Footer />
          </div>
        }
      />
    </Routes>
  );
}

export default App;
