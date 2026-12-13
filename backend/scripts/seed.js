const bcrypt = require("bcrypt");
const mongoose = require("mongoose");

const { loadConfig, ConfigError } = require("../config/env");
const { connectDatabase } = require("../config/db");
const Event = require("../models/Event");
const Offer = require("../models/offer");
const User = require("../models/user");
const { toKey } = require("../utils/normalize");

const DEMO_PASSWORD = "DemoPass123";
const SALT_ROUNDS = 10;

const DEMO_STUDENTS = [
  "aarav.demo@eventify.app",
  "priya.demo@eventify.app",
  "rohan.demo@eventify.app",
  "ananya.demo@eventify.app",
  "kabir.demo@eventify.app",
  "meera.demo@eventify.app",
];

const DEMO_BUSINESSES = [
  { email: "chai.demo@eventify.app", businessName: "Chai Point Campus" },
  { email: "print.demo@eventify.app", businessName: "Campus Print Studio" },
  { email: "pizza.demo@eventify.app", businessName: "Slice & Crust Pizzeria" },
  { email: "merch.demo@eventify.app", businessName: "Varsity Merch Co." },
];

function futureUtcMidnight(now, daysAhead) {
  return new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + daysAhead)
  );
}

const DEMO_EVENT_SPECS = [
  {
    collegeName: "NIE Mysuru",
    eventName: "TechNIEks 2027",
    daysAhead: 2,
    itemsNeeded: ["Stage lighting", "Energy drinks", "Event lanyards", "Sound system"],
    reporters: [0, 1, 2, 3],
  },
  {
    collegeName: "RV College of Engineering",
    eventName: "8th Mile Cultural Fest",
    daysAhead: 5,
    itemsNeeded: ["T-shirts", "Snack boxes", "Banners", "Backdrop printing"],
    reporters: [0, 2, 1],
  },
  {
    collegeName: "BMS College of Engineering",
    eventName: "Utsav Hackathon",
    daysAhead: 8,
    itemsNeeded: ["Midnight coffee", "Stickers", "Extension cords", "Pizza"],
    reporters: [1, 0, 3, 4],
  },
  {
    collegeName: "PES University",
    eventName: "Aatmatrisha Summit",
    daysAhead: 11,
    itemsNeeded: ["ID badges", "Cold brew", "Standees", "Swag bags"],
    reporters: [0, 3, 4],
  },
  {
    collegeName: "MS Ramaiah Institute of Technology",
    eventName: "Udbhav Robotics Expo",
    daysAhead: 14,
    itemsNeeded: ["Workbenches", "Refreshments", "Printed brochures"],
    reporters: [1, 2, 4, 5],
  },
  {
    collegeName: "SJCE Mysuru",
    eventName: "Jayciana Music Night",
    daysAhead: 17,
    itemsNeeded: ["LED wristbands", "Beverage stalls", "Stage banners"],
    reporters: [2, 1, 5],
  },
  {
    collegeName: "NITK Surathkal",
    eventName: "Incident Coastal Fest",
    daysAhead: 20,
    itemsNeeded: ["Hoodies", "Hydration packs", "Poster boards"],
    reporters: [0, 4],
  },
  {
    collegeName: "IISc Bengaluru",
    eventName: "Pravega Science Conclave",
    daysAhead: 23,
    itemsNeeded: ["Notepads", "Chai counter", "Lab safety kits"],
    reporters: [1, 3],
  },
  {
    collegeName: "NIE Mysuru",
    eventName: "Design Sprint Workshop",
    daysAhead: 26,
    itemsNeeded: ["Sticky notes", "Markers", "Snacks"],
    reporters: [2, 5, 3],
  },
  {
    collegeName: "RV College of Engineering",
    eventName: "AI & Cloud Symposium",
    daysAhead: 29,
    itemsNeeded: ["Lunch vouchers", "Welcome kits", "Flyers"],
    reporters: [3, 0, 5],
  },
  {
    collegeName: "BMS College of Engineering",
    eventName: "PhaseShift Innovation Fair",
    daysAhead: 32,
    itemsNeeded: ["Booth signage", "Coffee flasks", "Tote bags"],
    reporters: [0, 2],
  },
  {
    collegeName: "PES University",
    eventName: "CodeForge 24h",
    daysAhead: 35,
    itemsNeeded: ["Late-night snacks", "Custom tees", "Badges"],
    reporters: [4, 2],
  },
  {
    collegeName: "MS Ramaiah Institute of Technology",
    eventName: "FinTech Case Challenge",
    daysAhead: 38,
    itemsNeeded: ["Folders", "Chai & samosas", "Certificates"],
    reporters: [1],
  },
  {
    collegeName: "SJCE Mysuru",
    eventName: "CyberSec Capture The Flag",
    daysAhead: 40,
    itemsNeeded: ["Energy bars", "Laptop stickers", "Event banners"],
    reporters: [2, 4, 5],
  },
  {
    collegeName: "NITK Surathkal",
    eventName: "Engineer Tech Expo",
    daysAhead: 43,
    itemsNeeded: ["Prototype tables", "Cold drinks", "Brochures"],
    reporters: [3, 5],
  },
  {
    collegeName: "IISc Bengaluru",
    eventName: "Open Campus Makers Day",
    daysAhead: 45,
    itemsNeeded: ["Name tags", "Refreshment vouchers", "Signage"],
    reporters: [5, 4],
  },
];

// 24 offers distributed unevenly across 9 events: [6, 5, 4, 3, 2, 1, 1, 1, 1]
const DEMO_OFFER_SPECS = [
  // Event 0 (6 offers)
  { eventIndex: 0, businessIndex: 0, offerDetails: "Complimentary masala chai flask for every hackathon team." },
  { eventIndex: 0, businessIndex: 1, offerDetails: "30% off stage banners, standees, and event lanyards." },
  { eventIndex: 0, businessIndex: 2, offerDetails: "Buy 2 large pizzas, get 1 free for event volunteers." },
  { eventIndex: 0, businessIndex: 3, offerDetails: "200 custom screen-printed crew tees at 25% student discount." },
  { eventIndex: 0, businessIndex: 0, offerDetails: "Flat Rs. 40 off iced tea combos with valid college ID." },
  { eventIndex: 0, businessIndex: 1, offerDetails: "Same-day glossy badge printing for all registered attendees." },

  // Event 1 (5 offers)
  { eventIndex: 1, businessIndex: 3, offerDetails: "Custom festival hoodies starting at Rs. 449 with free logo setup." },
  { eventIndex: 1, businessIndex: 2, offerDetails: "Midnight pizza combo boxes at 20% off for backstage crew." },
  { eventIndex: 1, businessIndex: 0, offerDetails: "Pop-up chai and bun-maska stall with 15% off for fest pass holders." },
  { eventIndex: 1, businessIndex: 1, offerDetails: "Free vinyl sticker sheet with every backdrop banner order." },
  { eventIndex: 1, businessIndex: 3, offerDetails: "100 complimentary branded tote bags for early-bird attendees." },

  // Event 2 (4 offers)
  { eventIndex: 2, businessIndex: 0, offerDetails: "Unlimited midnight filter coffee & chai refills for coders." },
  { eventIndex: 2, businessIndex: 2, offerDetails: "25% off party-size pizzas delivered directly to the hackathon hall." },
  { eventIndex: 2, businessIndex: 1, offerDetails: "Free die-cut laptop sticker pack for every participating team." },
  { eventIndex: 2, businessIndex: 3, offerDetails: "15% off winner hoodies and mentor polo shirts." },

  // Event 3 (3 offers)
  { eventIndex: 3, businessIndex: 1, offerDetails: "25% off ID badges, standees, and summit schedules." },
  { eventIndex: 3, businessIndex: 0, offerDetails: "Cold brew & snack combo for Rs. 99 with event wristband." },
  { eventIndex: 3, businessIndex: 3, offerDetails: "Custom embroidered caps and swag bags at bulk pricing." },

  // Event 4 (2 offers)
  { eventIndex: 4, businessIndex: 1, offerDetails: "20% off tri-fold expo brochures and booth posters." },
  { eventIndex: 4, businessIndex: 0, offerDetails: "Free ginger chai tasting counter near the robotics arena." },

  // Events 5..8 (1 offer each)
  { eventIndex: 5, businessIndex: 2, offerDetails: "15% off wood-fired slices for Jayciana concertgoers." },
  { eventIndex: 6, businessIndex: 3, offerDetails: "Coastal fest limited-edition tees at 20% off bulk rates." },
  { eventIndex: 7, businessIndex: 0, offerDetails: "Complimentary evening chai service for conclave speakers." },
  { eventIndex: 8, businessIndex: 1, offerDetails: "15% off workshop certificates, posters, and desk pads." },
];

async function upsertUser(email, passwordHash, role, summary) {
  const result = await User.findOneAndUpdate(
    { email },
    {
      $setOnInsert: {
        email,
        password: passwordHash,
        role,
        tokenVersion: 0,
      },
    },
    {
      upsert: true,
      returnDocument: "after",
      includeResultMetadata: true,
      lean: true,
    }
  );

  if (result.lastErrorObject?.upserted) {
    summary.users.created += 1;
  } else {
    summary.users.existing += 1;
  }

  return result.value;
}

async function seedDatabase({ now = new Date() } = {}) {
  const summary = {
    users: { created: 0, existing: 0 },
    events: { created: 0, existing: 0 },
    offers: { created: 0, existing: 0 },
  };

  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, SALT_ROUNDS);

  const studentDocs = [];
  for (const email of DEMO_STUDENTS) {
    studentDocs.push(await upsertUser(email, passwordHash, "student", summary));
  }

  const businessDocs = [];
  for (const business of DEMO_BUSINESSES) {
    businessDocs.push(
      await upsertUser(business.email, passwordHash, "business", summary)
    );
  }

  const eventDocs = [];
  for (const spec of DEMO_EVENT_SPECS) {
    const date = futureUtcMidnight(now, spec.daysAhead);
    const collegeKey = toKey(spec.collegeName);
    const eventKey = toKey(spec.eventName);

    const submissions = spec.reporters.map((studentIdx, idx) => ({
      user: studentDocs[studentIdx]._id,
      reportedAt: new Date(now.getTime() - (spec.reporters.length - idx) * 60000),
    }));

    const result = await Event.findOneAndUpdate(
      { collegeKey, eventKey, date },
      {
        $setOnInsert: {
          collegeName: spec.collegeName,
          eventName: spec.eventName,
          collegeKey,
          eventKey,
          date,
          itemsNeeded: spec.itemsNeeded,
          createdBy: studentDocs[spec.reporters[0]]._id,
          submissions,
        },
      },
      {
        upsert: true,
        returnDocument: "after",
        includeResultMetadata: true,
        lean: true,
      }
    );

    if (result.lastErrorObject?.upserted) {
      summary.events.created += 1;
    } else {
      summary.events.existing += 1;
    }

    eventDocs.push(result.value);
  }

  for (const spec of DEMO_OFFER_SPECS) {
    const eventDoc = eventDocs[spec.eventIndex];
    const businessDoc = businessDocs[spec.businessIndex];
    const businessName = DEMO_BUSINESSES[spec.businessIndex].businessName;

    const exists = await Offer.exists({
      event: eventDoc._id,
      business: businessDoc._id,
      offerDetails: spec.offerDetails,
    });

    if (exists) {
      summary.offers.existing += 1;
      continue;
    }

    await Offer.create({
      event: eventDoc._id,
      business: businessDoc._id,
      businessName,
      offerDetails: spec.offerDetails,
    });
    summary.offers.created += 1;
  }

  return summary;
}

function printSummary(summary) {
  console.log("\nEventify Demo Seed Summary");
  console.log("--------------------------");
  console.log(
    `Users  -> created: ${summary.users.created}, already existing: ${summary.users.existing}`
  );
  console.log(
    `Events -> created: ${summary.events.created}, already existing: ${summary.events.existing}`
  );
  console.log(
    `Offers -> created: ${summary.offers.created}, already existing: ${summary.offers.existing}`
  );
  console.log("\nDemo Login Credentials (Password for all accounts: DemoPass123)");
  console.log(`Students  : ${DEMO_STUDENTS.join(", ")}`);
  console.log(
    `Businesses: ${DEMO_BUSINESSES.map((b) => b.email).join(", ")}`
  );
}

async function main() {
  let config;

  try {
    config = loadConfig();
  } catch (error) {
    if (error instanceof ConfigError) {
      console.error(`Configuration error: ${error.message}`);
      process.exit(1);
    }
    throw error;
  }

  await connectDatabase(config.mongoUri);

  try {
    await Promise.all([User.init(), Event.init(), Offer.init()]);
    const summary = await seedDatabase();
    printSummary(summary);
  } finally {
    await mongoose.disconnect();
  }
}

if (require.main === module) {
  main().catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  });
}

module.exports = {
  seedDatabase,
  DEMO_PASSWORD,
  DEMO_STUDENTS,
  DEMO_BUSINESSES,
};
