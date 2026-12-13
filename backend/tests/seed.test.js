const { describe, it, before, after, beforeEach } = require("node:test");
const assert = require("node:assert/strict");
const bcrypt = require("bcrypt");

const Event = require("../models/Event");
const Offer = require("../models/offer");
const User = require("../models/user");
const {
  seedDatabase,
  DEMO_PASSWORD,
  DEMO_STUDENTS,
  DEMO_BUSINESSES,
} = require("../scripts/seed");
const {
  startDatabase,
  stopDatabase,
  clearDatabase,
  startServer,
  futureDate,
} = require("./helpers");

describe("demo seed script", () => {
  let api;

  before(async () => {
    await startDatabase();
    api = await startServer();
  });

  after(async () => {
    await api.close();
    await stopDatabase();
  });

  beforeEach(clearDatabase);

  it("is idempotent, preserves existing data, and populates pagination, trending and leaderboard", async () => {
    const existingUser = await User.create({
      email: "real.user@college.edu",
      password: await bcrypt.hash("RealPass123", 10),
      role: "student",
    });

    const existingEvent = await Event.create({
      collegeName: "Existing Institute",
      eventName: "Existing Summit",
      collegeKey: "existing institute",
      eventKey: "existing summit",
      date: new Date(`${futureDate(60)}T00:00:00.000Z`),
      itemsNeeded: ["Projector"],
      createdBy: existingUser._id,
      submissions: [{ user: existingUser._id }],
    });

    const fixedNow = new Date();
    const first = await seedDatabase({ now: fixedNow });

    assert.deepEqual(first, {
      users: { created: 10, existing: 0 },
      events: { created: 16, existing: 0 },
      offers: { created: 24, existing: 0 },
    });

    assert.equal(await User.countDocuments(), 11);
    assert.equal(await Event.countDocuments(), 17);
    assert.equal(await Offer.countDocuments(), 24);

    const second = await seedDatabase({ now: fixedNow });

    assert.deepEqual(second, {
      users: { created: 0, existing: 10 },
      events: { created: 0, existing: 16 },
      offers: { created: 0, existing: 24 },
    });

    assert.equal(await User.countDocuments(), 11);
    assert.equal(await Event.countDocuments(), 17);
    assert.equal(await Offer.countDocuments(), 24);

    // Existing non-demo records stay intact
    assert.ok(await User.exists({ _id: existingUser._id }));
    assert.ok(await Event.exists({ _id: existingEvent._id }));

    // Pagination (>12 events) and upcoming filter
    const page1 = await api.request("GET", "/events?page=1&limit=12");
    assert.equal(page1.status, 200);
    assert.equal(page1.data.events.length, 12);
    assert.equal(page1.data.pagination.total, 17);
    assert.equal(page1.data.pagination.totalPages, 2);
    assert.equal(page1.data.pagination.hasNextPage, true);

    const page2 = await api.request("GET", "/events?page=2&limit=12");
    assert.equal(page2.status, 200);
    assert.equal(page2.data.events.length, 5);
    assert.equal(page2.data.pagination.hasNextPage, false);

    const upcoming = await api.request("GET", "/events?limit=50&upcoming=true");
    assert.equal(upcoming.status, 200);
    assert.equal(upcoming.data.events.length, 17);

    // Trending Top 5
    const trending = await api.request("GET", "/trending");
    assert.equal(trending.status, 200);
    assert.equal(trending.data.length, 5);
    assert.deepEqual(
      trending.data.map((item) => item.offersCount),
      [6, 5, 4, 3, 2]
    );

    // Leaderboard populated with masked names and distinct point totals
    const leaderboard = await api.request("GET", "/event-leaderboard?limit=50");
    assert.equal(leaderboard.status, 200);
    assert.equal(leaderboard.data.events.length, 17);

    const pointTotals = new Set(
      leaderboard.data.events.flatMap((ev) =>
        ev.leaderboard.map((row) => row.points)
      )
    );
    assert.ok(pointTotals.size >= 4, "expected multiple distinct leaderboard point totals");

    // Demo student and business accounts can log in
    const studentLogin = await api.request("POST", "/login", {
      body: { email: DEMO_STUDENTS[0], password: DEMO_PASSWORD, role: "student" },
    });
    assert.equal(studentLogin.status, 200);

    const businessLogin = await api.request("POST", "/login", {
      body: {
        email: DEMO_BUSINESSES[0].email,
        password: DEMO_PASSWORD,
        role: "business",
      },
    });
    assert.equal(businessLogin.status, 200);
  });
});
