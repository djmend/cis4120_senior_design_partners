// Standalone demonstration only. The normal build always calls the authenticated server.
import { profile, seed, rank, coverage, fallback, exploreTopics, demoAccounts } from "./domain.mjs";
const seeds = Array.from({ length: 300 }, (_, i) => seed(i));
const recordsKey = "sdp.studio.demo.v1",
  sessionKey = recordsKey + ".account";
const defaultAccounts = () => Object.fromEntries(
  Object.entries(demoAccounts).map(([id, {name}]) => [id, profile(id, name)]),
);
let memory = defaultAccounts(),
  session = "";
function read() {
  try {
    const stored = JSON.parse(localStorage.getItem(recordsKey));
    if (!stored) return memory;
    const records = defaultAccounts();
    for (const [id, person] of Object.entries(stored)) {
      records[id] = { ...records[id], ...person };
    }
    return records;
  } catch {
    return memory;
  }
}
function save(records) {
  memory = records;
  try {
    localStorage.setItem(recordsKey, JSON.stringify(records));
  } catch {}
}
function account() {
  try {
    return sessionStorage.getItem(sessionKey) || session;
  } catch {
    return session;
  }
}
function login(id) {
  session = id;
  try {
    sessionStorage.setItem(sessionKey, id);
  } catch {}
}
export default async function api(route, b) {
  const records = read(),
    id = account(),
    me = records[id];
  if (route === "state") {
    const config = { demo: true, live: false, google: "", offline: true };
    if (!me) return { config };
    const people = [...seeds, ...Object.values(records)],
      team = people.filter((p) => me.team.includes(p.id));
    const start = performance.now(),
      matches = rank(me, people, team);
    return {
      config,
      me,
      team,
      matches,
      elapsed: performance.now() - start,
      coverage: coverage(me, team),
    };
  }
  if (route === "demo") {
    if (!["alex", "jules"].includes(b.account))
      throw Error("Choose a demo account.");
    const key = "demo-" + b.account;
    records[key] ??= profile(
      key,
      b.account === "alex" ? "Alex Morgan" : "Jules Park",
    );
    save(records);
    login(key);
    return;
  }
  if (!me) throw Error("Choose a demo account.");
  if (route === "logout") {
    login("");
    return;
  }
  if (route === "requirement") {
    me.needs = me.needs.filter((s) => s !== b.skill);
    if (b.add) me.needs.push(b.skill);
  } else if (route === "team") {
    me.team = me.team.filter((s) => s !== b.id);
    if (b.add) me.team.push(b.id);
  } else if (route === "interest") {
    for (const k of ["learn", "saved"])
      me[k] = me[k].filter((a) => a !== b.area);
    if (b.mode !== "none") me[b.mode].push(b.area);
  } else if (route === "profile") {
    me.profileComplete = true;
    for (const k of ["name", "major", "skills", "ambition", "willingness", "bio", "internships"])
      if (b[k] !== undefined) me[k] = b[k];
  } else if (route === "explore") {
    if (me.projectChosen === true || !b.topics.length) throw Error("Choose topics during project setup.");
    records[id] = exploreTopics(me, b.topics);
  } else if (route === "idea") {
    me.idea = b.idea;
    me.projectChosen = true;
    me.needs = fallback(b.idea);
    me.source = "Local rules";
  } else throw Error("Unavailable in the offline demo.");
  save(records);
}
