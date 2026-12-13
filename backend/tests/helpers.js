// Shared test harness: an isolated in-memory MongoDB and a real HTTP server.
// Tests never read backend/.env and never touch a real database.
const { MongoMemoryServer } = require("mongodb-memory-server");
const mongoose = require("mongoose");

const { createApp } = require("../app");
const Event = require("../models/Event");
const Offer = require("../models/offer");
const User = require("../models/user");

const TEST_ORIGIN = "http://localhost:5173";

const testConfig = {
  nodeEnv: "test",
  isProduction: false,
  jwtSecret: "test-secret-that-is-at-least-32-characters-long",
  jwtExpiresIn: "2h",
  corsOrigins: [TEST_ORIGIN],
  trustProxy: 0,
  maxDailyReports: 100,
};

const GENEROUS_LIMITS = {
  login: { limit: 10000 },
  signup: { limit: 10000 },
};

let mongo;

async function startDatabase() {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
  // Build the indexes (including the unique ones) before any test runs
  await Promise.all([User.init(), Event.init(), Offer.init()]);
}

async function stopDatabase() {
  await mongoose.disconnect();
  if (mongo) {
    await mongo.stop();
  }
}

// deleteMany keeps the indexes, unlike dropping the collections
async function clearDatabase() {
  await Promise.all([User.deleteMany({}), Event.deleteMany({}), Offer.deleteMany({})]);
}

async function startServer(options = {}) {
  const { config: configOverrides, ...appOptions } = options;
  const app = createApp(
    { ...testConfig, ...configOverrides },
    { rateLimits: GENEROUS_LIMITS, ...appOptions }
  );

  const server = await new Promise((resolve) => {
    const listener = app.listen(0, "127.0.0.1", () => resolve(listener));
  });

  const baseUrl = `http://127.0.0.1:${server.address().port}`;

  async function request(method, path, { body, token, headers = {}, rawBody } = {}) {
    const response = await fetch(`${baseUrl}${path}`, {
      method,
      headers: {
        ...(body !== undefined || rawBody !== undefined
          ? { "Content-Type": "application/json" }
          : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...headers,
      },
      body: rawBody !== undefined ? rawBody : body !== undefined ? JSON.stringify(body) : undefined,
    });

    const text = await response.text();
    let data;

    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      data = text;
    }

    return { status: response.status, headers: response.headers, data, text };
  }

  return {
    baseUrl,
    request,
    close: () => new Promise((resolve) => server.close(resolve)),
  };
}

// "YYYY-MM-DD" a number of days from today (UTC)
function futureDate(days = 30) {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

let userCounter = 0;

async function createAccount(api, role = "student", overrides = {}) {
  userCounter += 1;

  const body = {
    email: `${role}${userCounter}@example.com`,
    password: "Password123",
    role,
    ...overrides,
  };

  const response = await api.request("POST", "/signup", { body });

  if (response.status !== 201) {
    throw new Error(`Signup failed: ${response.status} ${response.text}`);
  }

  return { ...body, email: response.data.user.email, token: response.data.token, id: response.data.user.id };
}

function eventBody(overrides = {}) {
  return {
    collegeName: "National Institute of Engineering",
    eventName: "TechFest",
    date: futureDate(30),
    itemsNeeded: ["Snacks", "Stage lights"],
    ...overrides,
  };
}

module.exports = {
  TEST_ORIGIN,
  testConfig,
  startDatabase,
  stopDatabase,
  clearDatabase,
  startServer,
  futureDate,
  createAccount,
  eventBody,
};
