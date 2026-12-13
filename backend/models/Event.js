const mongoose = require("mongoose");

const submissionSchema = new mongoose.Schema(
  {
    // Always set for new submissions. Migrated legacy submissions whose email
    // matched no account keep their position with no user (they earn no points).
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    reportedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const EventSchema = new mongoose.Schema(
  {
    // Display values, as entered by the first reporter
    collegeName: { type: String, required: true, trim: true, maxlength: 120 },
    eventName: { type: String, required: true, trim: true, maxlength: 120 },

    // Normalized values used to detect duplicate reports (see utils/normalize.js)
    collegeKey: { type: String, required: true },
    eventKey: { type: String, required: true },

    // Stored as UTC midnight of the event day
    date: { type: Date, required: true },

    itemsNeeded: {
      type: [{ type: String, trim: true, maxlength: 60 }],
      default: [],
    },

    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },

    // Order matters: index 0 is the first reporter, index 1 the second, ...
    submissions: { type: [submissionSchema], default: [] },
  },
  { timestamps: true }
);

// One event per normalized (college, event name, date). The partial filter keeps
// legacy documents that have not been migrated yet (no collegeKey) out of the index,
// so the index can be built before the migration runs.
EventSchema.index(
  { collegeKey: 1, eventKey: 1, date: 1 },
  {
    unique: true,
    name: "unique_event_identity",
    partialFilterExpression: { collegeKey: { $type: "string" } },
  }
);

// Event listing is sorted by date and searched by college
EventSchema.index({ date: 1 });
EventSchema.index({ collegeKey: 1 });

// Profile and leaderboard look up events by reporter
EventSchema.index({ "submissions.user": 1 });

module.exports = mongoose.model("Event", EventSchema);
