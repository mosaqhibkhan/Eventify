const express = require("express");

const auth = require("../controllers/auth.controller");
const events = require("../controllers/events.controller");
const offers = require("../controllers/offers.controller");
const profile = require("../controllers/profile.controller");
const { requireAuth, requireRole } = require("../middleware/auth");

// Paths are unchanged from the original API, except GET /profile/:email, which
// is replaced by GET /profile/me, and the new GET /events/:id.
function createRouter(limiters) {
  const router = express.Router();

  router.get("/", (req, res) => {
    res.send("Eventify backend running");
  });

  // Authentication
  router.post("/signup", limiters.signup, auth.signup);
  router.post("/login", limiters.login, auth.login);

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
