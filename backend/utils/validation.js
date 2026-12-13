const mongoose = require("mongoose");

const AppError = require("./AppError");
const { ROLES } = require("../models/user");
const { cleanText, normalizeEmail, dateOnlyToUtc } = require("./normalize");

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const DAY_MS = 24 * 60 * 60 * 1000;

// Collects field errors and throws a single 400 at the end, so clients
// see every problem with a request at once.
class Validator {
  constructor() {
    this.errors = {};
  }

  fail(field, message) {
    if (!this.errors[field]) {
      this.errors[field] = message;
    }
    return undefined;
  }

  // Only plain strings are accepted. This also blocks operator injection
  // such as { "email": { "$gt": "" } }.
  text(field, value, { min = 1, max, label = field } = {}) {
    if (typeof value !== "string") {
      return this.fail(field, `${label} is required.`);
    }

    const cleaned = cleanText(value);

    if (cleaned.length < min) {
      return this.fail(
        field,
        min <= 1
          ? `${label} is required.`
          : `${label} must be at least ${min} characters.`
      );
    }

    if (max && cleaned.length > max) {
      return this.fail(field, `${label} must be at most ${max} characters.`);
    }

    return cleaned;
  }

  email(field, value) {
    if (typeof value !== "string" || !value.trim()) {
      return this.fail(field, "Email is required.");
    }

    const email = normalizeEmail(value);

    if (email.length > 254 || !EMAIL_PATTERN.test(email)) {
      return this.fail(field, "Enter a valid email address.");
    }

    return email;
  }

  role(field, value, { optional = false } = {}) {
    if (optional && (value === undefined || value === null || value === "")) {
      return undefined;
    }

    if (!ROLES.includes(value)) {
      return this.fail(field, `Role must be one of: ${ROLES.join(", ")}.`);
    }

    return value;
  }

  objectId(field, value, label = "Identifier") {
    if (typeof value !== "string" || !mongoose.isValidObjectId(value) || value.length !== 24) {
      return this.fail(field, `${label} is not valid.`);
    }

    return value;
  }

  done() {
    const messages = Object.values(this.errors);

    // The first problem becomes the message the existing forms already display;
    // the full map is returned as `errors` for clients that want every field.
    if (messages.length > 0) {
      throw new AppError(400, messages[0], this.errors);
    }
  }
}

function validateSignup(body = {}) {
  const v = new Validator();

  const email = v.email("email", body.email);
  const role = v.role("role", body.role);

  const { password } = body;

  if (typeof password !== "string" || password.length === 0) {
    v.fail("password", "Password is required.");
  } else if (password.length < 8) {
    v.fail("password", "Password must be at least 8 characters.");
  } else if (Buffer.byteLength(password, "utf8") > 72) {
    // bcrypt ignores everything after 72 bytes, so longer passwords would be
    // silently truncated. Reject them instead.
    v.fail("password", "Password must be at most 72 bytes.");
  } else if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    v.fail("password", "Password must contain at least one letter and one number.");
  }

  v.done();

  return { email, password, role };
}

function validateLogin(body = {}) {
  const v = new Validator();

  const email = v.email("email", body.email);

  if (typeof body.password !== "string" || body.password.length === 0) {
    v.fail("password", "Password is required.");
  } else if (body.password.length > 1024) {
    v.fail("password", "Password is too long.");
  }

  // The existing UI has separate "Login as student / business" buttons
  const role = v.role("role", body.role, { optional: true });

  v.done();

  return { email, password: body.password, role };
}

function parseEventDate(v, value, now) {
  if (typeof value !== "string" || !DATE_PATTERN.test(value)) {
    return v.fail("date", "Date must be in YYYY-MM-DD format.");
  }

  const date = dateOnlyToUtc(value);

  // Rejects impossible dates such as 2026-02-30 (which Date would roll over)
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) {
    return v.fail("date", "Date is not a valid calendar date.");
  }

  // Allow "yesterday" in UTC so users in time zones ahead of UTC can still
  // report today's events.
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());

  if (date.getTime() < today - DAY_MS) {
    return v.fail("date", "Event date cannot be in the past.");
  }

  if (date.getTime() > today + 2 * 366 * DAY_MS) {
    return v.fail("date", "Event date must be within the next two years.");
  }

  return date;
}

function validateEventSubmission(body = {}, now = new Date()) {
  const v = new Validator();

  const collegeName = v.text("collegeName", body.collegeName, {
    min: 2,
    max: 120,
    label: "College name",
  });

  const eventName = v.text("eventName", body.eventName, {
    min: 2,
    max: 120,
    label: "Event name",
  });

  const date = parseEventDate(v, body.date, now);

  let itemsNeeded = [];

  if (body.itemsNeeded !== undefined && body.itemsNeeded !== null) {
    if (!Array.isArray(body.itemsNeeded) || body.itemsNeeded.some((item) => typeof item !== "string")) {
      v.fail("itemsNeeded", "Items needed must be a list of text values.");
    } else {
      itemsNeeded = [...new Set(body.itemsNeeded.map(cleanText).filter(Boolean))];

      if (itemsNeeded.length > 20) {
        v.fail("itemsNeeded", "List at most 20 items.");
      } else if (itemsNeeded.some((item) => item.length > 60)) {
        v.fail("itemsNeeded", "Each item must be at most 60 characters.");
      }
    }
  }

  v.done();

  return { collegeName, eventName, date, itemsNeeded };
}

function validateOffer(body = {}) {
  const v = new Validator();

  const eventId = v.objectId("eventId", body.eventId, "Event");

  const businessName = v.text("businessName", body.businessName, {
    min: 2,
    max: 100,
    label: "Business name",
  });

  const offerDetails = v.text("offerDetails", body.offerDetails, {
    min: 5,
    max: 500,
    label: "Offer details",
  });

  v.done();

  return { eventId, businessName, offerDetails };
}

function validateIdParam(value, label = "Event") {
  const v = new Validator();
  const id = v.objectId("id", value, label);
  v.done();
  return id;
}

function parsePositiveInt(v, field, value, { fallback, max }) {
  if (value === undefined || value === "") {
    return fallback;
  }

  if (typeof value !== "string" || !/^\d+$/.test(value)) {
    return v.fail(field, `${field} must be a positive whole number.`);
  }

  const number = Number(value);

  if (number < 1 || number > max) {
    return v.fail(field, `${field} must be between 1 and ${max}.`);
  }

  return number;
}

function validatePagination(
  query = {},
  { defaultLimit = 12, maxLimit = 50, allowUpcoming = false } = {}
) {
  const v = new Validator();

  const page = parsePositiveInt(v, "page", query.page, { fallback: 1, max: 10000 });
  const limit = parsePositiveInt(v, "limit", query.limit, {
    fallback: defaultLimit,
    max: maxLimit,
  });

  let search = "";

  if (query.search !== undefined) {
    if (typeof query.search !== "string") {
      v.fail("search", "search must be text.");
    } else if (query.search.length > 100) {
      v.fail("search", "search must be at most 100 characters.");
    } else {
      search = cleanText(query.search);
    }
  }

  let upcoming = false;

  if (allowUpcoming && query.upcoming !== undefined) {
    if (query.upcoming === "true") {
      upcoming = true;
    } else if (query.upcoming === "false") {
      upcoming = false;
    } else {
      v.fail("upcoming", "upcoming must be true or false.");
    }
  }

  v.done();

  return { page, limit, search, ...(allowUpcoming ? { upcoming } : {}) };
}

module.exports = {
  validateSignup,
  validateLogin,
  validateEventSubmission,
  validateOffer,
  validateIdParam,
  validatePagination,
};
