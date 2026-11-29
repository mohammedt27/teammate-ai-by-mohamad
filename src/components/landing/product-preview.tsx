import { useState, type CSSProperties } from "react";
import {
  BrainCircuit,
  Check,
  FlaskConical,
  LayoutDashboard,
  Sparkles,
  UserPlus,
  Users,
} from "lucide-react";
import { copy, projects, teammates, type Language } from "./content";
import { AnimatedNumber, Reveal } from "./motion";
import { AmbientBackdrop, ParallaxLayer } from "@/components/motion";

export function ProductPreview({ language }: { language: Language }) {
  const [activeId, setActiveId] = useState<(typeof teammates)[number]["id"]>("sara");
  const t = copy[language];
  const active = teammates.find((person) => person.id === activeId) ?? teammates[0];
  const skillCount = new Set([
    ...projects.flatMap((project) => project.skills),
    ...teammates.flatMap((person) => person.skills),
  ]).size;
  const stats = [projects.length, teammates.length, skillCount];

  return (
    <section className="section preview-section" id="preview">
      <AmbientBackdrop variant="section" />
      <div className="shell">
        <Reveal>
          <div className="section-heading">
            <span className="eyebrow">{t.preview.label}</span>
            <h2>{t.preview.title}</h2>
            <p>{t.preview.subtitle}</p>
          </div>
        </Reveal>
        <Reveal delay={100}>
          <ParallaxLayer speed="cardSubtle" maxOffset={22}>
            <div className="dashboard-preview">
              <div className="dashboard-topbar">
                <div className="window-dots" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </div>
                <span>
                  <LayoutDashboard size={15} />
                  {t.preview.workspace}
                </span>
                <span className="demo-label">
                  <FlaskConical size={12} />
                  {t.demo}
                </span>
              </div>
              <div className="dashboard-body">
                <div className="preview-stats">
                  {stats.map((value, index) => (
                    <div key={t.preview.stats[index]}>
                      <strong>
                        <AnimatedNumber value={value} />
                      </strong>
                      <span>{t.preview.stats[index]}</span>
                    </div>
                  ))}
                </div>
                <div className="preview-workspace">
                  <div className="recommendations-panel">
                    <div className="panel-heading">
                      <div>
                        <span className="eyebrow">
                          <Sparkles size={12} />
                          {t.preview.recommended}
                        </span>
                        <h3>{t.preview.selected}</h3>
                      </div>
                      <UserPlus size={18} />
                    </div>
                    <div className="teammate-list">
                      {teammates.map((person, index) => (
                        <button
                          key={person.id}
                          className={`teammate-card ${activeId === person.id ? "is-active" : ""}`}
                          onClick={() => setActiveId(person.id)}
                          aria-pressed={activeId === person.id}
                        >
                          <span className="teammate-avatar">{person.initials}</span>
                          <span className="teammate-info">
                            <strong>{person.name[language]}</strong>
                            <small>{person.role[language]}</small>
                            <span className="mini-tags" dir="ltr">
                              {person.skills.slice(0, 2).map((skill) => (
                                <i key={skill}>{skill}</i>
                              ))}
                            </span>
                          </span>
                          <span className="match-value">
                            <strong>{person.match}%</strong>
                            <small>{t.preview.matchScore}</small>
                            <span className="match-track">
                              <i
                                style={
                                  {
                                    "--match": `${person.match}%`,
                                    "--match-delay": `${index * 100}ms`,
                                  } as CSSProperties
                                }
                              />
                            </span>
                          </span>
                        </button>
                      ))}
                    </div>
                    <div
                      className="match-explanation"
                      key={`${language}-${active.id}`}
                      aria-live="polite"
                    >
                      <span>
                        <BrainCircuit />
                      </span>
                      <div>
                        <strong>{t.preview.basedOn}</strong>
                        <p>{active.reason[language]}</p>
                        <div className="tags" dir="ltr">
                          {active.skills.map((skill) => (
                            <span className="tag" key={skill}>
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="composition-panel">
                    <div className="panel-heading">
                      <div>
                        <span className="eyebrow">
                          <Users size={12} />
                          {t.preview.teamComposition}
                        </span>
                        <h3>{t.preview.rolesFilled}</h3>
                      </div>
                    </div>
                    <div className="composition-visual" aria-hidden="true">
                      <svg viewBox="0 0 120 120">
                        <circle className="composition-base" cx="60" cy="60" r="50" />
                        <circle
                          className="composition-progress"
                          cx="60"
                          cy="60"
                          r="50"
                          pathLength="100"
                        />
                      </svg>
                      <div>
                        <strong>
                          3<span>/4</span>
                        </strong>
                        <small>{t.preview.teamComposition}</small>
                      </div>
                      {teammates.map((person, index) => (
                        <span
                          key={person.id}
                          className={`composition-avatar avatar-${index + 1} ${activeId === person.id ? "is-active" : ""}`}
                        >
                          {person.initials}
                        </span>
                      ))}
                    </div>
                    <div className="role-list">
                      {teammates.map((person) => (
                        <button
                          key={person.id}
                          onClick={() => setActiveId(person.id)}
                          className={activeId === person.id ? "is-active" : ""}
                        >
                          <span className="role-check">
                            <Check />
                          </span>
                          <span>{person.role[language]}</span>
                        </button>
                      ))}
                      <div className="open-role">
                        <UserPlus />
                        <span>{t.preview.openRole}</span>
                      </div>
                    </div>
                  </div>
                </div>
                <p className="preview-disclaimer">
                  <FlaskConical size={14} />
                  {t.preview.disclaimer}
                </p>
              </div>
            </div>
          </ParallaxLayer>
        </Reveal>
      </div>
    </section>
  );
}
