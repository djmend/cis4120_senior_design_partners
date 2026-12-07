import React, { useState, useRef } from "react";
import {
  Check,
  Plus,
  X,
  Search,
  Pencil,
  Layers2,
  GripVertical,
  Users,
  SlidersHorizontal,
  Circle,
  ChevronDown,
} from "lucide-react";
import { skills, suggestionLimit } from "./domain.mjs";
export const skillName = (s) => (s === "Circuits" ? "Circuit design" : s);

export function Material({ compact = false }) {
  return (
    <div
      aria-hidden="true"
      className={"material " + (compact ? "compact" : "")}
    >
      <i />
      <i />
      <i />
    </div>
  );
}

function SkillEditor({ me, coverage, act, busy }) {
  const [query, search] = useState(""),
    [expanded, expand] = useState(false),
    [drag, setDrag] = useState(null),
    [over, hover] = useState("");
  const input = useRef(null);
  const available = skills.filter((s) => !me.needs.includes(s));
  const options = [
    "Circuits",
    "Computer Vision",
    "Python",
    "Machine Learning",
    ...available,
  ].filter(
    (s, i, a) =>
      available.includes(s) &&
      a.indexOf(s) === i &&
      skillName(s).toLowerCase().includes(query.trim().toLowerCase()),
  );
  const visible = expanded || query ? options : options.slice(0, 4);
  const [removed, remember] = useState(null);
  async function update(skill, add) {
    setDrag(null);
    hover("");
    if (busy || me.needs.includes(skill) === add) return;
    if (
      await act(
        "requirement",
        { skill, add },
        skillName(skill) +
          (add ? " added to project." : " removed from project."),
      )
    ) {
      remember(add ? null : skill);
      if (add) {
        search("");
        input.current?.focus({ preventScroll: true });
      }
    }
  }
  function start(e, s) {
    e.dataTransfer.setData("text/plain", s);
    e.dataTransfer.effectAllowed = "move";
    setDrag(s);
  }
  // Only a skill from the opposite tray may enter a drop zone.
  function zone(target, add) {
    return {
      onDragOver(e) {
        if (drag && me.needs.includes(drag) !== add) {
          e.preventDefault();
          hover(target);
        }
      },
      onDrop(e) {
        e.preventDefault();
        if (drag) update(drag, add);
      },
    };
  }
  const end = () => {
    setDrag(null);
    hover("");
  };
  return (
    <section
      className="studio"
      aria-label="Project skill editor"
      onDragEnd={end}
    >
      <div
        className={"glassboard " + (over === "project" ? "receiving" : "")}
        {...zone("project", true)}
      >
        <div className="board-head">
          <h2>
            <Layers2 size={18} />
            Project skills
          </h2>
        </div>
        <div className="set" aria-label="Selected project skills">
          {me.needs.map((s) => (
            <button
              className={
                "piece " + (coverage.covered.includes(s) ? "held" : "needed")
              }
              key={s}
              style={{ viewTransitionName: "skill-" + skills.indexOf(s) }}
              aria-label={"Remove " + skillName(s)}
              title={"Remove " + skillName(s)}
              disabled={busy}
              draggable={!busy}
              onDragStart={(e) => start(e, s)}
              onClick={() => update(s, false)}
            >
              <GripVertical size={14} />
              {skillName(s)}
              <X size={13} />
            </button>
          ))}
          {!me.needs.length && (
            <p className="empty-well">Add a skill from the library below.</p>
          )}
        </div>
      </div>
      <div
        className={"library-tray " + (over === "library" ? "receiving" : "")}
        {...zone("library", false)}
      >
        <div className="board-head">
          <h3>Skill library</h3>
          <label className="inline-search">
            <Search size={15} />
            <input
              ref={input}
              aria-label="Find a skill"
              value={query}
              onChange={(e) => search(e.target.value)}
              placeholder="Find a skill"
              onKeyDown={(e) => {
                if (e.key === "Enter" && options.length === 1)
                  update(options[0], true);
              }}
            />
          </label>
        </div>
        <div className="pool">
          {visible.map((s) => (
            <button
              className="spare"
              disabled={busy}
              draggable={!busy}
              onDragStart={(e) => start(e, s)}
              key={s}
              onClick={() => update(s, true)}
              style={{ viewTransitionName: "skill-" + skills.indexOf(s) }}
              aria-label={"Add " + skillName(s)}
            >
              <Plus size={14} />
              {skillName(s)}
            </button>
          ))}
          {!visible.length && (
            <span>
              {query
                ? "No skills match that search."
                : "Every available skill is in your project."}
            </span>
          )}
        </div>
        {!query && options.length > 4 && (
          <button className="quiet" onClick={() => expand(!expanded)}>
            {expanded ? "Show fewer" : "Browse all " + options.length}{" "}
            <ChevronDown size={14} />
          </button>
        )}
        {removed && !me.needs.includes(removed) && (
          <button
            className="quiet"
            disabled={busy}
            onClick={() => update(removed, true)}
          >
            Undo removal of {skillName(removed)}
          </button>
        )}
      </div>
    </section>
  );
}

export default function Workbench({ state, act, busy, nav, renderPerson, savedTeam }) {
  const { me, coverage, team, matches } = state;
  const [edit, setEdit] = useState(false),
    [idea, setIdea] = useState(me.idea),
    [find, setFind] = useState(""),
    [limit, setLimit] = useState(4);
  const results = matches.slice(0, suggestionLimit).filter((m) =>
    (
      m.person.name +
      " " +
      m.person.major +
      " " +
      m.person.skills.map(skillName).join(" ")
    )
      .toLowerCase()
      .includes(find.trim().toLowerCase()),
  );
  function openEditor() {
    setIdea(me.idea);
    setEdit(true);
  }
  return (
    <>
      <section className="project-brief">
        {edit ? (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (
                await act(
                  "idea",
                  { idea },
                  "Project idea and suggested skills saved.",
                )
              )
                setEdit(false);
            }}
          >
            <textarea
              autoFocus
              aria-label="Describe your project"
              required
              maxLength={2000}
              value={idea}
              onChange={(e) => setIdea(e.target.value)}
              placeholder="What would you like to build?"
            />
            <p>
              Saving suggests a fresh set of skills using{" "}
              {state.config.live ? "the configured model" : "local demo rules"}.
            </p>
            <button className="primary" disabled={busy}>
              Save idea & suggest skills
            </button>{" "}
            <button
              type="button"
              disabled={busy}
              onClick={() => setEdit(false)}
            >
              Cancel
            </button>
          </form>
        ) : (
          <>
            <h1>{me.idea || "What would you like to build?"}</h1>
            <div className="brief-actions">
              <button className="quiet" onClick={openEditor}>
                <Pencil size={14} />
                {me.idea ? "Edit idea" : "Describe your idea"}
              </button>
            </div>
          </>
        )}
      </section>
      <div className="bench-layout">
        <div className="bench-main">
          <SkillEditor {...{ me, coverage, act, busy }} />
          <section className="coverage">
            <div className="board-head">
              <h2>Team coverage</h2>
              <button className="quiet" onClick={() => nav("My profile")}>
                <SlidersHorizontal size={14} />
                My skills
              </button>
            </div>
            {me.needs.length ? (
              <>
                <div className="meter" aria-hidden="true">
                  {me.needs.map((s) => (
                    <i
                      className={coverage.covered.includes(s) ? "filled" : ""}
                      key={s}
                    />
                  ))}
                </div>
                <div className="ledger">
                  {me.needs.map((s) => {
                    const names = [
                      ...(me.skills.includes(s) ? ["You"] : []),
                      ...team
                        .filter((p) => p.skills.includes(s))
                        .map((p) => p.name),
                    ];
                    return (
                      <div key={s}>
                        {names.length ? (
                          <Check size={15} />
                        ) : (
                          <Circle size={13} />
                        )}
                        <strong>{skillName(s)}</strong>
                        <span>{names.join(", ") || "Still needed"}</span>
                      </div>
                    );
                  })}
                </div>
              </>
            ) : (
              <p>Add a project skill to see who covers it.</p>
            )}
          </section>
        </div>
        <section className="match-column">
          <div className="board-head">
            <h2>Suggested teammates</h2>
            <Users size={20} />
          </div>
          <label className="lookup">
            <Search size={16} />
            <input
              value={find}
              onChange={(e) => {
                setFind(e.target.value);
                setLimit(4);
              }}
              placeholder="Search suggestions"
              aria-label="Search teammates"
            />
          </label>
          <div className="recommendations">
            {results
              .slice(0, limit)
              .map((m) => renderPerson(m.person, m.reason, false))}
          </div>
          {!results.length && <p>No matching profiles.</p>}
          {limit < results.length && (
            <button className="more" onClick={() => setLimit(limit + 4)}>
              More teammates <ChevronDown size={14} />
            </button>
          )}
          <details className="rank-info">
            <summary>How matches work</summary>
            <p>
              Current skills that fill your team's gaps carry the most weight.
              Shared interests, similar ambition and an interest in learning
              missing areas also count. Only current skills contribute to
              coverage.
            </p>
            <p>
              {matches.length} candidates · {state.elapsed.toFixed(1)} ms to
              rank
            </p>
          </details>
        </section>
      </div>
      {savedTeam}
    </>
  );
}
