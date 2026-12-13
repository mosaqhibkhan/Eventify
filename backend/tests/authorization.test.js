const { describe, it, before, after, beforeEach } = require("node:test");
const assert = require("node:assert/strict");
const jwt = require("jsonwebtoken");

const Event = require("../models/Event");
const Offer = require("../models/offer");
const User = require("../models/user");
const {
  testConfig,
  startDatabase,
  stopDatabase,
  clearDatabase,
  startServer,
  createAccount,
  eventBody,
} = require("./helpers");

describe("authentication tokens", () => {
  let api;
  let student;

  before(async () => {
    await startDatabase();
    api = await startServer();
  });

  after(async () => {
    await api.close();
    await stopDatabase();
  });

  beforeEach(async () => {
    await clearDatabase();
    student = await createAccount(api, "student");
  });

  const protectedRoutes = [
    ["POST", "/add-event"],
    ["POST", "/add-offer"],
    ["GET", "/profile/me"],
    ["POST", "/logout-all"],
  ];

  for (const [method, path] of protectedRoutes) {
    it(`${method} ${path} requires a token`, async () => {
      const response = await api.request(method, path, {
        body: method === "POST" ? {} : undefined,
      });

      assert.equal(response.status, 401);
    });
  }

  it("rejects a token signed with a different secret", async () => {
    const forged = jwt.sign({ role: "student" }, "some-other-secret-that-is-32-chars-long!", {
      subject: student.id,
    });

    const response = await api.request("GET", "/profile/me", { token: forged });

    assert.equal(response.status, 401);
    assert.match(response.data.message, /invalid/i);
  });

  it("rejects an unsigned (alg: none) token", async () => {
    const header = Buffer.from(JSON.stringify({ alg: "none", typ: "JWT" })).toString("base64url");
    const payload = Buffer.from(JSON.stringify({ sub: student.id, role: "business" })).toString("base64url");

    const response = await api.request("GET", "/profile/me", {
      token: `${header}.${payload}.`,
    });

    assert.equal(response.status, 401);
  });

  it("rejects an expired token with a clear message", async () => {
    const expired = jwt.sign(
      { role: "student", exp: Math.floor(Date.now() / 1000) - 60 },
      testConfig.jwtSecret,
      { subject: student.id }
    );

    const response = await api.request("GET", "/profile/me", { token: expired });

    assert.equal(response.status, 401);
    assert.match(response.data.message, /expired/i);
  });

  it("rejects a malformed Authorization header", async () => {
    const response = await api.request("GET", "/profile/me", {
      headers: { Authorization: student.token },
    });

    assert.equal(response.status, 401);
  });

  it("rejects a valid token whose account was deleted", async () => {
    await User.deleteOne({ _id: student.id });

    const response = await api.request("GET", "/profile/me", { token: student.token });

    assert.equal(response.status, 401);
  });

  it("takes the role from the database, not from the token", async () => {
    // A token claiming "business" for a student account must not allow offers
    const tampered = jwt.sign({ role: "business" }, testConfig.jwtSecret, {
      subject: student.id,
    });

    const response = await api.request("POST", "/add-offer", {
      token: tampered,
      body: { eventId: "507f1f77bcf86cd799439011", businessName: "Cafe", offerDetails: "10% off" },
    });

    assert.equal(response.status, 403);
  });

  it("revokes all prior tokens on POST /logout-all while allowing a new login token", async () => {
    const otherStudent = await createAccount(api, "student");

    const secondLogin = await api.request("POST", "/login", {
      body: { email: student.email, password: student.password },
    });
    assert.equal(secondLogin.status, 200);
    const secondToken = secondLogin.data.token;

    const logoutAll = await api.request("POST", "/logout-all", { token: student.token });
    assert.equal(logoutAll.status, 200);

    const updated = await User.findById(student.id).select("tokenVersion").lean();
    assert.equal(updated.tokenVersion, 1);

    const firstOldCheck = await api.request("GET", "/profile/me", { token: student.token });
    const secondOldCheck = await api.request("GET", "/profile/me", { token: secondToken });
    assert.equal(firstOldCheck.status, 401);
    assert.equal(secondOldCheck.status, 401);

    const freshLogin = await api.request("POST", "/login", {
      body: { email: student.email, password: student.password },
    });
    assert.equal(freshLogin.status, 200);

    const freshProfile = await api.request("GET", "/profile/me", {
      token: freshLogin.data.token,
    });
    assert.equal(freshProfile.status, 200);
    assert.equal(freshProfile.data.email, student.email);

    const otherProfile = await api.request("GET", "/profile/me", { token: otherStudent.token });
    assert.equal(otherProfile.status, 200);
  });
});

describe("role-based authorization", () => {
  let api;
  let student;
  let business;

  before(async () => {
    await startDatabase();
    api = await startServer();
  });

  after(async () => {
    await api.close();
    await stopDatabase();
  });

  beforeEach(async () => {
    await clearDatabase();
    student = await createAccount(api, "student");
    business = await createAccount(api, "business");
  });

  it("business accounts cannot submit events", async () => {
    const response = await api.request("POST", "/add-event", {
      token: business.token,
      body: eventBody(),
    });

    assert.equal(response.status, 403);
    assert.equal(await Event.countDocuments(), 0);
  });

  it("student accounts cannot submit offers", async () => {
    const created = await api.request("POST", "/add-event", {
      token: student.token,
      body: eventBody(),
    });

    const response = await api.request("POST", "/add-offer", {
      token: student.token,
      body: { eventId: created.data.event._id, businessName: "Cafe", offerDetails: "10% off coffee" },
    });

    assert.equal(response.status, 403);
    assert.equal(await Offer.countDocuments(), 0);
  });

  it("ignores a client-supplied submittedBy email (no impersonation)", async () => {
    const victim = await createAccount(api, "student");

    const response = await api.request("POST", "/add-event", {
      token: student.token,
      body: { ...eventBody(), submittedBy: victim.email },
    });

    assert.equal(response.status, 201);

    const event = await Event.findById(response.data.event._id).lean();
    assert.equal(event.submissions.length, 1);
    assert.equal(String(event.submissions[0].user), student.id);

    const victimProfile = await api.request("GET", "/profile/me", { token: victim.token });
    assert.equal(victimProfile.data.points, 0);
  });
});

describe("profile privacy", () => {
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

  it("returns only the logged-in user's own profile", async () => {
    const alice = await createAccount(api, "student");
    const bob = await createAccount(api, "student");

    await api.request("POST", "/add-event", { token: alice.token, body: eventBody() });

    const aliceProfile = await api.request("GET", "/profile/me", { token: alice.token });
    const bobProfile = await api.request("GET", "/profile/me", { token: bob.token });

    assert.equal(aliceProfile.data.email, alice.email);
    assert.equal(aliceProfile.data.points, 50);
    assert.equal(aliceProfile.data.events.length, 1);
    assert.equal(aliceProfile.data.events[0].position, 1);

    assert.equal(bobProfile.data.email, bob.email);
    assert.equal(bobProfile.data.points, 0);
    assert.equal(bobProfile.data.events.length, 0);

    assert.doesNotMatch(aliceProfile.text, /password/i);
  });

  it("no longer exposes profiles by email in the URL", async () => {
    const alice = await createAccount(api, "student");

    const response = await api.request("GET", `/profile/${encodeURIComponent(alice.email)}`);

    assert.equal(response.status, 404);
    assert.doesNotMatch(response.text, /@/);
  });

  it("shows a business account its own offers", async () => {
    const student = await createAccount(api, "student");
    const business = await createAccount(api, "business");
    const otherBusiness = await createAccount(api, "business");

    const created = await api.request("POST", "/add-event", { token: student.token, body: eventBody() });
    const eventId = created.data.event._id;

    await api.request("POST", "/add-offer", {
      token: business.token,
      body: { eventId, businessName: "Campus Cafe", offerDetails: "Free cookie with coffee" },
    });

    await api.request("POST", "/add-offer", {
      token: otherBusiness.token,
      body: { eventId, businessName: "Print Shop", offerDetails: "20% off posters" },
    });

    const profile = await api.request("GET", "/profile/me", { token: business.token });

    assert.equal(profile.status, 200);
    assert.equal(profile.data.role, "business");
    assert.equal(profile.data.offers.length, 1);
    assert.equal(profile.data.offers[0].businessName, "Campus Cafe");
    assert.equal(profile.data.offers[0].event.eventName, "TechFest");
  });
});
