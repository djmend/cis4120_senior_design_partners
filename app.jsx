import api from "./api.mjs";
import { flushSync } from "react-dom";
import React, { useState, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  Boxes,
  LayoutDashboard,
  Compass,
  Users,
  SlidersHorizontal,
  LogOut,
  Mail,
  ChevronLeft,
  ChevronRight,
  Network,
  ScanEye,
  Globe,
  BrainCircuit,
  Cpu,
  MousePointer2,
  ChartColumn,
  Shield,
  Bookmark,
  Plus,
  Layers3,
  Check,
} from "lucide-react";
import "@fontsource/inter/latin-400.css";
import "@fontsource/inter/latin-600.css";
import "./style.css";
import "./studio.css";
import Workbench, { Material, skillName } from "./Workbench.jsx";
import { areas, samples, skills, suggestionLimit } from "./domain.mjs";
const icons = [
  Network,
  ScanEye,
  Globe,
  BrainCircuit,
  Cpu,
  MousePointer2,
  ChartColumn,
  Shield,
];
const tabs = [
  ["Workbench", LayoutDashboard],
  ["Explore interests", Compass],
  ["Potential team", Users],
  ["My profile", SlidersHorizontal],
];
function Brand() {
  return (
    <div className="brand">
      <span className="brand-name">Senior Design Partners <span>at Penn</span></span>
    </div>
  );
}
function App() {
  const [state, set] = useState(null),
    [page, go] = useState(
      location.hash === "#hello" ? "Hello styles" : "Workbench",
    ),
    [error, err] = useState(""),
    [busy, lock] = useState(false),
    [notice, note] = useState(""),
    [contact, setContact] = useState(null);
  const rail = useRef(null),
    google = useRef(null);
  async function refresh(animate = false) {
    const data = await api("state");
    if (
      animate &&
      document.startViewTransition &&
      !matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      const transition = document.startViewTransition(() =>
        flushSync(() => set(data)),
      );
      await transition.updateCallbackDone;
    } else set(data);
  }
  useEffect(() => {
    refresh().catch((e) => err(e.message));
  }, []);
  async function act(route, body, msg) {
    err("");
    note("");
    lock(true);
    try {
      await api(route, body);
      await refresh(route === "requirement" || route === "team");
      if (msg) note(msg);
      return true;
    } catch (e) {
      err(e.message);
      return false;
    } finally {
      lock(false);
    }
  }
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => note(""), 2400);
    return () => clearTimeout(timer);
  }, [notice]);
  const me = state?.me;
  useEffect(() => {
    if (!state?.config.google || me || page === "Hello styles") return;
    let active = true;
    function init() {
      if (!active || !google.current) return;
      window.google.accounts.id.initialize({
        client_id: state.config.google,
        callback: (r) => act("google", { credential: r.credential }),
      });
      window.google.accounts.id.renderButton(google.current, {
        theme: "outline",
        size: "large",
      });
    }
    let s;
    if (window.google?.accounts) init();
    else {
      s = document.createElement("script");
      s.src = "https://accounts.google.com/gsi/client";
      s.onload = init;
      s.onerror = () => err("Google sign-in could not load.");
      document.head.append(s);
    }
    return () => {
      active = false;
      s?.remove();
    };
  }, [state?.config.google, !!me, page]);
  function nav(p) {
    go(p);
    history.replaceState(
      null,
      "",
      p === "Hello styles" ? "#hello" : location.pathname,
    );
    note("");
    err("");
    window.scrollTo(0, 0);
  }
  const message = (
    <div className="feedback" aria-live="polite">
      {error && <p className="error">{error}</p>}
      {notice && <p className="notice">{notice}</p>}
    </div>
  );
  if (page === "Hello styles")
    return (
      <main>
        <Brand />
        <h1>Hello World</h1>
        <h2>Hello styles</h2>
        <div className="grid">
          {[
            "Ink Black #031927",
            "Air Force Blue #508aa8",
            "Baby Blue #9dd1f1",
            "Pale Sky #c8e0f4",
            "Brick Ember #ba1200",
          ].map((s) => (
            <article key={s}>
              <div style={{ height: 48, background: s.split(" ").at(-1) }} />
              {s}
            </article>
          ))}
        </div>
        {[14, 16, 24].map((n) => (
          <p key={n} style={{ fontSize: n }}>
            Inter Regular {n}px · <strong>Inter Semi Bold {n}px</strong>
          </p>
        ))}
        <section className="guide">
          <h2>Skill materials</h2>
          <div className="glassboard">
            <div className="set">
              <span className="piece held">C++ · Covered</span>
              <span className="piece needed">Controls · Still needed</span>
            </div>
          </div>
          <p>
            Glass edges and a lifted surface identify movable skills. Covered
            skills use a deeper blue. Each change also appears as text in Team
            coverage. Reduced motion follows your device setting.
          </p>
        </section>
        <ChevronLeft />
        <ChevronRight />
        <p>
          <button onClick={() => nav("Workbench")}>Return to app</button>
        </p>
      </main>
    );
  if (!state)
    return (
      <main>
        <Brand />
        {message}
        <p>Opening workspace…</p>
        <button onClick={() => refresh().catch((e) => err(e.message))}>
          Retry
        </button>
      </main>
    );
  if (!me)
    return (
      <div className="login">
        <section className="cover">
          <Brand />
          <div className="cover-content">
            <Material />
            <h1>Find your project people.</h1>
          </div>
        </section>
        <section className="access">
          <h2>{state.config.demo ? "Choose a demo account" : "Sign in"}</h2>
          {state.config.google && <p>Use your Penn Google account.</p>}
          <div ref={google} />
          {!state.config.google && !state.config.demo && (
            <p className="muted">
              Penn sign-in requires a configured Google client.
            </p>
          )}
          {state.config.demo && (
            <>
              {["alex", "jules"].map((x, i) => (
                <button
                  className={"account " + (!i ? "primary" : "")}
                  key={x}
                  disabled={busy}
                  onClick={() => act("demo", { account: x })}
                >
                  Continue as {i ? "Jules Park" : "Alex Morgan"}
                </button>
              ))}
            </>
          )}
          {message}
          <button className="link" onClick={() => nav("Hello styles")}>
            Hello World & styles
          </button>
        </section>
      </div>
    );
  if (me.profileComplete !== true) {
    return (
      <main className="profile-setup">
        <Brand />
        <h1>Set up your profile</h1>
        {message}
        <Profile key={me.id} me={me} act={act} busy={busy} setup />
      </main>
    );
  }

  if (me.projectChosen !== true) {
    return (
      <main className="profile-setup">
        <Brand />
        <h1>Choose your project idea</h1>
        {message}
        <ProjectIdeaSetup key={me.id} me={me} act={act} busy={busy} />
      </main>
    );
  }

  const rankedSuggestions = state.matches.slice(0, suggestionLimit);
  const teamSuggestions = [
    ...state.matches.filter(({ person }) => person.kind === "demo"),
    ...rankedSuggestions.filter(({ person }) => person.kind !== "demo"),
  ].slice(0, suggestionLimit);

  function person(p, reason, added, expanded = false) {
    return (
      <article
        className={expanded ? "person profile-card" : "person"}
        key={p.id}
        style={{ viewTransitionName: "candidate-" + CSS.escape(p.id) }}
      >
        <div className="identity">
          <div className="avatar">
            {p.name
              .split(" ")
              .map((n) => n[0])
              .slice(0, 2)
              .join("")}
          </div>
          <div>
            <h3>{p.name}</h3>
            <span>{p.major}</span>
          </div>
        </div>
        {reason && (
          <p className="fit">
            {reason.split(" · ")[0].replace(/Circuits/g, "circuit design")}
          </p>
        )}
        {!expanded && p.bio && <p className="candidate-bio">{p.bio}</p>}
        {expanded && (p.bio || p.internships || p.saved.length > 0) && (
          <dl className="profile-background">
            {p.bio && <div><dt>About me</dt><dd>{p.bio}</dd></div>}
            {p.internships && <div><dt>Past internships</dt><dd>{p.internships}</dd></div>}
            {p.saved.length > 0 && <div><dt>Interested in</dt><dd>{p.saved.join(", ")}</dd></div>}
          </dl>
        )}
        <details className="student-detail">
          <summary>Profile &amp; fit</summary>
          <p>
            {p.kind === "synthetic"
              ? "Synthetic profile"
              : p.kind === "demo"
                ? "Demo account"
                : "Penn account"}
          </p>
          <dl>
            {[
              ["Current skills", p.skills.map(skillName).join(", ")],
              ...(!expanded && p.internships ? [["Past internships", p.internships]] : []),
              ...(!expanded ? [["Interests", p.saved.join(", ")]] : []),
              ["Wants to learn", p.learn.join(", ")],
              ["Ambition", p.ambition + "/5"],
              ["Willingness to learn", p.willingness + "/5"],
            ].map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value || "None listed"}</dd>
              </div>
            ))}
          </dl>
          {reason && <p>{reason.replace(/Circuits/g, "circuit design")}</p>}
        </details>
        {added && (
          <button className="primary" onClick={() => setContact(p)}>
            <Mail size={16} aria-hidden="true" /> Contact
            <span className="visually-hidden"> {p.name}</span>
          </button>
        )}
        <button
          disabled={busy}
          onClick={() =>
            act(
              "team",
              { id: p.id, add: !added },
              added
                ? "Removed from potential team."
                : "Added to potential team.",
            )
          }
        >
          {added ? (
            "Remove from team"
          ) : (
            <>
              <Plus size={16} />
              Add to team
            </>
          )}
        </button>
      </article>
    );
  }
  return (
    <div className="shell">
      <header className="topbar">
        <Brand />
        <nav aria-label="Workspace">
          {tabs.map(([t, I]) => (
            <button
              key={t}
              aria-current={page === t ? "page" : undefined}
              onClick={() => nav(t)}
            >
              <I size={17} aria-hidden="true" />
              {t}
              {t === "Potential team" && me.team.length > 0 && (
                <em>{me.team.length}</em>
              )}
            </button>
          ))}
        </nav>
        <details className="user-menu">
          <summary>{me.name}</summary>
          <div>
            <span>
              {state.config.offline
                ? "Offline demo · browser storage"
                : me.kind === "demo"
                  ? "Synthetic demo account"
                  : "Penn account"}
            </span>
            <button onClick={() => nav("Hello styles")}>
              Hello World & styles
            </button>
            <button disabled={busy} onClick={() => act("logout", {})}>
              <LogOut size={14} />
              Sign out
            </button>
          </div>
        </details>
      </header>
      <div className="work">
        <main>
          {page !== "Workbench" && <h1>{page}</h1>}
          {message}
          {page === "Workbench" && (
            <Workbench
              key={me.id}
              {...{ state, act, busy, nav, renderPerson: person }}
              savedTeam={state.team.length > 0 && (
                <section className="saved-team" aria-labelledby="saved-team-heading">
                  <h2 id="saved-team-heading">Potential team</h2>
                  <div className="grid">{state.team.map(p => person(p, "", true))}</div>
                </section>
              )}
            />
          )}
          {page === "Potential team" && (
            <>
              {state.team.length ? (
                <div className="grid team-cards">
                  {state.team.map(p => person(p, "", true, true))}
                </div>
              ) : <p>No teammates added yet.</p>}
              {teamSuggestions.length > 0 && (
                <section className="team-suggestions" aria-labelledby="team-suggestions-heading">
                  <h2 id="team-suggestions-heading">Suggested teammates</h2>
                  <div className="grid team-cards">
                    {teamSuggestions.map(({ person: candidate, reason }) =>
                      person(candidate, reason, false, true)
                    )}
                  </div>
                </section>
              )}
            </>
          )}
          {page === "Explore interests" && (
            <>
              <p>
                Save areas that interest you or choose what you want to learn.
              </p>
              <div className="title">
                <h2>Technical areas</h2>
                <div>
                  <button
                    aria-label="Previous areas"
                    onClick={() =>
                      rail.current.scrollBy({ left: -320, behavior: "smooth" })
                    }
                  >
                    <ChevronLeft />
                  </button>{" "}
                  <button
                    aria-label="Next areas"
                    onClick={() =>
                      rail.current.scrollBy({ left: 320, behavior: "smooth" })
                    }
                  >
                    <ChevronRight />
                  </button>
                </div>
              </div>
              <div ref={rail} className="rail">
                {areas.map(([a, desc], i) => {
                  const I = icons[i];
                  return (
                    <article key={a}>
                      <div className={"art tone" + (i % 3)}>
                        <I size={55} strokeWidth={1.25} />
                      </div>
                      <h3>{a}</h3>
                      <p>{desc}</p>
                      {[
                        ["saved", "Save Interest"],
                        ["learn", "Want to Learn"],
                      ].map(([k, label]) => (
                        <label className="choice" key={k}>
                          <input
                            type="checkbox"
                            checked={me[k].includes(a)}
                            disabled={busy}
                            onChange={() =>
                              act("interest", {
                                area: a,
                                mode: me[k].includes(a) ? "none" : k,
                              })
                            }
                          />
                          {label}
                        </label>
                      ))}
                    </article>
                  );
                })}
              </div>
              <section className="panel">
                <h2>Your interests</h2>
                <p>Saved · {me.saved.join(", ") || "None yet"}</p>
                <p>Want to learn · {me.learn.join(", ") || "None yet"}</p>
              </section>
            </>
          )}
          {page === "My profile" && (
            <Profile
              key={me.id}
              {...{ me, act, busy, live: state.config.live }}
            />
          )}
        </main>
      </div>
      {contact && <ContactDialog person={contact} me={me} close={() => setContact(null)} />}
    </div>
  );
}
function ProjectIdeaSetup({ me, act, busy }) {
  const [idea, setIdea] = useState(me.idea === samples[0] ? "" : me.idea);
  const [mode, setMode] = useState("idea");
  const [topics, setTopics] = useState(me.saved);
  const exploring = mode === "topics";
  return (
    <form
      className="panel"
      onSubmit={(event) => {
        event.preventDefault();
        if (exploring) {
          act("explore", { topics });
        } else if (idea.trim()) {
          act("idea", { idea: idea.trim() }, "Project skills suggested.");
        }
      }}
    >
      <div className="contact-actions" role="group" aria-label="Project starting point">
        <button type="button" aria-pressed={!exploring} disabled={busy} onClick={() => setMode("idea")}>I have an idea</button>
        <button type="button" aria-pressed={exploring} disabled={busy} onClick={() => setMode("topics")}>I want to explore</button>
      </div>
      {exploring ? (
        <fieldset className="topic-options">
          <legend>What are you interested in?</legend>
          <div className="tags personal-skills">
            {areas.map(([topic]) => (
              <button
                key={topic}
                type="button"
                aria-pressed={topics.includes(topic)}
                disabled={busy}
                onClick={() => setTopics(previous => previous.includes(topic) ? previous.filter(value => value !== topic) : [...previous, topic])}
              >
                {topic}
              </button>
            ))}
          </div>
        </fieldset>
      ) : (
        <label className="idea-input">
          What do you want to build?
          <textarea
            required
            maxLength={2000}
            placeholder="Describe what it does and any technologies you want to use."
            value={idea}
            onChange={(event) => setIdea(event.target.value)}
          />
        </label>
      )}
      <div className="contact-actions">
        <button className="primary" disabled={busy || (exploring ? !topics.length : !idea.trim())}>
          {exploring ? "Continue to workbench" : busy ? "Finding project skills…" : "Suggest skills and continue"}
        </button>
        {!exploring && me.kind === "demo" && (
          <button type="button" disabled={busy} onClick={() => setIdea(samples[0])}>
            Use sample idea
          </button>
        )}
      </div>
    </form>
  );
}

function ContactDialog({ person, me, close }) {
  const dialog = useRef(null);
  const [draft, setDraft] = useState(
    `Hi ${person.name.split(" ")[0]},

Would you be interested in working together on Senior Design?${me.idea ? "\n\nMy project idea: " + me.idea : ""}

Thanks,
${me.name}`,
  );
  useEffect(() => {
    dialog.current.showModal();
  }, []);
  const to = person.contactEmail?.split("@").map(encodeURIComponent).join("@");
  const mail = to && `mailto:${to}?subject=Senior%20Design&body=${encodeURIComponent(draft)}`;
  return (
    <dialog ref={dialog} className="contact-dialog" aria-labelledby="contact-title" onClose={close}>
      <h2 id="contact-title">Contact {person.name}</h2>
      <p>{person.kind !== "penn" ? "Demo profile. You can preview an outreach message here." : person.contactEmail || "This teammate hasn’t shared an email address."}</p>
      <label>Message<textarea rows={6} value={draft} onChange={e => setDraft(e.target.value)} /></label>
      <div className="contact-actions">
        {mail && <a className="email-action" href={mail}>Open email draft</a>}
        <button onClick={() => dialog.current.close()}>Close</button>
      </div>
    </dialog>
  );
}
function Profile({ me, act, busy, live, setup = false }) {
  const [p, set] = useState(me),
    [idea, setIdea] = useState(me.idea);
  const change = (k, v) => set({ ...p, [k]: v });
  return (
    <>
      <form
        className="panel"
        onSubmit={(e) => {
          e.preventDefault();
          act("profile", p, setup ? undefined : "Profile saved.");
        }}
      >
        {me.kind === "penn" && <p>{me.email}</p>}
        <div className="fields">
          {["name", "major"].map((k) => (
            <label key={k}>
              {k}
              <input
                required
                maxLength={100}
                value={p[k]}
                onChange={(e) => change(k, e.target.value)}
              />
            </label>
          ))}
          {[
            ["ambition", "Ambition"],
            ["willingness", "Willingness to learn"],
          ].map(([k, label]) => (
            <label key={k}>
              {label}
              <select value={p[k]} onChange={(e) => change(k, +e.target.value)}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <option key={n}>{n}</option>
                ))}
              </select>
            </label>
          ))}
        </div>
        <h3>Current skills</h3>
        <div className="tags personal-skills">
          {skills.map((s) => (
            <button
              type="button"
              aria-pressed={p.skills.includes(s)}
              key={s}
              onClick={() =>
                change(
                  "skills",
                  p.skills.includes(s)
                    ? p.skills.filter((x) => x !== s)
                    : [...p.skills, s],
                )
              }
            >
              {p.skills.includes(s) ? <Check size={14} /> : <Plus size={14} />}{" "}
              {skillName(s)}
            </button>
          ))}
        </div>
        <div className="fields background-fields">
          <label>
            About me
            <textarea rows={3} maxLength={600} value={p.bio ?? ""} onChange={e => change("bio", e.target.value)} />
          </label>
          <label>
            Past internships
            <textarea rows={3} maxLength={450} value={p.internships ?? ""} onChange={e => change("internships", e.target.value)} />
          </label>
        </div>
        {me.kind === "penn" && (
          <label className="choice">
            <input type="checkbox" checked={p.shareEmail === true} onChange={e => change("shareEmail", e.target.checked)} />
            Share my Penn email with students who add me to their potential team
          </label>
        )}
        <button className="primary" disabled={busy}>
          {setup ? "Continue to project idea" : "Save profile"}
        </button>
      </form>
      {!setup && <form
        className="panel"
        onSubmit={(e) => {
          e.preventDefault();
          act("idea", { idea }, "Project and skill needs saved.");
        }}
      >
        <h2>Project idea</h2>
        <p>Extraction mode · {live ? "Live model" : "Local rules (demo)"}</p>
        <textarea
          required
          maxLength={2000}
          aria-label="Project idea"
          value={idea}
          onChange={(e) => setIdea(e.target.value)}
        />
        <button className="primary" disabled={busy}>
          Extract & save skills
        </button>
      </form>}
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
