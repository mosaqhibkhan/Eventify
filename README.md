# Eventify — Crowd-Verified Campus Event Platform

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-20%2B-339933?logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose%209-47A248?logo=mongodb&logoColor=white)
![Backend tests](https://img.shields.io/badge/backend%20tests-102%20passing-brightgreen)
![Frontend tests](https://img.shields.io/badge/frontend%20tests-39%20passing-brightgreen)
[![CI](https://github.com/mosaqhibkhan/Eventify/actions/workflows/ci.yml/badge.svg)](https://github.com/mosaqhibkhan/Eventify/actions/workflows/ci.yml)

A full-stack, **student-powered campus event platform**. Students report upcoming
college events, businesses attach offers to those events, and the **first three
reporters of every event earn 50, 30 and 20 points**. The API uses **JWT
authentication with server-side role checks**, event reporting is **atomic and
safe under concurrent requests**, and every behavior described below is covered by
an automated test.

> **Project brief:** React + Vite + Tailwind frontend, Node.js + Express REST API, MongoDB —
> crowd-verified events, business offers, first-reporter rewards and a leaderboard.

**Live demo:** [Frontend](https://eventify-seven-murex.vercel.app) ·
[Backend API](https://eventify-backend-1i56.onrender.com) ·
[Repository](https://github.com/mosaqhibkhan/Eventify)

---

## Contents

- [Quick start](#quick-start)
- [Features](#features)
- [Architecture](#architecture)
- [Project structure](#project-structure)
- [The data model](#the-data-model)
- [What happens when a student reports an event](#what-happens-when-a-student-reports-an-event)
- [Topic map: where each concept lives](#topic-map-where-each-concept-lives)
- [Rewards and concurrency](#rewards-and-concurrency)
- [Authentication, authorization and security](#authentication-authorization-and-security)
- [Performance: pagination and the leaderboard](#performance-pagination-and-the-leaderboard)
- [API reference](#api-reference)
- [Environment variables](#environment-variables)
- [Migrating existing data](#migrating-existing-data)
- [Automated tests](#automated-tests)
- [Design decisions](#design-decisions)
- [Future improvements](#future-improvements)

---

## Quick start

**Requirements:** Node.js 20+ and a MongoDB database (MongoDB Atlas or a local
`mongod`). No MongoDB is needed to run the tests: they start their own in-memory
instance.

```bash
git clone https://github.com/mosaqhibkhan/Eventify.git
cd Eventify

# Backend (terminal 1)
cd backend
npm install
cp .env.example .env          # PowerShell: Copy-Item .env.example .env
                              # then set MONGO_URI and JWT_SECRET (see below)
npm run dev                   # http://localhost:5000

# Frontend (terminal 2)
cd frontend
npm install
cp .env.example .env          # then set VITE_API_URL=http://localhost:5000
npm run dev                   # http://localhost:5173
```

Expected backend output:

```text
MongoDB connected
Server running on port 5000
```

If a required variable is missing, the server refuses to start and says which one:

```text
Configuration error: Missing required environment variable JWT_SECRET. Set it in backend/.env
for local development or in your hosting provider's dashboard.
```

Then explore:

```bash
cd backend  && npm run seed          # idempotent demo dataset (10 users, 16 events, 24 offers)
cd backend  && npm run lint          # ESLint
cd backend  && npm test              # 102 API tests against an in-memory MongoDB
cd frontend && npm run lint          # ESLint
cd frontend && npm test              # 39 component tests (Vitest)
cd frontend && npm run build         # production build in frontend/dist
cd backend  && npm run migrate       # dry run of the data migration (writes nothing)
```

Demo login credentials created by `npm run seed` (password for all accounts: `DemoPass123`):

- **Students:** `aarav.demo@eventify.app`, `priya.demo@eventify.app`, `rohan.demo@eventify.app`, `ananya.demo@eventify.app`, `kabir.demo@eventify.app`, `meera.demo@eventify.app`
- **Businesses:** `chai.demo@eventify.app`, `print.demo@eventify.app`, `pizza.demo@eventify.app`, `merch.demo@eventify.app`

Expected tail of `npm test` in `backend`:

```text
ℹ tests 102
ℹ suites 20
ℹ pass 102
ℹ fail 0
```

> The first `npm install` in `backend` downloads a MongoDB binary for
> `mongodb-memory-server` (used only by the tests). In production, install with
> `npm install --omit=dev` to skip it.

---

## Features

| Role | What they can do |
|---|---|
| **Visitor** | Browse and search events by college, open an event to see its offers, view trending events and the leaderboard |
| **Student** | Everything above, plus report events (up to `MAX_DAILY_REPORTS` per UTC day), earn points, and see a profile with total points and their position in each reported event |
| **Business** | Everything above, plus submit offers for upcoming events (`upcoming=true`) and see their own offer history |

Platform-wide: server-side pagination, trending events ranked by offer count, an
event-wise leaderboard with masked reporter names, instant session revocation
("Log out of all devices"), skeleton loaders, `/terms` and `/privacy` pages, and
a responsive editorial dark-themed UI.

---

## Architecture

```mermaid
flowchart LR
    subgraph Browser["Browser · Vercel"]
        UI["React 19 SPA<br/>10 pages · React Router"]
        SS[("sessionStorage<br/>JWT")]
    end

    subgraph API["Express 5 API · Render"]
        direction TB
        CORS["cors<br/>allowed origins only"]
        JSON["express.json<br/>10 kb limit"]
        RL["rate limit<br/>login · signup"]
        AUTH["requireAuth → requireRole"]
        CTRL["controllers<br/>+ validation"]
        SER["serializers<br/>safe fields only"]
        ERR["errorHandler<br/>no stack traces"]
        CORS --> JSON --> RL --> AUTH --> CTRL --> SER
        CTRL -.-> ERR
    end

    subgraph DB["MongoDB Atlas"]
        U[("users")]
        E[("events")]
        O[("offers")]
    end

    UI -- "fetch + Authorization: Bearer" --> CORS
    UI --- SS
    CTRL -- Mongoose --> U
    CTRL -- Mongoose --> E
    CTRL -- Mongoose --> O
```

| Layer | Purpose |
|---|---|
| `frontend` | React SPA. Each page fetches its own data; `utils/auth.js` keeps the login session in `sessionStorage`. Page-level role checks only decide what to show. |
| `backend/app.js` | Builds the Express app (middleware + routes) without connecting or listening, so tests can create their own app. |
| `backend/server.js` | Loads and validates configuration, connects to MongoDB, starts listening. |
| MongoDB | Three collections: `users`, `events` (with an embedded, ordered list of reporters) and `offers`. |

---

## Project structure

```text
Eventify/
├── .github/
│   └── workflows/
│       └── ci.yml                 # GitHub Actions CI (Node 22 lint, test, build)
│
├── backend/
│   ├── server.js                  # entry point: config → database → listen
│   ├── app.js                     # createApp(config): middleware + routes
│   ├── eslint.config.mjs          # ESLint configuration
│   ├── config/
│   │   ├── env.js                 # dotenv + required-variable checks (fail fast)
│   │   └── db.js                  # mongoose.connect
│   ├── routes/
│   │   └── index.js               # every route with its middleware chain (13 routes)
│   ├── controllers/
│   │   ├── auth.controller.js     # signup, login, logoutAll (bcrypt, JWT, tokenVersion)
│   │   ├── events.controller.js   # list, details, report, trending, leaderboard
│   │   ├── offers.controller.js   # add offer, offers per event
│   │   └── profile.controller.js  # GET /profile/me
│   ├── middleware/
│   │   ├── auth.js                # signToken, requireAuth, requireRole
│   │   ├── rateLimit.js           # login and signup limiters
│   │   └── errorHandler.js        # 404 + central error handler
│   ├── models/
│   │   ├── user.js                # email (unique), password hash, role, tokenVersion
│   │   ├── Event.js               # normalized keys, Date, ordered submissions
│   │   └── offer.js               # event ref, business ref
│   ├── utils/
│   │   ├── validation.js          # request validators
│   │   ├── normalize.js           # duplicate-detection keys, email/date helpers
│   │   ├── rewards.js             # REWARDS = [50, 30, 20]
│   │   ├── serializers.js         # whitelisted response fields, masked names
│   │   └── AppError.js            # error with a client-safe message
│   ├── scripts/
│   │   ├── migrate.js             # one-off data migration (dry run / --apply)
│   │   └── seed.js                # idempotent demo seed (10 users, 16 events, 24 offers)
│   ├── tests/                     # 7 test files + helpers.js (102 tests)
│   ├── .env.example               # placeholders only
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── pages/                 # 10 pages (incl. Terms, Privacy) + *.test.jsx (39 tests)
    │   ├── components/
    │   │   ├── layout/            # Navbar, Footer
    │   │   └── ui/                # EventCard, Skeleton loaders
    │   ├── services/api.js        # reads VITE_API_URL
    │   ├── utils/auth.js          # session in sessionStorage, Bearer header, 401 handling
    │   ├── test/                  # Vitest setup and helpers
    │   ├── App.jsx                # 10 routes + 404
    │   └── main.jsx
    ├── .env.example
    ├── vite.config.js             # Vite, Tailwind CSS, Vitest (jsdom)
    ├── vercel.json                # SPA rewrites
    └── package.json
```

---

## The data model

```mermaid
erDiagram
    USER ||--o{ SUBMISSION : reports
    EVENT ||--|{ SUBMISSION : "embeds, in order"
    EVENT ||--o{ OFFER : receives
    USER ||--o{ OFFER : "creates (business)"

    USER {
        ObjectId _id PK
        string email UK "trimmed, lowercased"
        string password "bcrypt hash"
        string role "student or business"
        int tokenVersion "default 0; incremented on /logout-all"
        date createdAt
    }
    EVENT {
        ObjectId _id PK
        string collegeName "display spelling"
        string eventName "display spelling"
        string collegeKey "normalized"
        string eventKey "normalized"
        date date "UTC midnight"
        string_list itemsNeeded
        ObjectId createdBy FK
        date createdAt
    }
    SUBMISSION {
        ObjectId user FK
        date reportedAt
    }
    OFFER {
        ObjectId _id PK
        ObjectId event FK
        ObjectId business FK
        string businessName
        string offerDetails
        date createdAt
    }
```

**Position is the array index:** `submissions[0]` is the first reporter. Points
are never stored; they are derived from that position (see
[Rewards and concurrency](#rewards-and-concurrency)).

### Indexes

| Collection | Index | Why |
|---|---|---|
| `users` | `email` unique | Login lookup; blocks duplicate accounts even when two signups race |
| `events` | `{collegeKey, eventKey, date}` unique, **partial** | Duplicate-event guard. Partial (`collegeKey` must be a string) so un-migrated legacy documents don't block the index build |
| `events` | `date` | Event list sorted by date and `upcoming=true` filtering |
| `events` | `collegeKey` | Non-unique index backing anchored prefix search (`^query`) on `GET /events` without a full collection scan |
| `events` | `submissions.user` | Profile ("events I reported") and leaderboard points |
| `offers` | `{event, createdAt}` | Offers for one event, newest first; trending |
| `offers` | `{business, createdAt}` | A business account's offer history |

---

## What happens when a student reports an event

`POST /add-event` with a student token runs these steps:

| # | Step | Technique |
|---|---|---|
| 0 | Verify the caller | `requireAuth`: `jwt.verify` (HS256 only), then reload user (`email role tokenVersion`) and reject revoked tokens (`tv !== tokenVersion`) |
| 1 | Check the role | `requireRole("student")`: the role comes from the database, not the token |
| 2 | Validate the input | `validateEventSubmission`: plain strings only, length limits, a real calendar date, not in the past, at most ~2 years ahead |
| 3 | Enforce daily report cap | `$elemMatch` count of this student's submissions today (UTC); throws **429** at `MAX_DAILY_REPORTS` (default `5`) |
| 4 | Build the event identity | `toKey()`: lowercase and collapse whitespace into `collegeKey` / `eventKey`; date stored as UTC midnight |
| 5 | Create or join the event, atomically | One `findOneAndUpdate` with `upsert`: filter `identity + submissions.user ≠ me`, update `$setOnInsert` event fields + `$push` my submission |
| 6 | Handle a duplicate-key error | `E11000` + already in the list → **409**; otherwise another request created it first → retry (max 3, then **503**) |
| 7 | Work out the reward | position = my index + 1; reward = `[50, 30, 20][position − 1]` or 0 |
| 8 | Respond | **201** (new event) or **200** (joined), through the `publicEvent` serializer: no reporter identities |

**Failure handling.** Any database error other than a duplicate key is rethrown,
the central error handler returns a generic 500, and nothing has been written. No
points can be lost or doubled, because the submission itself is the only record of
the reward.

### Edge cases the tests cover

| Situation | Behavior |
|---|---|
| `"  national   INSTITUTE of engineering "` vs `"National Institute of Engineering"` | Same event; the first reporter's spelling is kept for display |
| Same event name and college on a different date | A separate event |
| A student reports the same event twice | **409**, no extra points |
| 12 students report a brand-new event at the same moment | Exactly 1 event, positions 1–12, rewards 50/30/20/0…, 100 points in total |
| One student sends the same report 8 times at once | One **201**, seven **409**s |
| A rival creates the event in the middle of my request (forced race) | Retry succeeds: position 2, 30 points |
| The conflict never resolves | **503** after exactly 3 attempts |
| The request body contains `submittedBy: <someone else's email>` | Ignored; the reporter is always the token's user |
| A token claiming `"role": "business"` for a student account | **403**: the role is read from the database |
| An expired token, an `alg: none` token, a revoked token (`POST /logout-all`), or a foreign signature | **401** |
| A student submits more than `MAX_DAILY_REPORTS` (default `5`) distinct events in one UTC day | **429** ("Daily event report limit reached. Please try again tomorrow.") |
| A reporter's account is deleted | Leaderboard shows "Former member" with 0 points; nobody moves up a position |
| Searching for `.*` or non-prefix substring | `.*` treated literally (0 results); college search uses anchored prefix matching (`^query`) |
| `page=0`, `limit=51`, `limit=2.5`, `upcoming=yes` | **400** |
| `GET /health` when DB is connected vs. disconnected | **200** `{ status: "ok", db: "connected" }` / **503** `{ status: "degraded", db: "disconnected" }` |
| A request body over 10 kb | **413** |

---

## Topic map: where each concept lives

| Concept | Where |
|---|---|
| JWT signing, verification & instant revocation | `backend/middleware/auth.js`, `backend/controllers/auth.controller.js` (`logoutAll`) |
| Role-based authorization | `backend/routes/index.js` (`requireRole`) |
| Password hashing, generic login errors | `backend/controllers/auth.controller.js` |
| Request validation, NoSQL-injection blocking | `backend/utils/validation.js` |
| Duplicate detection (normalization) | `backend/utils/normalize.js`, unique index in `backend/models/Event.js` |
| Atomic upsert with retry & daily report cap | `backend/controllers/events.controller.js` (`reportEvent`) |
| Reward rule | `backend/utils/rewards.js` |
| Leaderboard without N+1 (`$slice`, `$in`, `$group`) | `backend/controllers/events.controller.js` (`eventLeaderboard`) |
| Trending (`$group` + `$lookup`) | `backend/controllers/events.controller.js` (`trending`) |
| Server-side pagination, prefix search & `upcoming` filter | `listEvents`, `validatePagination`, `{ collegeKey: 1 }` index |
| Production health check | `backend/routes/index.js` (`GET /health`) |
| Privacy (whitelisted fields, masked names) | `backend/utils/serializers.js` |
| Rate limiting | `backend/middleware/rateLimit.js` |
| CORS | `backend/app.js` |
| Central error handling | `backend/middleware/errorHandler.js`, `backend/utils/AppError.js` |
| Fail-fast configuration | `backend/config/env.js` |
| Data migration & idempotent demo seeding | `backend/scripts/migrate.js`, `backend/scripts/seed.js` |
| Automated CI pipeline | `.github/workflows/ci.yml` |
| Login session (frontend) | `frontend/src/utils/auth.js`, `frontend/src/pages/Profile.jsx` |
| Debounced server-side search, pagination & skeletons | `frontend/src/pages/Home.jsx`, `frontend/src/components/ui/Skeleton.jsx` |

---

## Rewards and concurrency

| Reporter position | Reward |
|---|---:|
| 1st | 50 points |
| 2nd | 30 points |
| 3rd | 20 points |
| 4th and later | 0 points |

### One atomic operation

```js
await Event.findOneAndUpdate(
  { collegeKey, eventKey, date, "submissions.user": { $ne: userId } }, // same event, I'm not in it yet
  {
    $setOnInsert: { collegeName, eventName, itemsNeeded, createdBy: userId },
    $push: { submissions: { user: userId, reportedAt: new Date() } },
  },
  { upsert: true, returnDocument: "after", includeResultMetadata: true }
);
```

| Situation | What MongoDB does |
|---|---|
| Event exists, I haven't reported | The filter matches and `$push` appends me. Single-document updates are atomic, so concurrent reporters get distinct positions. |
| Event exists, I already reported | The filter matches nothing, MongoDB tries an insert, the unique index rejects it (`E11000`) → 409 |
| Event is new and two requests race | One insert wins; the other gets `E11000` and retries, which then appends to the existing event |

### Why points are derived, not stored

Storing points on the user would need a **second write to a different document**.
Without a transaction it could fail (points lost) or be repeated by a retried request
(points doubled). Deriving points from positions makes the submission the single
source of truth, and needs only single-document atomicity, which every MongoDB
deployment provides (multi-document transactions need a replica set).

---

## Authentication, authorization and security

| Concern | Implementation |
|---|---|
| Authentication | JWT, HS256, 2-hour expiry (`JWT_EXPIRES_IN`), sent as `Authorization: Bearer <token>` |
| Token verification & revocation | Only `HS256` accepted (`alg: none` rejected); `requireAuth` selects `email role tokenVersion` in one DB query and rejects revoked tokens; `POST /logout-all` atomically increments `tokenVersion` |
| Authorization | `requireRole("student")` on `/add-event`, `requireRole("business")` on `/add-offer`; `/profile/me` replaces the old `/profile/:email` |
| Anti-point-farming | `MAX_DAILY_REPORTS` (default `5` distinct events per student per UTC day) enforced via `$elemMatch` before upsert (`429` when reached) |
| Identity | Only from the verified token; `submittedBy` in a request body is ignored |
| Passwords | bcrypt (cost 10); at least 8 characters with a letter and a number; at most 72 bytes (bcrypt ignores anything longer) |
| Login failures | One message for unknown email, wrong password and wrong role; a dummy bcrypt compare keeps response timing similar |
| Rate limiting | Per IP: login 20 per 15 minutes, signup 20 per hour |
| CORS | Only origins listed in `CORS_ORIGINS`; required when `NODE_ENV=production` |
| Validation | Every endpoint; non-string values are rejected, which blocks `{"$gt": ""}` operator injection |
| Privacy | Serializers whitelist response fields; no public endpoint returns an email; leaderboard names are masked (`pr***`) |
| Errors | Central handler; unexpected errors are logged on the server and returned as a generic 500 |
| Hardening | 10 kb JSON body limit; `x-powered-by` disabled; no credentials in source code |
| Frontend session | Token in `sessionStorage` (expires with the tab and after 2 hours); any 401 logs the user out locally |

**Why `sessionStorage` instead of a cookie:** the frontend (`vercel.app`) and the
API (`onrender.com`) are different sites, so a cookie would be a third-party cookie,
which Safari blocks by default. A Bearer token works in every browser and has no
CSRF exposure.

---

## Performance: pagination and the leaderboard

| Area | Before | After |
|---|---|---|
| Event leaderboard | 1 + 3N sequential queries (one per reporter) | **Constant, at most 4** (events page, count, one `$in` users query, one points aggregation). Verified by a query-count test with 2 and 15 events |
| Event details page | Downloaded every event to show one | `GET /events/:id`: one document by primary key, 400/404 handled |
| Home page | Every event in one response; search in the browser | 12 per page (max 50) with `page, limit, total, totalPages, hasPrevPage, hasNextPage`; debounced server-side anchored prefix search (`^query`) backed by `{ collegeKey: 1 }` and optional `upcoming=true` filter |
| Submit Offer dropdown | Loaded all events | Queries `GET /events?limit=50&upcoming=true` so businesses only see upcoming events |
| Trending | Frontend matched ids against the full event list | `$group` + `$lookup` returns each event with its offer count |

The leaderboard's points aggregation:

```js
Event.aggregate([
  { $match:   { "submissions.user": { $in: userIds } } },
  { $project: { top: { $slice: ["$submissions", 3] } } },
  { $unwind:  { path: "$top", includeArrayIndex: "index" } },
  { $match:   { "top.user": { $in: userIds } } },
  { $group:   { _id: "$top.user", points: { $sum: { $arrayElemAt: [[50, 30, 20], "$index"] } } } },
]);
```

---

## API reference

Protected endpoints need `Authorization: Bearer <token>`; the token is returned by
`/signup` and `/login`. Errors are `{ "message": "...", "errors": { field: message } }`
(`errors` only for validation failures).

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/signup` | Public, rate-limited | Create an account; returns a token |
| POST | `/login` | Public, rate-limited | Log in; returns a token |
| POST | `/logout-all` | Any logged-in user | Increments `tokenVersion` to immediately revoke all active tokens |
| GET | `/events?page=1&limit=12&search=&upcoming=` | Public | Paginated events (max 50/page), anchored prefix college search, optional `upcoming=true\|false` |
| GET | `/events/:id` | Public | One event |
| POST | `/add-event` | Student | Report an event (capped at `MAX_DAILY_REPORTS`/UTC day) → `{ position, pointsAwarded, created, event }` |
| GET | `/trending` | Public | Top 5 events by offer count |
| GET | `/event-leaderboard?page=&limit=&search=` | Public | First three reporters per event (max 100 events per page) |
| POST | `/add-offer` | Business | Submit an offer for an existing event |
| GET | `/offers/:eventId` | Public | Offers for one event |
| GET | `/profile/me` | Any logged-in user | Own profile: points and events (student) or offers (business) |
| GET | `/health` | Public | Production health check (`200 { status: "ok", db: "connected" }` or `503 { status: "degraded", db: "disconnected" }`) |
| GET | `/` | Public | Basic service status string (`"Eventify backend running"`) |

| Status | Meaning |
|---|---|
| 400 | Validation failure, malformed JSON, invalid `upcoming` value, or bad identifier |
| 401 | Missing, invalid, revoked, or expired token; deleted account |
| 403 | Logged in with the wrong role |
| 404 | Unknown route or referenced event |
| 409 | Event already reported by this student; email already registered |
| 413 | Body over 10 kb |
| 429 | Rate limit exceeded or daily event report cap (`MAX_DAILY_REPORTS`) reached |
| 503 | Event still contended after 3 attempts, or database disconnected on `GET /health` |

---

## Environment variables

**Backend** (`backend/.env` locally, the hosting dashboard in production; see `backend/.env.example`):

| Variable | Required | Example | Purpose |
|---|---|---|---|
| `MONGO_URI` | Yes | `mongodb+srv://<user>:<password>@<host>/eventify` | Database connection |
| `JWT_SECRET` | Yes | 32+ random characters | Signs login tokens |
| `JWT_EXPIRES_IN` | No | `2h` | Token lifetime |
| `CORS_ORIGINS` | In production | `https://your-frontend.vercel.app` | Comma-separated allowed origins (defaults to `http://localhost:5173` in development) |
| `PORT` | No | `5000` | API port |
| `TRUST_PROXY` | No | `1` on Render | Proxy count, so rate limiting sees real client IPs |
| `MAX_DAILY_REPORTS` | No | `5` | Max distinct event reports per student per UTC day (`429` when reached) |
| `NODE_ENV` | No | `production` | Makes `CORS_ORIGINS` mandatory |

Generate a secret with:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

**Frontend** (`frontend/.env`): `VITE_API_URL=http://localhost:5000` for local
development, or your backend URL in production. It is bundled into public
JavaScript, so it must never contain secrets.

Never commit `.env` files.

---

## Migrating existing data

Databases created before the authentication update store dates as strings, reporters
by email and offers with a text event id. Back up the database first, then:

```bash
cd backend
npm run migrate                 # dry run: prints counts only, writes nothing
npm run migrate -- --apply      # applies the migration, then builds the indexes
```

- **Non-destructive:** nothing is deleted; old fields are kept.
- **Idempotent:** safe to run again; migrated documents are skipped.
- **Duplicates are reported, not merged:** events that turn out to be the same after
  normalization need a manual decision.
- **Private:** the report contains counts, never email addresses.

---

## Automated tests

`npm test` in `backend` runs **102 tests** across **20 suites** against a real,
throwaway MongoDB (`mongodb-memory-server`), sending real HTTP requests to the app:

- Signup validation (8 cases, including operator injection and the 72-byte bcrypt limit), email normalization and hashing
- One identical 401 for wrong password, unknown email and wrong role; 429 after the rate limit
- 401 for missing, foreign-signed, unsigned (`alg: none`), revoked (`POST /logout-all`), and expired tokens and for deleted accounts
- Role checks: business → `/add-event` is 403, student → `/add-offer` is 403, role read from the database
- Impersonation: a `submittedBy` email in the body is ignored
- Event creation, 9 validation cases, case- and space-insensitive duplicate detection, and per-user daily report cap (`429` on `(N+1)`th distinct event in the same UTC day)
- 50/30/20/0/0 rewards, no double rewards, totals across several events
- 3 rounds of 12 concurrent reporters; 8 concurrent duplicates by one student
- A forced race (fault injection), a persistent conflict → 503, a database failure → 500 with no points
- Pagination metadata, invalid parameters, anchored prefix search, `upcoming=true|false` filtering & `400` validation, literal regex search, no emails in any public response
- A constant leaderboard query count for 2 and for 15 events; deleted-account handling
- Malformed JSON → 400, oversized body → 413, internal errors hidden, CORS allow and deny, `GET /health` (`200` connected / `503` disconnected)
- Migration: dry run writes nothing, apply is non-destructive, re-run changes nothing, migrated data works through the API
- Demo seed (`seed.test.js`): idempotency across repeated runs, preservation of existing records, pagination (`>12` events), Top 5 trending counts, leaderboard data, and demo logins

`npm test` in `frontend` runs **39 tests** across **10 files** (Vitest + React
Testing Library): session storage and expiry, login and signup flows/validation,
Bearer token submission on event and offer forms (with `upcoming=true`),
401/404/409 error handling, pagination and server-side search on Home,
`/events/:id` details, Leaderboard filtering, Profile activity and `"Log out of all devices"`,
and `/terms` & `/privacy` legal routes.

Both `backend/` and `frontend/` enforce `npm run lint` (ESLint, 0 errors/warnings),
and `.github/workflows/ci.yml` runs lint, all tests, and the Vite build on Node 22
for every push and pull request to `main`.

---

## Design decisions

- **Identity only from the token.** The server never trusts an email or role sent by
  the client; frontend route checks are for display only.
- **Derived points.** The reporter's position is the reward record, so retries are
  safe and no transaction is needed.
- **A partial unique index.** It protects new data immediately and lets the app deploy
  before the legacy data is migrated.
- **The user is reloaded on every protected request.** Deleted accounts lose access
  at once, and roles come from the database.
- **`app.js` separate from `server.js`.** Tests build the same app with their own
  configuration and an in-memory database.
- **Hand-written validators** instead of a validation library: no extra dependency,
  and every rule is visible in one file.
- **Embedded submissions.** The list is small, always read with its event, and its
  order is the business rule.

---

## Future improvements

- Email verification and password recovery
- A shared rate-limit store (such as Redis) for running several backend instances
- Organizer verification or community moderation to complement the `MAX_DAILY_REPORTS` anti-farming cap
- Event categories, filters and college-specific feeds
- Real-time notifications and a business analytics dashboard
- Map-based discovery, event images and a mobile app

---

**Mohammed Saqhib Uddin Khan** — Information Science and Engineering Student ·
[GitHub](https://github.com/mosaqhibkhan) ·
[LinkedIn](https://www.linkedin.com/in/mohammed-saqhib-uddin-khan)
