const { describe, it, before, after } = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");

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

describe("event listing, details, offers, trending and leaderboard", () => {
  let api;
  let students;
  let business;
  let events;

  before(async () => {
    await startDatabase();
    await clearDatabase();
    api = await startServer();

    students = [];
    for (let i = 0; i < 4; i++) {
      students.push(await createAccount(api, "student", { email: `reporter${i}.name@college.edu` }));
    }

    business = await createAccount(api, "business");

    // 15 events: "Event 01" .. "Event 15", dated in that order, two colleges
    events = [];
    for (let i = 1; i <= 15; i++) {
      const response = await api.request("POST", "/add-event", {
        token: students[0].token,
        body: eventBody({
          eventName: `Event ${String(i).padStart(2, "0")}`,
          collegeName: i % 2 === 0 ? "Even College" : "Odd College",
          date: futureDate(i),
        }),
      });
      events.push(response.data.event);
    }

    // Extra reporters on Event 01
    for (const student of students.slice(1)) {
      await api.request("POST", "/add-event", {
        token: student.token,
        body: eventBody({ eventName: "Event 01", collegeName: "Odd College", date: futureDate(1) }),
      });
    }

    // Offers: Event 03 gets 3, Event 05 gets 1
    const offers = [
      [events[2]._id, 3],
      [events[4]._id, 1],
    ];

    for (const [eventId, count] of offers) {
      for (let i = 0; i < count; i++) {
        await api.request("POST", "/add-offer", {
          token: business.token,
          body: { eventId, businessName: `Shop ${i}`, offerDetails: `Offer number ${i}` },
        });
      }
    }
  });

  after(async () => {
    await api.close();
    await stopDatabase();
  });

  describe("GET /events pagination", () => {
    it("returns the first page sorted by date with metadata", async () => {
      const response = await api.request("GET", "/events?limit=6");

      assert.equal(response.status, 200);
      assert.equal(response.data.events.length, 6);
      assert.deepEqual(
        response.data.events.map((event) => event.eventName),
        ["Event 01", "Event 02", "Event 03", "Event 04", "Event 05", "Event 06"]
      );
      assert.deepEqual(response.data.pagination, {
        page: 1,
        limit: 6,
        total: 15,
        totalPages: 3,
        hasPrevPage: false,
        hasNextPage: true,
      });
    });

    it("returns the last partial page", async () => {
      const response = await api.request("GET", "/events?limit=6&page=3");

      assert.equal(response.data.events.length, 3);
      assert.equal(response.data.events[0].eventName, "Event 13");
      assert.equal(response.data.pagination.hasNextPage, false);
    });

    it("returns an empty list for a page past the end", async () => {
      const response = await api.request("GET", "/events?limit=6&page=9");

      assert.equal(response.status, 200);
      assert.deepEqual(response.data.events, []);
      assert.equal(response.data.pagination.total, 15);
    });

    it("uses a default page size of 12", async () => {
      const response = await api.request("GET", "/events");

      assert.equal(response.data.events.length, 12);
      assert.equal(response.data.pagination.limit, 12);
    });

    for (const query of ["page=0", "page=-1", "page=abc", "limit=0", "limit=51", "limit=2.5"]) {
      it(`rejects ${query}`, async () => {
        const response = await api.request("GET", `/events?${query}`);

        assert.equal(response.status, 400);
      });
    }

    it("searches by college name case-insensitively, with pagination", async () => {
      const response = await api.request("GET", "/events?search=EVEN%20col&limit=5");

      assert.equal(response.data.pagination.total, 7);
      assert.ok(response.data.events.every((event) => event.collegeName === "Even College"));
    });

    it("treats regex characters in the search literally", async () => {
      const response = await api.request("GET", `/events?search=${encodeURIComponent(".*")}`);

      assert.equal(response.status, 200);
      assert.equal(response.data.pagination.total, 0);
    });

    it("does not expose reporters or internal fields", async () => {
      const response = await api.request("GET", "/events?limit=50");

      assert.doesNotMatch(response.text, /@/);
      assert.doesNotMatch(response.text, /submissions|collegeKey|createdBy/);
      assert.equal(response.data.events[0].reporterCount, 4);
    });

    it("uses prefix matching for college search", async () => {
      const prefix = await api.request("GET", "/events?search=odd&limit=50");
      assert.equal(prefix.status, 200);
      assert.equal(prefix.data.pagination.total, 8);
      assert.ok(prefix.data.events.every((event) => event.collegeName === "Odd College"));

      const midString = await api.request("GET", "/events?search=college&limit=50");
      assert.equal(midString.status, 200);
      assert.equal(midString.data.pagination.total, 0);
    });

    it("filters upcoming events when upcoming=true and includes all when upcoming=false", async () => {
      const now = new Date();
      const pastDate = new Date(
        Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - 5)
      );

      const pastEvent = await Event.create({
        collegeName: "Past College",
        eventName: "Past Event",
        collegeKey: "past college",
        eventKey: "past event",
        date: pastDate,
      });

      try {
        const allRes = await api.request("GET", "/events?limit=50&upcoming=false");
        assert.equal(allRes.status, 200);
        assert.equal(allRes.data.pagination.total, 16);

        const upcomingRes = await api.request("GET", "/events?limit=50&upcoming=true");
        assert.equal(upcomingRes.status, 200);
        assert.equal(upcomingRes.data.pagination.total, 15);
        assert.ok(
          upcomingRes.data.events.every((event) => event.eventName !== "Past Event")
        );
      } finally {
        await Event.deleteOne({ _id: pastEvent._id });
      }
    });

    for (const value of ["yes", "1", "TRUE", ""]) {
      it(`rejects invalid upcoming=${value}`, async () => {
        const response = await api.request(
          "GET",
          `/events?upcoming=${encodeURIComponent(value)}`
        );

        assert.equal(response.status, 400);
        assert.ok(response.data.errors.upcoming);
      });
    }
  });

  describe("GET /events/:id", () => {
    it("returns one event", async () => {
      const response = await api.request("GET", `/events/${events[0]._id}`);

      assert.equal(response.status, 200);
      assert.equal(response.data.eventName, "Event 01");
      assert.equal(response.data.reporterCount, 4);
      assert.doesNotMatch(response.text, /@|submissions/);
    });

    it("returns 404 for an unknown id", async () => {
      const response = await api.request("GET", `/events/${new mongoose.Types.ObjectId()}`);

      assert.equal(response.status, 404);
    });

    it("returns 400 for a malformed id", async () => {
      const response = await api.request("GET", "/events/not-an-id");

      assert.equal(response.status, 400);
    });
  });

  describe("offers", () => {
    it("lists an event's offers without the business account", async () => {
      const response = await api.request("GET", `/offers/${events[2]._id}`);

      assert.equal(response.status, 200);
      assert.equal(response.data.length, 3);
      assert.ok(response.data.every((offer) => offer.eventId === events[2]._id));
      assert.doesNotMatch(response.text, /@|"business"/);
    });

    it("rejects offers for events that do not exist", async () => {
      const response = await api.request("POST", "/add-offer", {
        token: business.token,
        body: {
          eventId: String(new mongoose.Types.ObjectId()),
          businessName: "Cafe",
          offerDetails: "Free coffee",
        },
      });

      assert.equal(response.status, 404);
    });

    it("validates offer fields", async () => {
      const response = await api.request("POST", "/add-offer", {
        token: business.token,
        body: { eventId: "123", businessName: "", offerDetails: "ok" },
      });

      assert.equal(response.status, 400);
      assert.ok(response.data.errors.eventId);
      assert.ok(response.data.errors.businessName);
      assert.ok(response.data.errors.offerDetails);
    });

    it("returns 400 for a malformed event id", async () => {
      const response = await api.request("GET", "/offers/abc");

      assert.equal(response.status, 400);
    });
  });

  describe("GET /trending", () => {
    it("ranks events by offer count and includes the event", async () => {
      const response = await api.request("GET", "/trending");

      assert.equal(response.status, 200);
      assert.deepEqual(
        response.data.map((row) => [row.event.eventName, row.offersCount]),
        [
          ["Event 03", 3],
          ["Event 05", 1],
        ]
      );
    });
  });

  describe("GET /event-leaderboard", () => {
    it("lists the first three reporters in order with masked names", async () => {
      const response = await api.request("GET", "/event-leaderboard");

      assert.equal(response.status, 200);

      const first = response.data.events.find((event) => event.eventName === "Event 01");

      assert.deepEqual(
        first.leaderboard.map((row) => [row.position, row.displayName, row.reward]),
        [
          [1, "re***", 50],
          [2, "re***", 30],
          [3, "re***", 20],
        ]
      );

      // students[0] reported all 15 events first: 15 x 50
      assert.equal(first.leaderboard[0].points, 750);
      assert.equal(first.leaderboard[1].points, 30);
      assert.equal(first.leaderboard[2].points, 20);
    });

    it("never includes email addresses", async () => {
      const response = await api.request("GET", "/event-leaderboard");

      assert.doesNotMatch(response.text, /@/);
      assert.doesNotMatch(response.text, /college\.edu/);
    });

    it("uses a fixed number of queries however many events there are", async () => {
      const operations = [];

      mongoose.set("debug", (collection, method) => {
        operations.push(`${collection}.${method}`);
      });

      try {
        await api.request("GET", "/event-leaderboard?limit=2");
        const small = operations.length;

        operations.length = 0;
        await api.request("GET", "/event-leaderboard?limit=15");
        const large = operations.length;

        assert.equal(small, large, `queries: ${small} for 2 events vs ${large} for 15`);
        assert.ok(large <= 4, `expected at most 4 queries, saw ${large}: ${operations.join(", ")}`);
      } finally {
        mongoose.set("debug", false);
      }
    });

    it("shows a placeholder for reporters whose account no longer exists", async () => {
      const User = require("../models/user");
      await User.deleteOne({ _id: students[1].id });

      const response = await api.request("GET", "/event-leaderboard?search=event%2001");
      const rows = response.data.events[0].leaderboard;

      // The deleted 2nd reporter keeps their slot, so nobody moves up a position
      assert.deepEqual(
        rows.map((row) => [row.position, row.displayName, row.points]),
        [
          [1, "re***", 750],
          [2, "Former member", 0],
          [3, "re***", 20],
        ]
      );
    });
  });
});
