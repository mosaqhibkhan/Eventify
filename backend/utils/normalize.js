// Collapse internal whitespace and trim: "  Tech   Fest " -> "Tech Fest"
function cleanText(value) {
  return String(value).replace(/\s+/g, " ").trim();
}

// Key used for duplicate detection: case- and whitespace-insensitive
function toKey(value) {
  return cleanText(value).toLowerCase();
}

function normalizeEmail(value) {
  return String(value).trim().toLowerCase();
}

// "2026-03-20" -> Date at 2026-03-20T00:00:00.000Z
function dateOnlyToUtc(value) {
  return new Date(`${value}T00:00:00.000Z`);
}

// Date -> "2026-03-20" (the format the frontend has always received)
function utcToDateOnly(date) {
  return date instanceof Date && !Number.isNaN(date.getTime())
    ? date.toISOString().slice(0, 10)
    : null;
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

module.exports = {
  cleanText,
  toKey,
  normalizeEmail,
  dateOnlyToUtc,
  utcToDateOnly,
  escapeRegex,
};
