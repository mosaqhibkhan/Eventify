const { describe, it, before, after, beforeEach } = require("node:test");
const assert = require("node:assert/strict");
const bcrypt = require("bcrypt");

const User = require("../models/user");
const {
  startDatabase,
  stopDatabase,
  clearDatabase,
  startServer,
} = require("./helpers");

describe("signup and login", () => {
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

  describe("POST /signup validation", () => {
    const valid = { email: "student@example.com", password: "Password123", role: "student" };

    const cases = [
      ["missing email", { ...valid, email: undefined }, "email"],
      ["malformed email", { ...valid, email: "not-an-email" }, "email"],
      ["short password", { ...valid, password: "Pass1" }, "password"],
      ["password without a number", { ...valid, password: "Passwordonly" }, "password"],
      ["password over bcrypt's 72-byte limit", { ...valid, password: `A1${"x".repeat(80)}` }, "password"],
      ["invalid role", { ...valid, role: "admin" }, "role"],
      ["missing role", { ...valid, role: undefined }, "role"],
      ["operator injection in email", { ...valid, email: { $gt: "" } }, "email"],
    ];

    for (const [name, body, field] of cases) {
      it(`rejects ${name}`, async () => {
        const response = await api.request("POST", "/signup", { body });

        assert.equal(response.status, 400);
        assert.ok(response.data.errors[field], `expected an error for ${field}`);
        assert.ok(
          Object.values(response.data.errors).includes(response.data.message),
          "message is one of the field errors, readable by the existing forms"
        );
        assert.equal(await User.countDocuments(), 0);
      });
    }
  });

  it("creates an account, normalizes the email and hashes the password", async () => {
    const response = await api.request("POST", "/signup", {
      body: { email: "  New.Student@Example.COM ", password: "Password123", role: "student" },
    });

    assert.equal(response.status, 201);
    assert.equal(response.data.user.email, "new.student@example.com");
    assert.equal(response.data.user.role, "student");
    assert.equal(typeof response.data.token, "string");
    assert.equal(response.data.password, undefined);
    assert.equal(response.data.user.password, undefined);

    const stored = await User.findOne({ email: "new.student@example.com" }).lean();
    assert.notEqual(stored.password, "Password123");
    assert.ok(await bcrypt.compare("Password123", stored.password));
  });

  it("rejects a second account with the same email in a different case", async () => {
    const body = { email: "dup@example.com", password: "Password123", role: "student" };

    assert.equal((await api.request("POST", "/signup", { body })).status, 201);

    const second = await api.request("POST", "/signup", {
      body: { ...body, email: "DUP@example.com", role: "business" },
    });

    assert.equal(second.status, 409);
    assert.equal(await User.countDocuments(), 1);
  });

  describe("POST /login", () => {
    beforeEach(async () => {
      await api.request("POST", "/signup", {
        body: { email: "login@example.com", password: "Password123", role: "student" },
      });
    });

    it("returns a token for correct credentials (email is case-insensitive)", async () => {
      const response = await api.request("POST", "/login", {
        body: { email: "LOGIN@example.com", password: "Password123", role: "student" },
      });

      assert.equal(response.status, 200);
      assert.equal(response.data.email, "login@example.com");
      assert.equal(response.data.role, "student");
      assert.match(response.data.token, /^[\w-]+\.[\w-]+\.[\w-]+$/);
    });

    it("works without a role", async () => {
      const response = await api.request("POST", "/login", {
        body: { email: "login@example.com", password: "Password123" },
      });

      assert.equal(response.status, 200);
    });

    it("uses one generic message for wrong password, unknown email and wrong role", async () => {
      const attempts = [
        { email: "login@example.com", password: "WrongPassword1", role: "student" },
        { email: "nobody@example.com", password: "Password123", role: "student" },
        { email: "login@example.com", password: "Password123", role: "business" },
      ];

      const responses = await Promise.all(
        attempts.map((body) => api.request("POST", "/login", { body }))
      );

      for (const response of responses) {
        assert.equal(response.status, 401);
        assert.equal(response.data.token, undefined);
      }

      const messages = new Set(responses.map((response) => response.data.message));
      assert.equal(messages.size, 1, "all failures must look identical");
    });

    it("rejects malformed login requests", async () => {
      const response = await api.request("POST", "/login", {
        body: { email: "login@example.com", password: { $ne: null } },
      });

      assert.equal(response.status, 400);
    });
  });
});

describe("rate limiting", () => {
  let api;

  before(async () => {
    await startDatabase();
    api = await startServer({
      rateLimits: { login: { limit: 3 }, signup: { limit: 2 } },
    });
  });

  after(async () => {
    await api.close();
    await stopDatabase();
  });

  it("blocks repeated login attempts with 429", async () => {
    const body = { email: "someone@example.com", password: "Password123" };
    const statuses = [];

    for (let i = 0; i < 5; i++) {
      statuses.push((await api.request("POST", "/login", { body })).status);
    }

    assert.deepEqual(statuses, [401, 401, 401, 429, 429]);
  });

  it("blocks repeated signups with 429", async () => {
    const statuses = [];

    for (let i = 0; i < 3; i++) {
      const response = await api.request("POST", "/signup", {
        body: { email: `limit${i}@example.com`, password: "Password123", role: "student" },
      });
      statuses.push(response.status);
    }

    assert.deepEqual(statuses, [201, 201, 429]);
  });
});
