import { Route, Routes } from "react-router-dom";

import Home from "./pages/Home";
import EventDetails from "./pages/EventDetails";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import SubmitEvent from "./pages/SubmitEvent";
import SubmitOffer from "./pages/SubmitOffer";
import Leaderboard from "./pages/Leaderboard";
import Profile from "./pages/Profile";

function App() {
  return (
    <Routes>
      <Route
        path="/"
        element={<Home />}
      />

      <Route
        path="/events/:id"
        element={<EventDetails />}
      />

      <Route
        path="/login"
        element={<Login />}
      />

      <Route
        path="/signup"
        element={<Signup />}
      />

      <Route
        path="/submit-event"
        element={<SubmitEvent />}
      />

      <Route
        path="/submit-offer"
        element={<SubmitOffer />}
      />

      <Route
        path="/leaderboard"
        element={<Leaderboard />}
      />

      <Route
        path="/profile"
        element={<Profile />}
      />

      <Route
        path="*"
        element={
          <main className="flex min-h-screen items-center justify-center px-6 text-white">
            <div className="text-center">
              <p className="text-sm font-semibold uppercase tracking-[0.3em] text-purple-400">
                Eventify
              </p>

              <h1 className="mt-4 text-4xl font-bold">
                Page not found
              </h1>

              <p className="mt-4 text-zinc-400">
                The page you're looking for doesn't exist.
              </p>
            </div>
          </main>
        }
      />
    </Routes>
  );
}

export default App;