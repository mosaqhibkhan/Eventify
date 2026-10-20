const { utcToDateOnly } = require("./normalize");

// Each serializer whitelists the fields a client may see. Reporter emails and
// internal keys never leave the server through these functions.

function formatDate(value) {
  if (value instanceof Date) {
    return utcToDateOnly(value);
  }

  // Legacy, not-yet-migrated documents may still hold a string date
  return typeof value === "string" ? value : null;
}

function publicEvent(event) {
  return {
    _id: String(event._id),
    collegeName: event.collegeName,
    eventName: event.eventName,
    date: formatDate(event.date),
    itemsNeeded: Array.isArray(event.itemsNeeded) ? event.itemsNeeded : [],
    reporterCount:
      typeof event.reporterCount === "number"
        ? event.reporterCount
        : Array.isArray(event.submissions)
          ? event.submissions.length
          : 0,
    createdAt: event.createdAt || null,
  };
}

function publicOffer(offer) {
  return {
    _id: String(offer._id),
    eventId: offer.event ? String(offer.event._id || offer.event) : null,
    businessName: offer.businessName,
    offerDetails: offer.offerDetails,
    createdAt: offer.createdAt || null,
  };
}

function publicUser(user) {
  return {
    id: String(user._id || user.id),
    email: user.email,
    role: user.role,
  };
}

// "priya.sharma@college.edu" -> "pr***". Enough to recognise yourself on a
// public leaderboard without publishing anyone's email address.
function maskEmail(email) {
  if (typeof email !== "string" || !email.includes("@")) {
    return "Anonymous reporter";
  }

  const local = email.split("@")[0];
  return `${local.slice(0, Math.min(2, local.length))}***`;
}

module.exports = { publicEvent, publicOffer, publicUser, maskEmail };
