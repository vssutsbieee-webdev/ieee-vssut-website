import dotenv from "dotenv";
import mongoose from "mongoose";
import {
  BRANCH_COUNSELLOR,
  CHAPTER_COMMITTEES,
  FACULTY_ADVISORS,
} from "../../frontend/src/data/ecMembers.js";
import { EVENTS } from "../../frontend/src/data/events.js";
import { bootstrapSuperAdmins } from "./config/bootstrapSuperAdmins.js";
import { connectDB } from "./config/db.js";
import AboutContent from "./models/AboutContent.js";
import Achievement from "./models/Achievement.js";
import ContactInfo from "./models/ContactInfo.js";
import ECMember from "./models/ECMember.js";
import Event from "./models/Event.js";
import GalleryItem from "./models/GalleryItem.js";
import HomeContent from "./models/HomeContent.js";
import Society from "./models/Society.js";

dotenv.config();

const DEFAULT_SOCIETIES = [
  {
    slug: "cass",
    code: "CASS",
    name: "Circuits and Systems Society",
    type: "Society",
    description:
      "Focusing on theory, analysis, design, and implementation of circuits and complex systems.",
    facultyAdvisor: "Prof. Harish Kumar Sahoo",
    leads: ["Aditya Sudhanshu Sahu"],
    order: 1,
  },
  {
    slug: "cs",
    code: "CS",
    name: "Computer Society",
    type: "Society",
    description:
      "Advancing software engineering, computing, AI, algorithms, and developer communities on campus.",
    facultyAdvisor: "Prof. Harish Kumar Sahoo",
    leads: ["Sabyasachee Sahoo"],
    order: 2,
  },
  {
    slug: "sensors-council",
    code: "Sensors Council",
    name: "IEEE Sensors Council",
    type: "Council",
    description:
      "Exploring sensing technologies, instrumentation, IoT hardware, and embedded systems.",
    facultyAdvisor: "Prof. Harish Kumar Sahoo",
    leads: ["Abhijeet Barua"],
    order: 3,
  },
  {
    slug: "comsoc",
    code: "ComSoc",
    name: "Communications Society",
    type: "Society",
    description:
      "Dedicated to telecommunications, networking, wireless systems, and signal transmission.",
    facultyAdvisor: "Prof. Harish Kumar Sahoo",
    leads: ["B Kishan Dora"],
    order: 4,
  },
  {
    slug: "ies",
    code: "IES",
    name: "Industrial Electronics Society",
    type: "Society",
    description:
      "Bridging power electronics, industrial automation, robotics, and control systems.",
    facultyAdvisor: "Dr. Raseswari Pradhan",
    leads: ["Kanheiya Kumar Dakua"],
    order: 5,
  },
  {
    slug: "wie",
    code: "WIE AG",
    name: "Women in Engineering Affinity Group",
    type: "Affinity Group",
    description:
      "Supporting, mentoring, and inspiring women in engineering and technology at VSSUT.",
    facultyAdvisor: "Dr. Sarmila Garnaik",
    leads: ["Aditi Saraph"],
    order: 6,
  },
];

const DEFAULT_GALLERY = [
  {
    title: "VSSUT Campus — Siddhi Vihar Gate",
    imageUrl: "/images/hero-campus.jpg",
    category: "Campus",
    eventTag: "VSSUT Burla",
    date: "2026",
    caption: "Main entrance gate of Veer Surendra Sai University of Technology, Burla.",
    featured: true,
    order: 1,
  },
  {
    title: "Biju Patnaik E-Learning Center",
    imageUrl: "/images/about-campus.jpg",
    category: "Campus",
    eventTag: "Infrastructure",
    date: "2026",
    caption: "E-Learning Center at VSSUT Burla hosting workshops and seminars.",
    featured: true,
    order: 2,
  },
  {
    title: "YESIST12 2026 Spotlight",
    imageUrl: "/images/event-spotlight.jpg",
    category: "Achievements",
    eventTag: "YESIST12 2026",
    date: "2026",
    caption: "VSSUT IEEE Society representing the branch at Jakarta, Indonesia.",
    featured: true,
    order: 3,
  },
];

const DEFAULT_ACHIEVEMENTS = [
  {
    title: "YESIST12 2026 International Showcase",
    description:
      "VSSUT IEEE students presented their engineering projects at IEEE YESIST12 2026 in Jakarta, Indonesia.",
    year: "2026",
    date: "2026",
    recipient: "IEEE VSSUT Student Branch Team",
    awardType: "International Representation",
    imageUrl: "/images/event-spotlight.jpg",
    order: 1,
  },
  {
    title: "Active Multi-Society Student Branch",
    description:
      "Expanded to 5 technical societies & councils (CASS, CS, Sensors Council, ComSoc, IES) alongside the WIE Affinity Group.",
    year: "2026",
    date: "2026-2027",
    recipient: "IEEE VSSUT SB",
    awardType: "Branch Milestone",
    imageUrl: "",
    order: 2,
  },
  {
    title: "Annual Hands-On Technical Series",
    description:
      "Consistent campus-wide workshops, expert seminars, and collaborative student competitions throughout the academic session.",
    year: "2025-2026",
    date: "2025-2026",
    recipient: "Chapters & Student Leads",
    awardType: "Technical Outreach",
    imageUrl: "",
    order: 3,
  },
];

async function runSeed() {
  if (!process.env.MONGO_URI) {
    console.error("Error: MONGO_URI is not set in backend/.env");
    process.exit(1);
  }

  await connectDB();
  await bootstrapSuperAdmins();

  // 1. HomeContent
  await HomeContent.findOneAndUpdate(
    { key: "main" },
    {
      $setOnInsert: {
        key: "main",
        slides: [
          {
            eyebrow: "IEEE STUDENT BRANCH / VSSUT BURLA",
            title: "Advancing Technology for Humanity",
            subtitle:
              "A student-led community at Veer Surendra Sai University of Technology, where curiosity becomes practical engineering and lasting connections.",
            imageUrl: "/images/hero-campus.jpg",
            caption: "VSSUT CAMPUS, BURLA",
            ctaLabel: "Explore the branch",
            ctaLink: "/about",
            secondaryCtaLabel: "Join IEEE",
            secondaryCtaLink: "#membership",
            order: 1,
            active: true,
          },
          {
            eyebrow: "CAMPUS SPOTLIGHT / 2026",
            title: "VSSUT IEEE at YESIST12 Jakarta",
            subtitle:
              "Our student innovators showcased practical engineering solutions on an international stage in Indonesia.",
            imageUrl: "/images/event-spotlight.jpg",
            caption: "JAKARTA, INDONESIA · 2026",
            ctaLabel: "View Events",
            ctaLink: "/events",
            secondaryCtaLabel: "Explore Gallery",
            secondaryCtaLink: "/gallery",
            order: 2,
            active: true,
          },
        ],
        overviewEyebrow: "ABOUT VSSUT SB",
        overviewHeading: "Welcome to IEEE VSSUT",
        overviewPara1:
          "We bring students together to learn by doing, exchange ideas across disciplines, and take their first steps into the global IEEE community.",
        overviewPara2:
          "Based in Burla, Odisha, our branch connects campus learning with hands-on projects, technical talks, and professional development.",
        overviewImageUrl: "/images/about-campus.jpg",
        overviewCaption: "Veer Surendra Sai University of Technology, Burla",
        universityUrl: "https://www.vssut.ac.in",
      },
    },
    { upsert: true }
  );

  // 2. AboutContent
  await AboutContent.findOneAndUpdate(
    { key: "main" },
    {
      $setOnInsert: {
        key: "main",
        bannerEyebrow: "ABOUT VSSUT SB",
        bannerTitle: "Welcome to IEEE VSSUT",
        bannerDescription:
          "A student-led technical community at Veer Surendra Sai University of Technology, Burla, connecting classroom fundamentals with practical engineering.",
        cardLabel: "AT A GLANCE",
        cardTitle: "VSSUT, Burla · Odisha",
        cardText:
          "Student-run IEEE Student Branch promoting hands-on learning, technical chapters, and professional development.",
        sectionEyebrow: "WHO WE ARE",
        sectionHeading: "Engineering beyond the classroom",
        paragraphs: [
          "IEEE VSSUT Student Branch brings together students across disciplines to learn by building, exchange technical ideas, and take their first steps into the global IEEE professional community.",
          "Through workshops, guest lectures, student-led projects, and chapter activities, members gain practical experience while contributing to an active campus culture of innovation.",
        ],
        imageUrl: "/images/about-campus.jpg",
        imageCaption: "Veer Surendra Sai University of Technology, Burla",
        universityUrl: "https://www.vssut.ac.in",
        pillars: [
          {
            number: "01",
            title: "Vision",
            description:
              "Foster a collaborative student engineering community rooted in curiosity, ethics, and real-world problem solving.",
          },
          {
            number: "02",
            title: "Mission",
            description:
              "Connect VSSUT students with practical workshops, research exposure, mentorship, and the global IEEE network.",
          },
          {
            number: "03",
            title: "Affiliation",
            description:
              "Student Branch at Veer Surendra Sai University of Technology (VSSUT), Burla, Sambalpur, Odisha.",
          },
        ],
        stats: [
          { label: "Societies & Councils", value: "5" },
          { label: "Affinity Groups", value: "1 (WIE)" },
          { label: "Active Session", value: "2026-27" },
        ],
      },
    },
    { upsert: true }
  );

  // 3. ContactInfo
  await ContactInfo.findOneAndUpdate(
    { key: "main" },
    {
      $setOnInsert: {
        key: "main",
        organizationName: "IEEE VSSUT Student Branch",
        addressLines: [
          "Veer Surendra Sai University of Technology",
          "Siddhi Vihar, Burla",
          "Sambalpur, Odisha 768018, India",
        ],
        emails: ["vssutsbieee@gmail.com"],
        phones: [],
        universityContactUrl: "https://www.vssut.ac.in/contact-us.php",
        mapEmbedUrl: "",
        campusImageUrl: "/images/about-campus.jpg",
        campusCaption:
          "Veer Surendra Sai University of Technology, Burla, Odisha 768018",
        socialLinks: [
          { label: "IEEE.org", url: "https://www.ieee.org" },
          { label: "VSSUT", url: "https://www.vssut.ac.in" },
        ],
      },
    },
    { upsert: true }
  );

  // 4. EC Members (only seed if collection is empty so edits are never overwritten)
  const ecCount = await ECMember.countDocuments();
  if (ecCount === 0) {
    const docs = [];
    docs.push({
      name: BRANCH_COUNSELLOR.name,
      role: BRANCH_COUNSELLOR.role,
      section: "authorising_body",
      groupKey: "branch-counsellor",
      chapterLabel: BRANCH_COUNSELLOR.chapter || "IEEE VSSUT Student Branch",
      photo: BRANCH_COUNSELLOR.photo || "",
      order: 1,
    });
    FACULTY_ADVISORS.forEach((adv, idx) => {
      docs.push({
        name: adv.name,
        role: adv.role,
        section: "authorising_body",
        groupKey: "faculty-advisors",
        chapterLabel: adv.chapter || "",
        photo: adv.photo || "",
        order: idx + 1,
      });
    });
    CHAPTER_COMMITTEES.forEach((chapter) => {
      const section =
        chapter.id === "student-branch" ? "student_branch" : "chapter";
      let order = 1;
      chapter.groups.forEach((grp) => {
        grp.members.forEach((m) => {
          docs.push({
            name: m.name,
            role: m.role,
            section,
            groupKey: chapter.id,
            subGroup: grp.title,
            chapterLabel: chapter.label,
            photo: m.photo || "",
            session: "2026-2027",
            order: order++,
          });
        });
      });
    });
    await ECMember.insertMany(docs);
    console.log(`Seeded ${docs.length} EC Member records`);
  } else {
    console.log(`ECMember collection already has ${ecCount} records — skipping`);
  }

  // 5. Events (upsert by slug)
  for (let i = 0; i < EVENTS.length; i++) {
    const ev = EVENTS[i];
    await Event.findOneAndUpdate(
      { slug: ev.id },
      {
        $setOnInsert: {
          slug: ev.id,
          title: ev.title,
          status: ev.status,
          category: ev.shortLabel || "General",
          dateRange: ev.dateRange,
          displayDate: ev.displayDate,
          time: ev.time,
          venue: ev.venue,
          managedBy: ev.managedBy,
          poster: ev.poster || "",
          theme: ev.theme || "navy",
          shortLabel: ev.shortLabel || "IEEE VSSUT SB",
          description: ev.description,
          registrationUrl: ev.registrationUrl || "",
          contact: ev.contact || "",
          order: i + 1,
        },
      },
      { upsert: true }
    );
  }
  console.log(`Ensured ${EVENTS.length} Event records`);

  // 6. Societies (upsert by slug)
  for (const soc of DEFAULT_SOCIETIES) {
    await Society.findOneAndUpdate(
      { slug: soc.slug },
      { $setOnInsert: soc },
      { upsert: true }
    );
  }
  console.log(`Ensured ${DEFAULT_SOCIETIES.length} Society records`);

  // 7. Gallery
  const galleryCount = await GalleryItem.countDocuments();
  if (galleryCount === 0) {
    await GalleryItem.insertMany(DEFAULT_GALLERY);
    console.log(`Seeded ${DEFAULT_GALLERY.length} Gallery items`);
  }

  // 8. Achievements
  const achCount = await Achievement.countDocuments();
  if (achCount === 0) {
    await Achievement.insertMany(DEFAULT_ACHIEVEMENTS);
    console.log(`Seeded ${DEFAULT_ACHIEVEMENTS.length} Achievement records`);
  }

  console.log("Seed complete!");
  await mongoose.disconnect();
}

runSeed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
