const { describe, it, before, after } = require("node:test");
const assert = require("node:assert/strict");
const bcrypt = require("bcrypt");
const mongoose = require("mongoose");

const Event = require("../models/Event");
const Offer = require("../models/offer");
const User = require("../models/user");
const { runMigration } = require("../scripts/migrate");
const { startDatabase, stopDatabase, clearDatabase, startServer, futureDate } = require("./helpers");

describe("legacy data migration", () => {
  let api;
  let raw;
  const ids = {};

  before(async () => {
    await startDatabase();
    await clearDatabase();
    api = await startServer();

    raw = {
      users: mongoose.connection.db.collection(User.collection.name),
      events: mongoose.connection.db.collection(Event.collection.name),
      offers: mongoose.connection.db.collection(Offer.collection.name),
    };

    const password = await bcrypt.hash("Password123", 10);
    const date = futureDate(20);

    // Documents shaped exactly as the original server.js stored them
    const users = await raw.users.insertMany([
      { email: "First.Reporter@College.edu", password, role: "student", points: 50 },
      { email: "second@college.edu", password, role: "student", points: 30 },
      { email: "shop@business.com", password, role: "business", points: 0 },
    ]);
    ids.first = users.insertedIds[0];
    ids.second = users.insertedIds[1];

    const events = await raw.events.insertMany([
      {
        collegeName: "NIE  Mysuru",
        eventName: "TechFest",
        date,
        itemsNeeded: ["Snacks"],
        submissions: [
          { email: "First.Reporter@College.edu" },
          { email: "second@college.edu" },
          { email: "deleted-user@college.edu" },
        ],
      },
      // Same event typed differently: a duplicate the old code could not detect
      {
        collegeName: "nie mysuru",
        eventName: "techfest",
        date,
        itemsNeeded: [],
        submissions: [{ email: "second@college.edu" }],
      },
      { collegeName: "Broken", eventName: "No date", date: "next friday", submissions: [] },
    ]);
    ids.event = events.insertedIds[0];
    ids.duplicate = events.insertedIds[1];

    await raw.offers.insertMany([
      { eventId: String(ids.event), businessName: "Cafe", offerDetails: "10% off" },
      { eventId: "not-an-object-id", businessName: "Ghost", offerDetails: "Orphan offer" },
    ]);
  });

  after(async () => {
    await api.close();
    await stopDatabase();
  });

  it("dry run reports changes but writes nothing", async () => {
    const before = await raw.events.find({}).toArray();

    const report = await runMigration({ apply: false });

    assert.equal(report.mode, "dry-run");
    assert.equal(report.users.normalized, 1);
    assert.equal(report.events.migrated, 1);
    assert.equal(report.events.duplicatesNeedingManualMerge, 1);
    assert.equal(report.events.skippedInvalid, 1);
    assert.equal(report.offers.linked, 1);
    assert.equal(report.offers.orphaned, 1);

    assert.deepEqual(await raw.events.find({}).toArray(), before);
    assert.equal((await raw.users.findOne({ _id: ids.first })).email, "First.Reporter@College.edu");
  });

  it("apply migrates users, events and offers without deleting anything", async () => {
    const report = await runMigration({ apply: true });

    assert.equal(report.indexesBuilt, true);
    assert.equal(report.events.unmatchedReporters, 1);
    assert.equal(report.users.legacyPointsDifferFromDerived, 0, "old points match derived points");

    assert.equal(await raw.users.countDocuments(), 3);
    assert.equal(await raw.events.countDocuments(), 3);
    assert.equal(await raw.offers.countDocuments(), 2);

    const user = await raw.users.findOne({ _id: ids.first });
    assert.equal(user.email, "first.reporter@college.edu");

    const event = await raw.events.findOne({ _id: ids.event });
    assert.equal(event.collegeName, "NIE Mysuru");
    assert.equal(event.collegeKey, "nie mysuru");
    assert.ok(event.date instanceof Date);
    assert.deepEqual(event.submissions.map((s) => s.user && String(s.user)), [
      String(ids.first),
      String(ids.second),
      undefined,
    ]);
    // Old data is kept, not deleted
    assert.equal(event.submissions[0].email, "First.Reporter@College.edu");

    const duplicate = await raw.events.findOne({ _id: ids.duplicate });
    assert.equal(duplicate.collegeKey, undefined, "duplicate left for a manual merge");

    const offer = await raw.offers.findOne({ businessName: "Cafe" });
    assert.equal(String(offer.event), String(ids.event));
  });

  it("is safe to run again", async () => {
    const report = await runMigration({ apply: true });

    assert.equal(report.users.normalized, 0);
    assert.equal(report.events.migrated, 0);
    assert.equal(report.offers.linked, 0);
  });

  it("migrated data works through the API", async () => {
    // Mixed-case legacy email can now log in
    const login = await api.request("POST", "/login", {
      body: { email: "first.reporter@college.edu", password: "Password123", role: "student" },
    });
    assert.equal(login.status, 200);

    const profile = await api.request("GET", "/profile/me", { token: login.data.token });
    assert.equal(profile.data.points, 50);
    assert.equal(profile.data.events[0].position, 1);

    const offers = await api.request("GET", `/offers/${ids.event}`);
    assert.equal(offers.data.length, 1);

    const trending = await api.request("GET", "/trending");
    assert.equal(trending.data[0].event.eventName, "TechFest");

    const leaderboard = await api.request("GET", "/event-leaderboard?search=nie");
    const row = leaderboard.data.events.find((event) => event._id === String(ids.event));
    assert.deepEqual(
      row.leaderboard.map((entry) => [entry.position, entry.displayName]),
      [
        [1, "fi***"],
        [2, "se***"],
        [3, "Former member"],
      ]
    );
    assert.doesNotMatch(leaderboard.text, /@/);

    // The migrated event is now protected by the unique index
    const second = await api.request("POST", "/login", {
      body: { email: "second@college.edu", password: "Password123" },
    });
    const repeat = await api.request("POST", "/add-event", {
      token: second.data.token,
      body: { collegeName: "NIE Mysuru", eventName: "TECHFEST", date: futureDate(20) },
    });
    assert.equal(repeat.status, 409, "second@ already reported this event");
  });
});
