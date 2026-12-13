const { describe, it, before, after, beforeEach } = require("node:test");
const assert = require("node:assert/strict");

const Event = require("../models/Event");
const {
  startDatabase,
  stopDatabase,
  clearDatabase,
  startServer,
  createAccount,
  eventBody,
  futureDate,
} = require("./helpers");

async function profilePoints(api, account) {
  const response = await api.request("GET", "/profile/me", { token: account.token });
  return response.data.points;
}

describe("event submission", () => {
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

  it("creates an event and makes the reporter first (50 points)", async () => {
    const student = await createAccount(api, "student");

    const response = await api.request("POST", "/add-event", {
      token: student.token,
      body: eventBody({ itemsNeeded: [" Snacks ", "Snacks", "Chairs"] }),
    });

    assert.equal(response.status, 201);
    assert.equal(response.data.created, true);
    assert.equal(response.data.position, 1);
    assert.equal(response.data.pointsAwarded, 50);
    assert.deepEqual(response.data.event.itemsNeeded, ["Snacks", "Chairs"]);
    assert.match(response.data.event.date, /^\d{4}-\d{2}-\d{2}$/);

    const stored = await Event.findById(response.data.event._id).lean();
    assert.ok(stored.date instanceof Date, "date is stored as a Date");
    assert.equal(stored.collegeKey, "national institute of engineering");
    assert.ok(stored.createdAt instanceof Date, "timestamps are recorded");

    assert.equal(await profilePoints(api, student), 50);
  });

  describe("validation", () => {
    let student;

    beforeEach(async () => {
      student = await createAccount(api, "student");
    });

    const invalid = [
      ["a past date", { date: "2020-01-01" }, "date"],
      ["an impossible date", { date: "2027-02-30" }, "date"],
      ["a badly formatted date", { date: "20/03/2027" }, "date"],
      ["a date too far ahead", { date: futureDate(365 * 3) }, "date"],
      ["a missing event name", { eventName: "  " }, "eventName"],
      ["a one-letter college name", { collegeName: "X" }, "collegeName"],
      ["an over-long event name", { eventName: "x".repeat(121) }, "eventName"],
      ["non-text items", { itemsNeeded: [{ $gt: "" }] }, "itemsNeeded"],
      ["a non-list itemsNeeded", { itemsNeeded: "Snacks" }, "itemsNeeded"],
    ];

    for (const [name, overrides, field] of invalid) {
      it(`rejects ${name}`, async () => {
        const response = await api.request("POST", "/add-event", {
          token: student.token,
          body: eventBody(overrides),
        });

        assert.equal(response.status, 400);
        assert.ok(response.data.errors[field], `expected an error for ${field}`);
        assert.equal(await Event.countDocuments(), 0);
      });
    }
  });

  it("detects duplicates regardless of case and spacing", async () => {
    const first = await createAccount(api, "student");
    const second = await createAccount(api, "student");

    await api.request("POST", "/add-event", { token: first.token, body: eventBody() });

    const response = await api.request("POST", "/add-event", {
      token: second.token,
      body: eventBody({
        collegeName: "  national   INSTITUTE of engineering ",
        eventName: "techfest",
      }),
    });

    assert.equal(response.status, 200);
    assert.equal(response.data.created, false);
    assert.equal(response.data.position, 2);
    assert.equal(await Event.countDocuments(), 1);

    // The first reporter's spelling is kept for display
    const event = await Event.findOne().lean();
    assert.equal(event.collegeName, "National Institute of Engineering");
  });

  it("treats the same event on a different date as a different event", async () => {
    const student = await createAccount(api, "student");

    await api.request("POST", "/add-event", { token: student.token, body: eventBody({ date: futureDate(10) }) });
    const response = await api.request("POST", "/add-event", {
      token: student.token,
      body: eventBody({ date: futureDate(11) }),
    });

    assert.equal(response.status, 201);
    assert.equal(await Event.countDocuments(), 2);
  });

  it("awards 50/30/20 to the first three reporters and nothing after that", async () => {
    const students = [];
    for (let i = 0; i < 5; i++) {
      students.push(await createAccount(api, "student"));
    }

    const results = [];
    for (const student of students) {
      const response = await api.request("POST", "/add-event", { token: student.token, body: eventBody() });
      results.push([response.data.position, response.data.pointsAwarded]);
    }

    assert.deepEqual(results, [
      [1, 50],
      [2, 30],
      [3, 20],
      [4, 0],
      [5, 0],
    ]);

    const points = [];
    for (const student of students) {
      points.push(await profilePoints(api, student));
    }

    assert.deepEqual(points, [50, 30, 20, 0, 0]);
  });

  it("does not reward the same student twice for the same event", async () => {
    const student = await createAccount(api, "student");

    const first = await api.request("POST", "/add-event", { token: student.token, body: eventBody() });
    const repeat = await api.request("POST", "/add-event", { token: student.token, body: eventBody() });
    const retry = await api.request("POST", "/add-event", {
      token: student.token,
      body: eventBody({ eventName: "TECHFEST" }),
    });

    assert.equal(first.status, 201);
    assert.equal(repeat.status, 409);
    assert.equal(retry.status, 409);

    const event = await Event.findOne().lean();
    assert.equal(event.submissions.length, 1);
    assert.equal(await profilePoints(api, student), 50);
  });

  it("totals points across several events", async () => {
    const alice = await createAccount(api, "student");
    const bob = await createAccount(api, "student");

    await api.request("POST", "/add-event", { token: alice.token, body: eventBody({ eventName: "Hackathon" }) });
    await api.request("POST", "/add-event", { token: bob.token, body: eventBody({ eventName: "Hackathon" }) });
    await api.request("POST", "/add-event", { token: bob.token, body: eventBody({ eventName: "Dance Night" }) });

    assert.equal(await profilePoints(api, alice), 50);
    assert.equal(await profilePoints(api, bob), 30 + 50);
  });
});

describe("concurrent event submissions", () => {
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

  // Repeated a few times because races are timing-dependent
  for (let round = 1; round <= 3; round++) {
    it(`many students reporting a new event at once create exactly one event (round ${round})`, async (t) => {
      const students = await Promise.all(
        Array.from({ length: 12 }, () => createAccount(api, "student"))
      );

      // Event.findOne is only called after a duplicate-key error, so counting
      // calls shows whether the race-recovery path was actually exercised.
      const recoveries = t.mock.method(Event, "findOne");

      const responses = await Promise.all(
        students.map((student) =>
          api.request("POST", "/add-event", { token: student.token, body: eventBody() })
        )
      );

      t.diagnostic(`duplicate-key recoveries in this round: ${recoveries.mock.callCount()}`);

      for (const response of responses) {
        assert.ok([200, 201].includes(response.status), `unexpected ${response.status}: ${response.text}`);
      }

      assert.equal(await Event.countDocuments(), 1, "exactly one event document");
      assert.equal(responses.filter((r) => r.data.created).length, 1, "exactly one creator");

      const positions = responses.map((r) => r.data.position).sort((a, b) => a - b);
      assert.deepEqual(positions, Array.from({ length: 12 }, (_, i) => i + 1), "positions are unique");

      const awarded = responses.map((r) => r.data.pointsAwarded).sort((a, b) => b - a);
      assert.deepEqual(awarded.slice(0, 4), [50, 30, 20, 0]);

      const event = await Event.findOne().lean();
      assert.equal(event.submissions.length, 12);

      const points = await Promise.all(students.map((student) => profilePoints(api, student)));
      assert.equal(points.reduce((sum, value) => sum + value, 0), 100, "50 + 30 + 20 in total");
    });
  }

  // Over HTTP the insert race is rare (see the diagnostics above), so this test
  // forces it: just before our upsert runs, a rival request creates the event,
  // and our upsert is made to fail with the duplicate-key error MongoDB would
  // raise if both inserts had been attempted at the same moment.
  it("recovers when another request creates the event first (forced race)", async (t) => {
    const rival = await createAccount(api, "student");
    const student = await createAccount(api, "student");

    const original = Event.findOneAndUpdate.bind(Event);
    let injected = false;

    t.mock.method(Event, "findOneAndUpdate", async (...args) => {
      if (!injected) {
        injected = true;

        const rivalResponse = await api.request("POST", "/add-event", {
          token: rival.token,
          body: eventBody(),
        });
        assert.equal(rivalResponse.status, 201);

        const error = new Error("E11000 duplicate key error (injected)");
        error.code = 11000;
        throw error;
      }

      return original(...args);
    });

    const response = await api.request("POST", "/add-event", {
      token: student.token,
      body: eventBody(),
    });

    assert.equal(response.status, 200, response.text);
    assert.equal(response.data.created, false);
    assert.equal(response.data.position, 2);
    assert.equal(response.data.pointsAwarded, 30);

    assert.equal(await Event.countDocuments(), 1);
    assert.equal(await profilePoints(api, rival), 50);
    assert.equal(await profilePoints(api, student), 30);
  });

  it("gives up with 503 instead of looping forever if the conflict persists", async (t) => {
    const student = await createAccount(api, "student");

    const calls = t.mock.method(Event, "findOneAndUpdate", async () => {
      const error = new Error("E11000 duplicate key error (injected)");
      error.code = 11000;
      throw error;
    });

    const response = await api.request("POST", "/add-event", {
      token: student.token,
      body: eventBody(),
    });

    assert.equal(response.status, 503);
    assert.equal(calls.mock.callCount(), 3);
  });

  it("reports unexpected database errors as a generic 500 without awarding points", async (t) => {
    const student = await createAccount(api, "student");

    t.mock.method(console, "error", () => {});
    t.mock.method(Event, "findOneAndUpdate", async () => {
      throw new Error("connection reset");
    });

    const response = await api.request("POST", "/add-event", {
      token: student.token,
      body: eventBody(),
    });

    assert.equal(response.status, 500);
    assert.doesNotMatch(response.text, /connection reset/);

    t.mock.restoreAll();
    assert.equal(await Event.countDocuments(), 0);
    assert.equal(await profilePoints(api, student), 0);
  });

  it("the same student sending the same report many times at once is counted once", async (t) => {
    const student = await createAccount(api, "student");

    const recoveries = t.mock.method(Event, "findOne");

    const responses = await Promise.all(
      Array.from({ length: 8 }, () =>
        api.request("POST", "/add-event", { token: student.token, body: eventBody() })
      )
    );

    const statuses = responses.map((response) => response.status).sort();

    assert.equal(statuses.filter((status) => status === 201).length, 1);
    assert.equal(statuses.filter((status) => status === 409).length, 7);

    // Each of the 7 rejected duplicates went through the duplicate-key path
    assert.equal(recoveries.mock.callCount(), 7);

    const event = await Event.findOne().lean();
    assert.equal(event.submissions.length, 1);
    assert.equal(await profilePoints(api, student), 50);
  });
});

describe("daily report cap", () => {
  let api;

  before(async () => {
    await startDatabase();
    api = await startServer({ config: { maxDailyReports: 5 } });
  });

  after(async () => {
    await api.close();
    await stopDatabase();
  });

  beforeEach(clearDatabase);

  it("blocks the (N+1)th distinct event report in the same UTC day with 429", async () => {
    const student = await createAccount(api, "student");
    const otherStudent = await createAccount(api, "student");

    for (let i = 1; i <= 5; i++) {
      const response = await api.request("POST", "/add-event", {
        token: student.token,
        body: eventBody({ eventName: `Daily Event ${i}` }),
      });
      assert.equal(response.status, 201);
    }

    const blocked = await api.request("POST", "/add-event", {
      token: student.token,
      body: eventBody({ eventName: "Daily Event 6" }),
    });

    assert.equal(blocked.status, 429);
    assert.equal(
      blocked.data.message,
      "Daily event report limit reached. Please try again tomorrow."
    );
    assert.equal(await Event.countDocuments(), 5);

    const otherResponse = await api.request("POST", "/add-event", {
      token: otherStudent.token,
      body: eventBody({ eventName: "Daily Event 6" }),
    });
    assert.equal(otherResponse.status, 201);
    assert.equal(await Event.countDocuments(), 6);
  });

  it("does not count reports submitted on previous UTC days toward today's cap", async () => {
    const student = await createAccount(api, "student");
    const now = new Date();
    const yesterday = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - 1, 12)
    );

    await Event.create({
      collegeName: "Past Reporter College",
      eventName: "Yesterday Submission",
      collegeKey: "past reporter college",
      eventKey: "yesterday submission",
      date: new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 10)),
      submissions: [{ user: student.id, reportedAt: yesterday }],
    });

    for (let i = 1; i <= 5; i++) {
      const response = await api.request("POST", "/add-event", {
        token: student.token,
        body: eventBody({ eventName: `Today Event ${i}` }),
      });
      assert.equal(response.status, 201);
    }

    const sixthToday = await api.request("POST", "/add-event", {
      token: student.token,
      body: eventBody({ eventName: "Today Event 6" }),
    });
    assert.equal(sixthToday.status, 429);
  });
});
