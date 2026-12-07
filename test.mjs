import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { once } from "node:events";
import { profile, seed, penn, samples, rank, coverage } from "./domain.mjs";
test("Penn identity claims", () => {
  for (const [d, v, ok] of [
    ["upenn.edu", true, true],
    ["seas.upenn.edu", true, true],
    ["upenn.edu", false, false],
    ["notupenn.edu", true, false],
    ["upenn.edu.example", true, false],
  ])
    assert.equal(penn({ email: "student@" + d, hd: d, email_verified: v }), ok);
  assert.equal(
    penn({ email: "student@upenn.edu", email_verified: true }),
    false,
  );
});
test("Coverage, ranking factors, explanations, ties and 300-profile timing", () => {
  const me = profile("a", "A");
  me.saved = ["Robotics"];
  const base = {
      ...profile("b", "B"),
      skills: [],
      saved: [],
      learn: [],
      ambition: 1,
    },
    get = (p) => rank(me, [p], [])[0];
  const learner = { ...base, learn: ["Robotics"] };
  assert.deepEqual(coverage(me, [learner]).missing, [
    "Controls",
    "Optimization",
  ]);
  assert.match(get(learner).reason, /Open to learning Robotics/);
  assert.doesNotMatch(get(learner).reason, /Brings/);
  for (const p of [
    { ...base, skills: ["Controls"] },
    { ...base, saved: ["Robotics"] },
    { ...base, ambition: 3 },
    learner,
  ])
    assert.ok(get(p).score > get(base).score);
  assert.ok(get({ ...learner, willingness: 5 }).score > get(learner).score);
  assert.equal(
    rank(me, [{ ...base, id: "c" }, base, me], [])[0].person.id,
    "b",
  );
  me.team = ["b"];
  assert.equal(rank(me, [base], []).length, 0);
  const rows = Array.from({ length: 300 }, (_, i) => seed(i));
  const start = performance.now();
  assert.equal(rank(me, rows, []).length, 300);
  const ms = performance.now() - start;
  console.log("300 seeded candidates:", ms.toFixed(2), "ms");
  assert.ok(ms < 1000);
});
test("HTTP entry point, separate sessions, persistent records and five local extractions", async (t) => {
  const dir = await mkdtemp(path.join(tmpdir(), "partners-test-"));
  let child, url;
  async function start() {
    child = spawn(process.execPath, ["server.mjs"], {
      env: {
        ...process.env,
        DB_PATH: path.join(dir, "test.db"),
        NODE_ENV: "test",
        PORT: "0",
        DEMO_MODE: "1",
        LLM_API_KEY: "",
        GOOGLE_CLIENT_ID: "",
      },
      stdio: ["ignore", "pipe", "inherit"],
    });
    const [line] = await once(child.stdout, "data");
    url = "http://127.0.0.1:" + String(line).trim().split(" ").at(-1);
  }
  async function stop() {
    const done = once(child, "exit");
    child.kill();
    await done;
  }
  t.after(async () => {
    if (child?.exitCode === null && child?.signalCode === null) await stop();
    await rm(dir, { recursive: true, force: true });
  });
  await start();
  const http = (route, body, cookie = "") =>
    fetch(url + "/api/" + route, {
      method: body === undefined ? "GET" : "POST",
      headers: { "Content-Type": "application/json", cookie },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  const state = async (c) => (await http("state", undefined, c)).json();
  const post = async (r, b, c) =>
    assert.equal((await http(r, b, c)).status, 200);
  const login = async (account) =>
    (await http("demo", { account })).headers.get("set-cookie").split(";")[0];
  assert.match(await (await fetch(url)).text(), /Senior Design Partners/);
  assert.equal(
    (await http("team", { id: "demo-alex", add: true })).status,
    401,
  );
  const a = await login("alex"),
    j = await login("jules");
  const me = (await state(a)).me;
  assert.notEqual(me.profileComplete, true);
  assert.notEqual(me.projectChosen, true);
  await post(
    "profile",
    {
      ...me,
      name: "Demo Builder",
      bio: "I like pairing embedded software with practical hardware.",
      internships: "Embedded software intern",
      major: "Systems Engineering",
      skills: ["Controls"],
    },
    a,
  );
  await post("interest", { area: "Robotics", mode: "saved" }, a);
  await post("interest", { area: "Robotics", mode: "learn" }, a);
  await post("explore", { topics: ["Cybersecurity"] }, j);
  const exploratory = await state(j);
  assert.equal(exploratory.me.projectChosen, true);
  assert.deepEqual(exploratory.me.saved, ["Cybersecurity"]);
  assert.deepEqual(exploratory.me.needs, []);
  assert.match(exploratory.matches[0].reason, /Shared interest in Cybersecurity/);
  const other = (await state(j)).matches.find(
    (x) => x.person.name === "Demo Builder",
  );
  assert.ok(other);
  await post("team", { id: other.person.id, add: true }, j);
  const expected = [
    "Controls",
    "Accessibility",
    "Computer Vision",
    "Circuits",
    "Statistics",
  ];
  for (const [i, idea] of samples.entries()) {
    const s = performance.now();
    await post("idea", { idea }, a);
    const v = await state(a);
    assert.ok(v.me.needs.includes(expected[i]));
    assert.equal(v.me.projectChosen, true);
    assert.equal(v.me.source, "Local rules");
    console.log(
      "Local sample",
      i + 1,
      (performance.now() - s).toFixed(1),
      "ms",
    );
  }
  // Replace the project requirements, then add the top matching candidate.
  for (const skill of (await state(a)).me.needs)
    await post("requirement", { skill, add: false }, a);
  await post("requirement", { skill: "Circuits", add: true }, a);
  await post("requirement", { skill: "Circuits", add: true }, a);
  const circuits = await state(a);
  assert.deepEqual(circuits.me.needs, ["Circuits"]);
  const circuitMatch = circuits.matches[0];
  assert.ok(circuitMatch.person.skills.includes("Circuits"));
  assert.match(circuitMatch.reason, /Brings Circuits/);
  await post("team", { id: circuitMatch.person.id, add: true }, a);
  assert.deepEqual((await state(a)).coverage.covered, ["Circuits"]);
  await post("requirement", { skill: "Computer Vision", add: true }, a);
  const vision = await state(a);
  assert.notEqual(vision.matches[0].person.id, circuitMatch.person.id);
  assert.match(vision.matches[0].reason, /Brings Computer Vision/);
  assert.deepEqual(vision.coverage.missing, ["Computer Vision"]);
  assert.equal(
    (await http("requirement", { skill: "Unknown", add: true }, a)).status,
    400,
  );
  await stop();
  await start();
  const after = await state(a);
  assert.deepEqual(after.me.needs, ["Circuits", "Computer Vision"]);
  assert.deepEqual(after.me.learn, ["Robotics"]);
  assert.deepEqual(after.me.saved, ["Computer Vision"]);
  assert.equal(after.me.bio, "I like pairing embedded software with practical hardware.");
  assert.equal((await state(j)).team[0].internships, "Embedded software intern");
  assert.equal(after.me.name, "Demo Builder");
  assert.equal(after.me.profileComplete, true);
  assert.equal(after.me.projectChosen, true);
  assert.equal((await state(j)).team[0].contactEmail, undefined);
  assert.equal((await state(j)).team[0].id, me.id);
  await post("logout", {}, a);
  assert.equal((await state(a)).me, undefined);
});
