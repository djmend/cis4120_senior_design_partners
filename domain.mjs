export const areas = [
  [
    "Robotics",
    "Build machines that sense and move.",
    ["C++", "Controls", "Optimization"],
  ],
  [
    "Computer Vision",
    "Interpret images and motion.",
    ["Computer Vision", "Python"],
  ],
  [
    "Web Engineering",
    "Create connected applications.",
    ["React", "Databases", "APIs"],
  ],
  [
    "Machine Learning",
    "Learn patterns from data.",
    ["Machine Learning", "Python"],
  ],
  ["Embedded Systems", "Connect hardware and software.", ["Circuits", "C++"]],
  [
    "Human-Computer Interaction",
    "Design tools around people.",
    ["UX Design", "Accessibility"],
  ],
  [
    "Data Science",
    "Turn measurements into insights.",
    ["Statistics", "Visualization"],
  ],
  [
    "Cybersecurity",
    "Protect systems and information.",
    ["Security", "Networks"],
  ],
];
export const skills = [...new Set(areas.flatMap((a) => a[2]))];
export const samples = [
  "Autonomous robotic system for indoor navigation",
  "An accessible web app for finding campus study spaces",
  "Detect plant disease from leaf photos using computer vision",
  "A circuit board with embedded sensors for air quality",
  "Visualize trends in transit data with a statistics dashboard",
];
const patterns = [
  /robot|navigation|autonom/i,
  /vision|image|photo|camera/i,
  /web|app\b/i,
  /machine learning|predict|classif/i,
  /embed|circuit|sensor/i,
  /accessib|usability/i,
  /visualiz|statistic|data analysis/i,
  /security|network/i,
];
export const fallback = (idea) => [
  ...new Set(areas.flatMap((a, i) => (patterns[i].test(idea) ? a[2] : []))),
];
export function exploreTopics(person, topics) {
  const saved = [...new Set(topics)];
  return {
    ...person,
    saved,
    learn: person.learn.filter(topic => !saved.includes(topic)),
    idea: "",
    needs: [],
    source: "",
    projectChosen: true,
  };
}
export const demoAccounts = {
  "demo-alex": {
    name: "Alex Morgan",
    bio: "I like building robots that can help people navigate unfamiliar spaces. I’d love to work with someone who enjoys the hardware side as much as I enjoy writing the software.",
    internships: "Robotics engineering intern · Built test tools for indoor mapping",
    saved: ["Robotics", "Computer Vision"],
  },
  "demo-jules": {
    name: "Jules Park",
    bio: "I’m interested in accessible tools for everyday campus life. I enjoy taking a rough prototype into user testing and seeing what people actually do with it.",
    internships: "Product engineering intern · Prototyped accessible onboarding",
    saved: ["Human-Computer Interaction", "Web Engineering"],
  },
};
export function profile(id, name, kind = "demo") {
  return {
    id,
    kind,
    email: kind === "demo" ? id + "@demo.invalid" : "",
    major: "Computer Science",
    ambition: 3,
    willingness: 3,
    idea: kind === "demo" ? samples[0] : "",
    skills: kind === "demo" ? ["C++"] : [],
    saved: [],
    learn: [],
    needs: kind === "demo" ? fallback(samples[0]) : [],
    source: kind === "demo" ? "Local rules" : "",
    bio: "",
    internships: "",
    ...(kind === "demo" ? demoAccounts[id] : {}),
    name,
    team: [],
  };
}
export const suggestionLimit = 15;

const sampleBackgrounds = [
  [
    ["I like tuning small robots until they can navigate without a second try.", "Robotics intern · Wrote a hallway navigation test suite"],
    ["I enjoy diagnosing why a prototype behaves differently on the bench and in the field.", "Controls intern · Tuned a motion controller against real sensor logs"],
  ],
  [
    ["I’ve been experimenting with how cameras track objects under poor lighting.", "Computer vision intern · Built an image-quality evaluation tool"],
    ["I like turning noisy video into measurements a team can actually use.", "Imaging intern · Prototyped a Python pipeline for motion tracking"],
  ],
  [
    ["I like making complicated web tools feel quick and clear for the people using them.", "Full-stack intern · Built a dashboard backed by a search API"],
    ["I’m drawn to apps that replace messy spreadsheets with something people enjoy using.", "Software engineering intern · Designed a database for a scheduling tool"],
  ],
  [
    ["I enjoy figuring out what a model gets wrong before trying to make it bigger.", "Applied ML intern · Measured errors on an image classification model"],
    ["I like building small machine learning experiments with a clear way to measure success.", "ML engineering intern · Compared baseline models for a forecasting project"],
  ],
  [
    ["I’d love to build something physical where the circuit and firmware have to work together.", "Embedded systems intern · Brought up firmware on a sensor board"],
    ["I like working close to the hardware and making flaky prototypes reliable.", "Hardware test intern · Wrote a C++ harness for a low-power controller"],
  ],
  [
    ["I like watching people try a prototype and fixing the spots where they get stuck.", "UX design intern · Ran prototype sessions for a campus tool"],
    ["I’m interested in interfaces that work well with a keyboard or screen reader from day one.", "Accessibility intern · Audited and improved an onboarding flow"],
  ],
  [
    ["I like messy data, especially when the result can help someone make a decision.", "Data science intern · Visualized transit reliability across routes"],
    ["I’m interested in finding useful patterns and explaining how confident we should be in them.", "Analytics intern · Built uncertainty views for sensor measurements"],
  ],
  [
    ["I like tracing how systems talk to each other and where the assumptions break.", "Network security intern · Mapped and tested a lab network"],
  ],
];

export function seededBackground(i) {
  const variants = sampleBackgrounds[i % sampleBackgrounds.length];
  const [bio, internships] = variants[Math.floor(i / sampleBackgrounds.length) % variants.length];
  return { bio, internships };
}

export function seed(i) {
  const names = [
    "Avery",
    "Jordan",
    "Riley",
    "Morgan",
    "Taylor",
    "Alex",
    "Sasha",
    "Kai",
    "Emery",
    "Rowan",
    "Jules",
    "Casey",
  ];
  const surnames = [
    "Chen",
    "Patel",
    "Rivera",
    "Lee",
    "Singh",
    "Park",
    "Brooks",
    "Diaz",
    "Nguyen",
    "Reed",
    "Ali",
    "Lin",
    "Kim",
    "Shah",
    "Price",
    "Garcia",
    "Lopez",
    "Cruz",
    "Davis",
    "Ross",
    "Choi",
    "Wong",
    "Bell",
    "Shin",
    "Wu",
  ];
  const p = profile(
    "seed-" + String(i).padStart(3, "0"),
    names[i % 12] + " " + surnames[Math.floor(i / 12)],
    "synthetic",
  );
  Object.assign(p, {
    ...seededBackground(i),
    skills: [...areas[i % 8][2]],
    saved: [areas[i % 8][0]],
    learn: [areas[(i + 1) % 8][0]],
    ambition: 1 + (i % 5),
    willingness: 1 + (Math.floor(i / 5) % 5),
    major: [
      "Computer Science",
      "Electrical Engineering",
      "Mechanical Engineering",
      "Systems Engineering",
    ][i % 4],
  });
  return p;
}
export function coverage(me, team) {
  const held = new Set([...me.skills, ...team.flatMap((p) => p.skills)]);
  return {
    covered: me.needs.filter((s) => held.has(s)),
    missing: me.needs.filter((s) => !held.has(s)),
  };
}
export function rank(me, candidates, team) {
  const { missing } = coverage(me, team);
  return candidates
    .filter((p) => p.id !== me.id && !me.team.includes(p.id))
    .map((p) => {
      const fills = missing.filter((s) => p.skills.includes(s)),
        shared = p.saved.filter((a) => me.saved.includes(a));
      const learning = p.learn.filter((a) =>
        areas
          .find((x) => x[0] === a)?.[2]
          .some((s) => missing.includes(s) && !p.skills.includes(s)),
      );
      const ambition = 4 - Math.abs(me.ambition - p.ambition);
      const score =
        (50 * fills.length) / Math.max(missing.length, 1) +
        (20 * shared.length) / Math.max(me.saved.length, 1) +
        5 * ambition +
        (learning.length ? 2 * p.willingness : 0);
      const reasons = [
        fills.length && "Brings " + fills.join(", "),
        shared.length && "Shared interest in " + shared.join(", "),
        ambition > 0 &&
          "Ambition " + p.ambition + "/5 (yours " + me.ambition + "/5)",
        learning.length &&
          "Open to learning " +
            learning.join(", ") +
            " (" +
            p.willingness +
            "/5)",
      ].filter(Boolean);
      return {
        person: p,
        score,
        reason: reasons.join(" · ") || "No overlapping match factors yet",
      };
    })
    .sort(
      (a, b) => b.score - a.score || a.person.id.localeCompare(b.person.id),
    );
}
export function penn(claims) {
  const domain = claims?.email?.split("@")[1]?.toLowerCase();
  return (
    claims?.email_verified === true &&
    claims?.email?.split("@").length === 2 &&
    typeof claims.hd === "string" &&
    [domain, claims.hd.toLowerCase()].every(
      (d) => d === "upenn.edu" || d?.endsWith(".upenn.edu"),
    )
  );
}
