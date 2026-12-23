import {
  DEFAULT_ABOUT,
  DEFAULT_CONTACT,
  DEFAULT_EC_MEMBERS,
  DEFAULT_HOME,
  DEFAULT_SOCIETIES,
} from "../data/defaultSeedData.js";
import AboutContent from "../models/AboutContent.js";
import ContactInfo from "../models/ContactInfo.js";
import ECMember from "../models/ECMember.js";
import HomeContent from "../models/HomeContent.js";
import Society from "../models/Society.js";

/**
 * Safely imports real IEEE VSSUT Student Branch data into MongoDB.
 * Uses $setOnInsert / empty-collection checks so existing live edits are never overwritten.
 */
export async function importDefaultData() {
  const summary = {
    home: "skipped",
    about: "skipped",
    contact: "skipped",
    ecMembersInserted: 0,
    ecMembersSkipped: false,
    societiesInserted: 0,
    societiesExisting: 0,
  };

  // 1. Singletons (insert only if missing)
  const homeRes = await HomeContent.updateOne(
    { key: "main" },
    { $setOnInsert: DEFAULT_HOME },
    { upsert: true }
  );
  summary.home = homeRes.upsertedCount > 0 ? "inserted" : "skipped";

  const aboutRes = await AboutContent.updateOne(
    { key: "main" },
    { $setOnInsert: DEFAULT_ABOUT },
    { upsert: true }
  );
  summary.about = aboutRes.upsertedCount > 0 ? "inserted" : "skipped";

  const contactRes = await ContactInfo.updateOne(
    { key: "main" },
    { $setOnInsert: DEFAULT_CONTACT },
    { upsert: true }
  );
  summary.contact = contactRes.upsertedCount > 0 ? "inserted" : "skipped";

  // 2. EC Members (only seed when collection is empty)
  const ecCount = await ECMember.countDocuments();
  if (ecCount === 0) {
    await ECMember.insertMany(DEFAULT_EC_MEMBERS);
    summary.ecMembersInserted = DEFAULT_EC_MEMBERS.length;
  } else {
    summary.ecMembersSkipped = true;
  }

  // 3. Societies (upsert by slug without overwriting existing docs)
  for (const soc of DEFAULT_SOCIETIES) {
    const res = await Society.updateOne(
      { slug: soc.slug },
      { $setOnInsert: soc },
      { upsert: true }
    );
    if (res.upsertedCount > 0) {
      summary.societiesInserted += 1;
    } else {
      summary.societiesExisting += 1;
    }
  }

  return summary;
}
