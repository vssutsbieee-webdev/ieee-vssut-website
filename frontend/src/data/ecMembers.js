/**
 * EC Members data for IEEE VSSUT Student Branch (Session 2026-2027).
 *
 * - Authorising Body: Faculty Counsellor & Faculty Advisors.
 * - Executive Committee (Student Branch & 6 Chapters/AGs): Names and posts
 *   extracted directly from the 2026-2027 group posters. Photos will be added later
 *   into each member's `photo` field.
 */

export const BRANCH_COUNSELLOR = {
  id: "harish-kumar-sahoo",
  name: "Prof. Harish Kumar Sahoo",
  role: "Branch Counselor",
  chapter: "IEEE VSSUT Student Branch",
  photo: "",
};

export const FACULTY_ADVISORS = [
  {
    id: "sarmila-garnaik",
    name: "Dr. Sarmila Garnaik",
    role: "Faculty Advisor",
    chapter: "IEEE VSSUT WIE AG",
    photo: "",
  },
  {
    id: "suvendu-narayan-mishra",
    name: "Dr. Suvendu Narayan Mishra",
    role: "Faculty Advisor",
    chapter: "IEEE VSSUT Student Branch",
    photo: "",
  },
  {
    id: "raseswari-pradhan",
    name: "Dr. Raseswari Pradhan",
    role: "Faculty Advisor",
    chapter: "IEEE VSSUT IES Student Chapter",
    photo: "",
  },
  {
    id: "pratyusha-pratik",
    name: "Mr. Pratyusha Pratik",
    role: "Faculty Advisor",
    chapter: "IEEE VSSUT Student Branch",
    photo: "",
  },
];

export const CHAPTER_COMMITTEES = [
  {
    id: "student-branch",
    label: "Student Branch",
    scopeLabel: "(At Student Branch)",
    faculty: {
      name: "Prof. Harish Kumar Sahoo",
      role: "Branch Counselor",
      photo: "",
    },
    groups: [
      {
        title: "Core Office Bearers",
        members: [
          { name: "U S Saisaurav", role: "Chair", photo: "" },
          { name: "Persis Rout", role: "Vice Chair", photo: "" },
          { name: "Biswajeet Sahoo", role: "Secretary (SC)", photo: "" },
          { name: "Raja Meher", role: "Secretary (SA)", photo: "" },
          { name: "Dibya Ranjan Lenka", role: "Webmaster", photo: "" },
          { name: "Rajesh Kumar Senapati", role: "Treasurer", photo: "" },
          { name: "Shubhendu Sa", role: "Treasurer", photo: "" },
        ],
      },
      {
        title: "Team Leads",
        members: [
          { name: "Adyasha Nayak", role: "Graphic Designing Lead", photo: "" },
          { name: "Muskan Singh", role: "Content Writing Lead", photo: "" },
          { name: "U S Saisaurav", role: "Video Editing Lead", photo: "" },
          { name: "Ruchi Pani", role: "Public Speaking Lead", photo: "" },
          { name: "Hari Shah", role: "Public Relations Lead", photo: "" },
          { name: "Biswajeet Sahoo", role: "Management Lead", photo: "" },
          {
            name: "Prabhu Kalyan Sethi",
            role: "Research & Analysis Lead",
            photo: "",
          },
        ],
      },
    ],
  },
  {
    id: "cass",
    label: "CASS",
    scopeLabel: "(At CASS Chapter)",
    faculty: {
      name: "Prof. Harish Kumar Sahoo",
      role: "Faculty Advisor",
      photo: "",
    },
    groups: [
      {
        title: "IEEE CASS VSSUT Chapter · 2026-2027",
        members: [
          { name: "Aditya Sudhanshu Sahu", role: "Chair", photo: "" },
          { name: "Hari Shah", role: "Vice Chair", photo: "" },
          { name: "Ankur Dasgupta", role: "Secretary (SC)", photo: "" },
          { name: "S Sahil Prusty", role: "Secretary (SA)", photo: "" },
          { name: "Smruti Ranjan Jena", role: "Webmaster", photo: "" },
          { name: "Shubhendu Sa", role: "Treasurer", photo: "" },
        ],
      },
    ],
  },
  {
    id: "cs",
    label: "CS",
    scopeLabel: "(At CS Chapter)",
    faculty: {
      name: "Prof. Harish Kumar Sahoo",
      role: "Faculty Advisor",
      photo: "",
    },
    groups: [
      {
        title: "IEEE Computer Society VSSUT Chapter · 2026-2027",
        members: [
          { name: "Sabyasachee Sahoo", role: "Chair", photo: "" },
          { name: "Tejaspini Bisoyi", role: "Vice Chair", photo: "" },
          {
            name: "Priyanka Priyadarsini Bej",
            role: "Secretary (SC)",
            photo: "",
          },
          { name: "Ayush Kumari", role: "Secretary (SA)", photo: "" },
          { name: "Suvam Sabyasachi Parida", role: "Web-Master", photo: "" },
          { name: "Debasish Muduli", role: "Treasurer", photo: "" },
        ],
      },
    ],
  },
  {
    id: "sensors-council",
    label: "Sensors Council",
    scopeLabel: "(At Sensors Council Chapter)",
    faculty: {
      name: "Prof. Harish Kumar Sahoo",
      role: "Faculty Advisor",
      photo: "",
    },
    groups: [
      {
        title: "IEEE Sensors Council VSSUT Chapter · 2026-2027",
        members: [
          { name: "Abhijeet Barua", role: "Chair", photo: "" },
          { name: "Smruti Ranjan Jena", role: "Vice Chair", photo: "" },
          { name: "Durga Prasad Mahapatra", role: "Secretary", photo: "" },
          { name: "Raja Meher", role: "Webmaster", photo: "" },
          { name: "Hari Prasad", role: "Treasurer", photo: "" },
        ],
      },
    ],
  },
  {
    id: "comsoc",
    label: "ComSoc",
    scopeLabel: "(At ComSoc Chapter)",
    faculty: {
      name: "Prof. Harish Kumar Sahoo",
      role: "Faculty Advisor",
      photo: "",
    },
    groups: [
      {
        title: "IEEE ComSoc VSSUT Chapter · 2026-2027",
        members: [
          { name: "B Kishan Dora", role: "Chair", photo: "" },
          { name: "Anil Kumar Senapati", role: "Vice Chair", photo: "" },
          {
            name: "Samikshya Smrutishikha Kar",
            role: "Secretary",
            photo: "",
          },
          { name: "Aryajyoti Biswal", role: "Webmaster", photo: "" },
          { name: "Hari Shah", role: "Treasurer", photo: "" },
        ],
      },
    ],
  },
  {
    id: "ies",
    label: "IES",
    scopeLabel: "(At IES Chapter)",
    faculty: {
      name: "Dr. Raseswari Pradhan",
      role: "Faculty Advisor",
      photo: "",
    },
    groups: [
      {
        title: "IEEE IES VSSUT Chapter · 2026-2027",
        members: [
          { name: "Kanheiya Kumar Dakua", role: "Chair", photo: "" },
          { name: "Muskan Singh", role: "Vice Chair", photo: "" },
          { name: "Om Bajrang Purohit", role: "Secretary", photo: "" },
          { name: "Rajesh Kumar Senapati", role: "Webmaster", photo: "" },
          { name: "Ayush Kumar Sahani", role: "Treasurer", photo: "" },
        ],
      },
    ],
  },
  {
    id: "wie",
    label: "WIE AG",
    scopeLabel: "(At WIE Affinity Group)",
    faculty: {
      name: "Dr. Sarmila Garnaik",
      role: "Faculty Advisor",
      photo: "",
    },
    groups: [
      {
        title: "IEEE WIE VSSUT Chapter · 2026-2027",
        members: [
          { name: "Aditi Saraph", role: "Chair", photo: "" },
          { name: "Persis Rout", role: "Vice Chair", photo: "" },
          { name: "Bishnupriya Samal", role: "Secretary", photo: "" },
          { name: "Aryajyoti Biswal", role: "Webmaster", photo: "" },
          { name: "Tejaspini Bisoyi", role: "Treasurer", photo: "" },
        ],
      },
    ],
  },
];
