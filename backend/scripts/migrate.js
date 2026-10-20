/*
 * One-off migration from the original data shape to the current schema.
 *
 *   npm run migrate            dry run: reports what would change, writes nothing
 *   npm run migrate -- --apply applies the changes and builds the indexes
 *
 * What it does (nothing is deleted):
 *   users   - lowercases and trims emails (skips any that would collide)
 *   events  - adds collegeKey/eventKey, converts "YYYY-MM-DD" strings to Dates,
 *             links each submission to its user account by email, sets
 *             createdBy and createdAt
 *   offers  - links eventId (string) to the event ObjectId, sets createdAt
 *   indexes - creates the schema indexes (never drops existing ones)
 *
 * Old fields (submissions[].email, offers.eventId, users.points) are left in
 * place so the migration can be checked or reversed. The API never returns them.
 *
 * Output contains counts only, never email addresses.
 * Safe to run more than once: already-migrated documents are skipped.
 */
const path = require("path");
const mongoose = require("mongoose");

const Event = require("../models/Event");
const Offer = require("../models/offer");
const User = require("../models/user");
const { rewardForPosition } = require("../utils/rewards");
const { cleanText, toKey, normalizeEmail, dateOnlyToUtc } = require("../utils/normalize");

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function toDate(value) {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }

  if (typeof value === "string" && DATE_PATTERN.test(value.trim())) {
    const date = dateOnlyToUtc(value.trim());
    return Number.isNaN(date.getTime()) ? null : date;
  }

  return null;
}

async function migrateUsers(db, apply, report) {
  const users = await db.collection(User.collection.name).find({}).toArray();
  const byNormalized = new Map();

  for (const user of users) {
    const key = typeof user.email === "string" ? normalizeEmail(user.email) : null;
    if (!key) continue;
    byNormalized.set(key, [...(byNormalized.get(key) || []), user]);
  }

  for (const [normalized, group] of byNormalized) {
    if (group.length > 1) {
      report.users.collisions += 1;
      continue;
    }

    const [user] = group;

    if (user.email !== normalized) {
      report.users.normalized += 1;
      if (apply) {
        await db.collection(User.collection.name).updateOne(
          { _id: user._id },
          { $set: { email: normalized } }
        );
      }
    }
  }

  // Map every (normalized) email to its account for linking submissions.
  // Colliding emails are ambiguous and are not linked.
  const idByEmail = new Map();
  for (const [normalized, group] of byNormalized) {
    if (group.length === 1) idByEmail.set(normalized, group[0]._id);
  }

  return { idByEmail, users };
}

async function migrateEvents(db, apply, idByEmail, report) {
  const collection = db.collection(Event.collection.name);
  const events = await collection.find({}).sort({ _id: 1 }).toArray();

  // Identity keys already taken (by migrated events or earlier legacy events)
  const taken = new Set(
    events
      .filter((event) => typeof event.collegeKey === "string" && event.date instanceof Date)
      .map((event) => `${event.collegeKey}|${event.eventKey}|${event.date.toISOString()}`)
  );

  for (const event of events) {
    // A submission still needs linking only if its email belongs to an account;
    // emails with no matching account can never be linked.
    const hasLinkableSubmission = (event.submissions || []).some(
      (s) => !s.user && typeof s.email === "string" && idByEmail.has(normalizeEmail(s.email))
    );

    const needsMigration =
      typeof event.collegeKey !== "string" ||
      !(event.date instanceof Date) ||
      hasLinkableSubmission;

    if (!needsMigration) {
      report.events.alreadyMigrated += 1;
      continue;
    }

    const date = toDate(event.date);

    if (!date || typeof event.collegeName !== "string" || typeof event.eventName !== "string") {
      report.events.skippedInvalid += 1;
      continue;
    }

    const collegeName = cleanText(event.collegeName);
    const eventName = cleanText(event.eventName);
    const collegeKey = toKey(collegeName);
    const eventKey = toKey(eventName);
    const identity = `${collegeKey}|${eventKey}|${date.toISOString()}`;

    const set = {
      collegeName,
      eventName,
      date,
      createdAt: event.createdAt || event._id.getTimestamp(),
      updatedAt: new Date(),
    };

    if (typeof event.collegeKey !== "string") {
      if (taken.has(identity)) {
        // Same normalized event already exists. Leave this one without keys so
        // the unique index can be built; it needs a manual merge.
        report.events.duplicatesNeedingManualMerge += 1;
        continue;
      }

      set.collegeKey = collegeKey;
      set.eventKey = eventKey;
      taken.add(identity);
    }

    const seen = new Set();
    let unmatched = 0;

    set.submissions = (event.submissions || []).map((submission) => {
      if (submission.user) {
        seen.add(String(submission.user));
        return submission;
      }

      const email = typeof submission.email === "string" ? normalizeEmail(submission.email) : null;
      const userId = email ? idByEmail.get(email) : undefined;

      if (!userId) {
        unmatched += 1;
        return { ...submission };
      }

      if (seen.has(String(userId))) {
        report.events.repeatedReporterEntries += 1;
      }
      seen.add(String(userId));

      return { ...submission, user: userId };
    });

    report.events.unmatchedReporters += unmatched;

    const firstUser = set.submissions.find((submission) => submission.user)?.user;
    if (!event.createdBy && firstUser) {
      set.createdBy = firstUser;
    }

    if (!Array.isArray(event.itemsNeeded)) {
      set.itemsNeeded = [];
    }

    report.events.migrated += 1;

    if (apply) {
      await collection.updateOne({ _id: event._id }, { $set: set });
    }
  }
}

async function migrateOffers(db, apply, report) {
  const collection = db.collection(Offer.collection.name);
  const eventIds = new Set(
    (await db.collection(Event.collection.name).find({}, { projection: { _id: 1 } }).toArray()).map(
      (event) => String(event._id)
    )
  );

  const offers = await collection.find({ event: { $exists: false } }).toArray();

  for (const offer of offers) {
    const id = typeof offer.eventId === "string" ? offer.eventId : String(offer.eventId || "");

    if (!mongoose.isValidObjectId(id) || id.length !== 24 || !eventIds.has(id)) {
      report.offers.orphaned += 1;
      continue;
    }

    report.offers.linked += 1;

    if (apply) {
      await collection.updateOne(
        { _id: offer._id },
        {
          $set: {
            event: new mongoose.Types.ObjectId(id),
            createdAt: offer.createdAt || offer._id.getTimestamp(),
            updatedAt: new Date(),
          },
        }
      );
    }
  }
}

// Compares the old stored points with the points the new code derives
async function comparePoints(db, users, report) {
  const events = await db.collection(Event.collection.name).find({}).toArray();
  const derived = new Map();

  for (const event of events) {
    (event.submissions || []).forEach((submission, index) => {
      if (!submission.user) return;
      const id = String(submission.user);
      derived.set(id, (derived.get(id) || 0) + rewardForPosition(index + 1));
    });
  }

  for (const user of users) {
    if (typeof user.points !== "number") continue;
    if ((derived.get(String(user._id)) || 0) !== user.points) {
      report.users.legacyPointsDifferFromDerived += 1;
    }
  }
}

async function runMigration({ apply = false } = {}) {
  const db = mongoose.connection.db;

  const report = {
    mode: apply ? "apply" : "dry-run",
    users: { normalized: 0, collisions: 0, legacyPointsDifferFromDerived: 0 },
    events: {
      migrated: 0,
      alreadyMigrated: 0,
      skippedInvalid: 0,
      duplicatesNeedingManualMerge: 0,
      unmatchedReporters: 0,
      repeatedReporterEntries: 0,
    },
    offers: { linked: 0, orphaned: 0 },
    indexesBuilt: false,
  };

  const { idByEmail, users } = await migrateUsers(db, apply, report);
  await migrateEvents(db, apply, idByEmail, report);
  await migrateOffers(db, apply, report);

  if (apply) {
    await comparePoints(db, users, report);
    await Promise.all([User.createIndexes(), Event.createIndexes(), Offer.createIndexes()]);
    report.indexesBuilt = true;
  }

  return report;
}

async function main() {
  require("dotenv").config({ path: path.join(__dirname, "..", ".env"), quiet: true });

  const uri = process.env.MONGO_URI;

  if (!uri) {
    console.error("MONGO_URI is not set. Add it to backend/.env or the environment.");
    process.exit(1);
  }

  const apply = process.argv.includes("--apply");

  // Do not let Mongoose build indexes on connect: on unmigrated data that must
  // happen after the migration, which runMigration does explicitly.
  await mongoose.connect(uri, { autoIndex: false });

  try {
    const report = await runMigration({ apply });
    console.log(JSON.stringify(report, null, 2));

    if (!apply) {
      console.log("\nDry run only. Re-run with --apply to write these changes.");
    }
  } finally {
    await mongoose.disconnect();
  }
}

if (require.main === module) {
  main().catch((error) => {
    console.error("Migration failed:", error.message);
    process.exit(1);
  });
}

module.exports = { runMigration };
