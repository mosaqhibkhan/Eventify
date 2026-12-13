const express = require("express");
const mongoose = require("mongoose");

const auth = require("../controllers/auth.controller");
const events = require("../controllers/events.controller");
const offers = require("../controllers/offers.controller");
const profile = require("../controllers/profile.controller");
const { requireAuth, requireRole } = require("../middleware/auth");

// Paths are unchanged from the original API, except GET /profile/:email, which
// is replaced by GET /profile/me, and the new GET /events/:id.
function createRouter(limiters) {
  const router = express.Router();

  router.get("/", (_req, res) => {
    res.send("Eventify backend running");
  });

  router.get("/health", (_req, res) => {
    if (mongoose.connection.readyState === 1) {
      return res.status(200).json({ status: "ok", db: "connected" });
    }

    return res.status(503).json({ status: "degraded", db: "disconnected" });
  });

  // Authentication
  router.post("/signup", limiters.signup, auth.signup);
  router.post("/login", limiters.login, auth.login);
  router.post("/logout-all", requireAuth, auth.logoutAll);

  // Events (public reads)
  router.get("/events", events.listEvents);
  router.get("/events/:id", events.getEvent);
  router.get("/trending", events.trending);
  router.get("/event-leaderboard", events.eventLeaderboard);

  // Offers (public reads)
  router.get("/offers/:eventId", offers.listOffersForEvent);

  // Protected writes
  router.post("/add-event", requireAuth, requireRole("student"), events.reportEvent);
  router.post("/add-offer", requireAuth, requireRole("business"), offers.addOffer);

  // Profile of the logged-in account
  router.get("/profile/me", requireAuth, profile.getMyProfile);

  return router;
}

module.exports = { createRouter };
