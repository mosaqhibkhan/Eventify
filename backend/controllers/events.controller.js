const mongoose = require("mongoose");

const Event = require("../models/Event");
const Offer = require("../models/offer");
const User = require("../models/user");
const AppError = require("../utils/AppError");
const { REWARDS, rewardForPosition } = require("../utils/rewards");
const { toKey, escapeRegex } = require("../utils/normalize");
const { publicEvent, maskEmail } = require("../utils/serializers");
const {
  validateEventSubmission,
  validateIdParam,
  validatePagination,
} = require("../utils/validation");

const MAX_REPORT_ATTEMPTS = 3;

const PUBLIC_EVENT_PROJECTION = {
  collegeName: 1,
  eventName: 1,
  date: 1,
  itemsNeeded: 1,
  createdAt: 1,
  reporterCount: { $size: { $ifNull: ["$submissions", []] } },
};

function paginationMeta(page, limit, total) {
  const totalPages = Math.max(1, Math.ceil(total / limit));

  return {
    page,
    limit,
    total,
    totalPages,
    hasPrevPage: page > 1,
    hasNextPage: page < totalPages,
  };
}

/* GET /events?page=&limit=&search=&upcoming= */
async function listEvents(req, res) {
  const { page, limit, search, upcoming } = validatePagination(req.query, {
    defaultLimit: 12,
    maxLimit: 50,
    allowUpcoming: true,
  });

  const filter = {};

  // Anchored prefix match allows MongoDB to use the collegeKey index
  if (search) {
    filter.collegeKey = { $regex: `^${escapeRegex(toKey(search))}` };
  }

  if (upcoming) {
    const now = new Date();
    const startOfTodayUtc = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
    );
    filter.date = { $gte: startOfTodayUtc };
  }

  const [events, total] = await Promise.all([
    Event.aggregate([
      { $match: filter },
      { $sort: { date: 1, _id: 1 } },
      { $skip: (page - 1) * limit },
      { $limit: limit },
      { $project: PUBLIC_EVENT_PROJECTION },
    ]),
    Event.countDocuments(filter),
  ]);

  res.json({
    events: events.map(publicEvent),
    pagination: paginationMeta(page, limit, total),
  });
}

/* GET /events/:id */
async function getEvent(req, res) {
  const id = validateIdParam(req.params.id);

  const event = await Event.findById(id)
    .select("collegeName eventName date itemsNeeded createdAt submissions")
    .lean();

  if (!event) {
    throw new AppError(404, "Event not found.");
  }

  res.json(publicEvent(event));
}

function reportMessage(position, reward, created) {
  if (created) {
    return `Event submitted! You are the first reporter (+${reward} points).`;
  }

  if (reward > 0) {
    return `Event already reported. You are reporter #${position} (+${reward} points).`;
  }

  return `Event already reported. You are reporter #${position}. Points go to the first ${REWARDS.length} reporters.`;
}

/*
 * POST /add-event  (students only)
 *
 * One atomic findOneAndUpdate both creates the event (upsert) and appends the
 * reporter, but only if the reporter is not already in the list:
 *
 *   filter: same normalized identity AND submissions.user != me
 *   update: $setOnInsert event fields, $push my submission
 *
 * - Event exists, I have not reported: the filter matches, $push appends me.
 *   MongoDB applies single-document updates atomically, so two students
 *   reporting at the same moment get distinct positions.
 * - Event exists, I already reported: the filter matches nothing, MongoDB tries
 *   to insert a new document and the unique index rejects it (E11000).
 * - Event does not exist and two requests race: one insert wins, the other gets
 *   E11000 and retries, which then takes the "event exists" path.
 *
 * Points are derived from the position in the submissions array (see
 * utils/rewards.js), so there is no second write that could fail halfway or be
 * repeated by a retried request.
 */
async function reportEvent(req, res) {
  const input = validateEventSubmission(req.body);
  const userId = new mongoose.Types.ObjectId(req.user.id);

  const maxDailyReports = req.app.locals.config?.maxDailyReports ?? 5;
  const now = new Date();
  const startOfTodayUtc = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
  );

  const dailyReports = await Event.countDocuments({
    submissions: {
      $elemMatch: {
        user: userId,
        reportedAt: { $gte: startOfTodayUtc },
      },
    },
  });

  if (dailyReports >= maxDailyReports) {
    throw new AppError(
      429,
      "Daily event report limit reached. Please try again tomorrow."
    );
  }

  const identity = {
    collegeKey: toKey(input.collegeName),
    eventKey: toKey(input.eventName),
    date: input.date,
  };

  for (let attempt = 1; attempt <= MAX_REPORT_ATTEMPTS; attempt++) {
    let result;

    try {
      result = await Event.findOneAndUpdate(
        { ...identity, "submissions.user": { $ne: userId } },
        {
          $setOnInsert: {
            collegeName: input.collegeName,
            eventName: input.eventName,
            itemsNeeded: input.itemsNeeded,
            createdBy: userId,
          },
          $push: { submissions: { user: userId, reportedAt: new Date() } },
        },
        {
          upsert: true,
          returnDocument: "after",
          includeResultMetadata: true,
          lean: true,
        }
      );
    } catch (error) {
      if (error.code !== 11000) {
        throw error;
      }

      const existing = await Event.findOne(identity).select("submissions.user").lean();

      const alreadyReported = existing?.submissions.some(
        (submission) => submission.user && submission.user.equals(userId)
      );

      if (alreadyReported) {
        throw new AppError(409, "You have already reported this event.");
      }

      // Another request created the event between our check and insert. Retry.
      continue;
    }

    const event = result.value;
    const created = Boolean(result.lastErrorObject?.upserted);

    const position =
      event.submissions.findIndex(
        (submission) => submission.user && submission.user.equals(userId)
      ) + 1;

    const reward = rewardForPosition(position);

    return res.status(created ? 201 : 200).json({
      message: reportMessage(position, reward, created),
      created,
      position,
      pointsAwarded: reward,
      event: publicEvent(event),
    });
  }

  throw new AppError(
    503,
    "This event is receiving many reports right now. Please try again."
  );
}

/* GET /trending  - top 5 events by number of business offers */
async function trending(req, res) {
  const rows = await Offer.aggregate([
    // Skips legacy offers that have not been linked to an event by the migration
    { $match: { event: { $type: "objectId" } } },
    { $group: { _id: "$event", offersCount: { $sum: 1 } } },
    { $sort: { offersCount: -1, _id: 1 } },
    { $limit: 5 },
    {
      $lookup: {
        from: Event.collection.name,
        localField: "_id",
        foreignField: "_id",
        as: "event",
        pipeline: [{ $project: PUBLIC_EVENT_PROJECTION }],
      },
    },
    { $unwind: "$event" },
  ]);

  res.json(
    rows.map((row) => ({
      _id: String(row._id),
      offersCount: row.offersCount,
      event: publicEvent(row.event),
    }))
  );
}

/*
 * GET /event-leaderboard?page=&limit=&search=
 *
 * Previously: 1 query for events + 1 query per reporter (N+1).
 * Now: a fixed number of queries regardless of how many events there are:
 *   1. the page of events, with only their first three submissions
 *   2. one $in query for every user on that page
 *   3. one aggregation computing those users' total points
 */
async function eventLeaderboard(req, res) {
  const { page, limit, search } = validatePagination(req.query, {
    defaultLimit: 50,
    maxLimit: 100,
  });

  const filter = { "submissions.0": { $exists: true } };

  if (search) {
    const pattern = escapeRegex(toKey(search));
    filter.$or = [
      { collegeKey: { $regex: pattern } },
      { eventKey: { $regex: pattern } },
    ];
  }

  const [events, total] = await Promise.all([
    Event.find(filter)
      .sort({ date: 1, _id: 1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .select({
        collegeName: 1,
        eventName: 1,
        date: 1,
        submissions: { $slice: REWARDS.length },
      })
      .lean(),
    Event.countDocuments(filter),
  ]);

  const userIds = [
    ...new Map(
      events
        .flatMap((event) => event.submissions)
        .filter((submission) => submission.user)
        .map((submission) => [String(submission.user), submission.user])
    ).values(),
  ];

  const [users, totals] = await Promise.all([
    User.find({ _id: { $in: userIds } }).select("email").lean(),
    Event.aggregate([
      { $match: { "submissions.user": { $in: userIds } } },
      { $project: { top: { $slice: ["$submissions", REWARDS.length] } } },
      { $unwind: { path: "$top", includeArrayIndex: "index" } },
      { $match: { "top.user": { $in: userIds } } },
      {
        $group: {
          _id: "$top.user",
          points: { $sum: { $arrayElemAt: [REWARDS, "$index"] } },
        },
      },
    ]),
  ]);

  const usersById = new Map(users.map((user) => [String(user._id), user]));
  const pointsById = new Map(totals.map((row) => [String(row._id), row.points]));

  const result = events.map((event) => ({
    _id: String(event._id),
    eventName: event.eventName,
    collegeName: event.collegeName,
    date: publicEvent(event).date,
    leaderboard: event.submissions.map((submission, index) => {
      const id = submission.user ? String(submission.user) : null;
      const user = id ? usersById.get(id) : null;

      return {
        position: index + 1,
        displayName: user ? maskEmail(user.email) : "Former member",
        reward: rewardForPosition(index + 1),
        points: user ? pointsById.get(id) || 0 : 0,
      };
    }),
  }));

  res.json({
    events: result,
    pagination: paginationMeta(page, limit, total),
  });
}

module.exports = {
  listEvents,
  getEvent,
  reportEvent,
  trending,
  eventLeaderboard,
};
