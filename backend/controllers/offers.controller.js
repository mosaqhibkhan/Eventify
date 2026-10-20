const Event = require("../models/Event");
const Offer = require("../models/offer");
const AppError = require("../utils/AppError");
const { publicOffer } = require("../utils/serializers");
const { validateOffer, validateIdParam } = require("../utils/validation");

/* POST /add-offer  (business accounts only) */
async function addOffer(req, res) {
  const { eventId, businessName, offerDetails } = validateOffer(req.body);

  if (!(await Event.exists({ _id: eventId }))) {
    throw new AppError(404, "Event not found.");
  }

  const offer = await Offer.create({
    event: eventId,
    business: req.user.id,
    businessName,
    offerDetails,
  });

  res.status(201).json({
    message: "Offer submitted successfully",
    offer: publicOffer(offer),
  });
}

/* GET /offers/:eventId */
async function listOffersForEvent(req, res) {
  const eventId = validateIdParam(req.params.eventId);

  const offers = await Offer.find({ event: eventId })
    .sort({ createdAt: -1 })
    .select("event businessName offerDetails createdAt")
    .lean();

  res.json(offers.map(publicOffer));
}

module.exports = { addOffer, listOffersForEvent };
