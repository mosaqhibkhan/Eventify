const mongoose = require("mongoose");

const Event = require("../models/Event");
const Offer = require("../models/offer");
const { rewardForPosition } = require("../utils/rewards");
const { publicEvent, publicOffer } = require("../utils/serializers");

/*
 * GET /profile/me
 *
 * Replaces GET /profile/:email, which let anyone read anyone's profile by
 * changing the email in the URL. The account now comes from the verified token.
 */
async function getMyProfile(req, res) {
  const { id, email, role } = req.user;

  if (role === "business") {
    const offers = await Offer.find({ business: id })
      .sort({ createdAt: -1 })
      .populate("event", "eventName collegeName date")
      .lean();

    return res.json({
      email,
      role,
      points: 0,
      events: [],
      offers: offers.map((offer) => ({
        ...publicOffer(offer),
        event: offer.event ? publicEvent(offer.event) : null,
      })),
    });
  }

  const userId = new mongoose.Types.ObjectId(id);

  const events = await Event.aggregate([
    { $match: { "submissions.user": userId } },
    { $sort: { date: 1, _id: 1 } },
    {
      $project: {
        collegeName: 1,
        eventName: 1,
        date: 1,
        itemsNeeded: 1,
        createdAt: 1,
        reporterCount: { $size: "$submissions" },
        position: {
          $add: [{ $indexOfArray: ["$submissions.user", userId] }, 1],
        },
      },
    },
  ]);

  const reported = events.map((event) => ({
    ...publicEvent(event),
    position: event.position,
    pointsEarned: rewardForPosition(event.position),
  }));

  res.json({
    email,
    role,
    points: reported.reduce((sum, event) => sum + event.pointsEarned, 0),
    events: reported,
  });
}

module.exports = { getMyProfile };
