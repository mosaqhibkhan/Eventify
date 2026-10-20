const { describe, it, before, after, mock } = require("node:test");
const assert = require("node:assert/strict");

const Event = require("../models/Event");
const {
  TEST_ORIGIN,
  startDatabase,
  stopDatabase,
  startServer,
} = require("./helpers");

describe("error handling and CORS", () => {
  let api;

  before(async () => {
    await startDatabase();
    api = await startServer();
  });

  after(async () => {
    await api.close();
    await stopDatabase();
  });

  it("returns 400 for malformed JSON", async () => {
    const response = await api.request("POST", "/signup", { rawBody: "{not json" });

    assert.equal(response.status, 400);
    assert.equal(response.data.message, "Request body must be valid JSON.");
  });

  it("returns 413 for oversized bodies", async () => {
    const response = await api.request("POST", "/signup", {
      body: { email: "a@b.com", password: "x".repeat(20000), role: "student" },
    });

    assert.equal(response.status, 413);
  });

  it("returns JSON 404 for unknown routes", async () => {
    const response = await api.request("GET", "/does-not-exist");

    assert.equal(response.status, 404);
    assert.equal(response.data.message, "Route not found.");
  });

  it("hides internal error details from clients", async () => {
    const restore = mock.method(Event, "aggregate", () => {
      throw new Error("secret internal failure at /srv/app/db.js:42");
    });
    const silence = mock.method(console, "error", () => {});

    try {
      const response = await api.request("GET", "/events");

      assert.equal(response.status, 500);
      assert.doesNotMatch(response.text, /secret|db\.js|stack/i);
    } finally {
      restore.mock.restore();
      silence.mock.restore();
    }
  });

  it("allows the configured frontend origin", async () => {
    const response = await api.request("GET", "/events", {
      headers: { Origin: TEST_ORIGIN },
    });

    assert.equal(response.headers.get("access-control-allow-origin"), TEST_ORIGIN);
  });

  it("does not grant CORS access to other origins", async () => {
    const response = await api.request("GET", "/events", {
      headers: { Origin: "https://evil.example" },
    });

    assert.equal(response.headers.get("access-control-allow-origin"), null);
  });

  it("does not advertise the framework", async () => {
    const response = await api.request("GET", "/");

    assert.equal(response.headers.get("x-powered-by"), null);
  });
});
