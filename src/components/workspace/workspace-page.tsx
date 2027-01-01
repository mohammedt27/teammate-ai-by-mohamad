import { lazy, Suspense, useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Globe2, LogOut, Plus, Search, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Language, ProjectFilter } from "@/components/landing/content";
import { copy as landingCopy } from "@/components/landing/content";
import { useAuth } from "@/components/auth/auth-provider";
import { useLanguage } from "@/components/language/language-provider";
import {
  useDeleteProject,
  useLeaveProject,
  useProductSession,
  useRespondToApplication,
  useWithdrawApplication,
  useWorkspaceData,
} from "@/lib/product/hooks";
import type { ApplicationWithNames, ProjectRecord, ProjectWithContext } from "@/lib/product/types";
import { ApplyDialog, CreateProjectDialog, EditProjectDialog } from "./project-dialogs";
import { ProfileOnboarding } from "./profile-onboarding";
import { workspaceCopy } from "./workspace-copy";
import "../../workspace.css";

const AuthDialog = lazy(() =>
  import("@/components/auth/auth-dialog").then((m) => ({ default: m.AuthDialog })),
);

type Tab = "overview" | "projects" | "teammates" | "applications";

export function WorkspacePage() {
  const { language, toggleLanguage } = useLanguage();
  const { recoveryMode } = useAuth();
  const t = workspaceCopy[language];
  const session = useProductSession();
  const workspace = useWorkspaceData();
  const respond = useRespondToApplication();
  const removeProject = useDeleteProject();
  const withdraw = useWithdrawApplication();
  const leave = useLeaveProject();

  const [tab, setTab] = useState<Tab>("overview");
  const [filter, setFilter] = useState<ProjectFilter>("all");
  const [search, setSearch] = useState("");
  const [authOpen, setAuthOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [profileEditOpen, setProfileEditOpen] = useState(false);
  const [editProject, setEditProject] = useState<ProjectRecord | null>(null);
  const [applyProject, setApplyProject] = useState<ProjectRecord | null>(null);
  const [reviewProjectId, setReviewProjectId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    if (recoveryMode) setAuthOpen(true);
  }, [recoveryMode]);

  const Arrow = language === "ar" ? ArrowLeft : ArrowRight;
  const data = workspace.data?.ok ? workspace.data.data : null;
  const filters: ProjectFilter[] = ["all", "ai", "green", "community"];

  function errorText(code: string | null | undefined) {
    if (!code || !(code in t.errors)) return t.errors.generic;
    return t.errors[code as keyof typeof t.errors];
  }

  function onRespond(applicationId: string, accept: boolean) {
    setActionError(null);
    respond.mutate(
      { applicationId, accept },
      {
        onSuccess: (result) => {
          if (!result.ok) setActionError(errorText(result.code));
        },
      },
    );
  }

  function onDelete(projectId: string) {
    setActionError(null);
    removeProject.mutate(projectId, {
      onSuccess: (result) => {
        if (!result.ok) setActionError(errorText(result.code));
        else setReviewProjectId(null);
      },
    });
  }

  function onWithdraw(applicationId: string) {
    setActionError(null);
    withdraw.mutate(applicationId, {
      onSuccess: (result) => {
        if (!result.ok) setActionError(errorText(result.code));
      },
    });
  }

  function onLeave(projectId: string) {
    setActionError(null);
    leave.mutate(projectId, {
      onSuccess: (result) => {
        if (!result.ok) setActionError(errorText(result.code));
      },
    });
  }

  return (
    <div className="ws-shell" dir={language === "ar" ? "rtl" : "ltr"}>
      <header className="ws-header">
        <div className="ws-header-inner">
          <div className="ws-header-brand">
            <Link to="/" className="ws-brand">
              {t.brand}
            </Link>
            <span className="ws-brand-tag">{t.workspace}</span>
          </div>
          <nav className="ws-nav" aria-label={t.workspace}>
            <Link to="/">{t.home}</Link>
            <Link to="/digital-campus">{t.campus}</Link>
          </nav>
          <div className="ws-header-actions">
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleLanguage}
              aria-label={t.switchLanguage}
            >
              <Globe2 size={14} />
              {language === "ar" ? "EN" : "AR"}
            </Button>
            {session.status === "authenticated" && (
              <Button variant="quiet" size="sm" onClick={() => void session.signOut()}>
                <LogOut size={14} />
                {t.signOut}
              </Button>
            )}
          </div>
        </div>
      </header>

      <main className="ws-main">
        {!session.configured ? (
          <section className="ws-card ws-state">
            <span className="ws-eyebrow">TEAMMATE AI</span>
            <h1>{t.notConfiguredTitle}</h1>
            <p className="ws-muted">{t.notConfiguredText}</p>
            <p className="ws-note">{t.notConfiguredHint}</p>
            <Button asChild variant="hero">
              <Link to="/">
                {t.home}
                <Arrow />
              </Link>
            </Button>
          </section>
        ) : session.status === "loading" ? (
          <section className="ws-card ws-state">
            <p className="ws-muted">{t.loading}</p>
          </section>
        ) : !session.ready ? (
          <section className="ws-card ws-state">
            <span className="ws-eyebrow">TEAMMATE AI</span>
            <h1>{t.signInTitle}</h1>
            <p className="ws-muted">{t.signInText}</p>
            <Button variant="hero" onClick={() => setAuthOpen(true)}>
              {t.signInAction}
              <Arrow />
            </Button>
          </section>
        ) : workspace.isPending ? (
          <section className="ws-card ws-state">
            <p className="ws-muted">{t.loading}</p>
          </section>
        ) : !data ? (
          <section className="ws-card ws-state">
            <h1>
              {errorText(workspace.data && !workspace.data.ok ? workspace.data.code : "generic")}
            </h1>
            <Button variant="quiet" onClick={() => void workspace.refetch()}>
              {t.retry}
            </Button>
          </section>
        ) : !data.profile?.onboarding_completed ? (
          <ProfileOnboarding language={language} profile={data.profile} />
        ) : (
          <>
            <div className="ws-intro">
              <div>
                <span className="ws-eyebrow">{t.workspace}</span>
                <h1>
                  {t.overview.greeting} {data.profile.display_name}
                </h1>
                <p className="ws-muted">{t.overview.subtitle}</p>
              </div>
              <div className="ws-profile-tags">
                {data.profile.profile_role && (
                  <span className="ws-chip ws-chip--accent">
                    {t.overview.roles[data.profile.profile_role]}
                  </span>
                )}
                {data.profile.university && (
                  <span className="ws-chip">{data.profile.university}</span>
                )}
                {data.profile.major && <span className="ws-chip">{data.profile.major}</span>}
                {data.profile.skills.map((skill) => (
                  <span key={skill} className="ws-chip ws-chip--accent">
                    {skill}
                  </span>
                ))}
              </div>
              <div className="ws-actions">
                <Button variant="quiet" size="sm" onClick={() => setProfileEditOpen(true)}>
                  {t.overview.editProfile}
                </Button>
              </div>
            </div>

            {actionError && (
              <p className="ws-error ws-global-error" role="alert">
                {actionError}
              </p>
            )}

            <div className="ws-tabs" role="tablist" aria-label={t.workspace}>
              {(["overview", "projects", "teammates", "applications"] as const).map((key) => (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={tab === key}
                  className={`ws-tab ${tab === key ? "is-active" : ""}`}
                  onClick={() => setTab(key)}
                >
                  {t.tabs[key]}
                </button>
              ))}
            </div>

            {tab === "overview" && (
              <div className="ws-grid">
                <StatCard
                  label={t.overview.myProjects}
                  value={data.projects.filter((p) => p.canReview).length}
                />
                <StatCard
                  label={t.overview.receivedApplications}
                  value={data.applications.received.length}
                />
                <StatCard
                  label={t.overview.sentApplications}
                  value={data.applications.sent.length}
                />
                <StatCard label={t.overview.suggestedTeammates} value={data.matches.length} />
                <section className="ws-card ws-span-2">
                  <h2>{t.overview.myProjects}</h2>
                  {data.projects.filter((p) => p.canReview).length === 0 ? (
                    <p className="ws-muted">{t.overview.noProjects}</p>
                  ) : (
                    <ul className="ws-list">
                      {data.projects
                        .filter((p) => p.canReview)
                        .map((item) => (
                          <li key={item.project.id} className="ws-list-row">
                            <strong>{item.project.title}</strong>
                            <span className="ws-muted">
                              {t.projects.statuses[item.project.status]} · {item.memberCount}/
                              {item.project.max_members}
                            </span>
                          </li>
                        ))}
                    </ul>
                  )}
                  <div className="ws-actions">
                    <Button variant="quiet" size="sm" onClick={() => setTab("projects")}>
                      {t.overview.viewProjects}
                      <Arrow />
                    </Button>
                    <Button variant="hero" size="sm" onClick={() => setCreateOpen(true)}>
                      <Plus size={14} />
                      {t.projects.create}
                    </Button>
                  </div>
                </section>
                <section className="ws-card ws-span-2">
                  <h2>{t.overview.suggestedTeammates}</h2>
                  {data.matches.length === 0 ? (
                    <p className="ws-muted">{t.overview.noMatches}</p>
                  ) : (
                    <ul className="ws-list">
                      {data.matches.slice(0, 3).map((match) => (
                        <li key={match.profile.id} className="ws-list-row">
                          <strong>{match.profile.display_name}</strong>
                          <span className="ws-chip ws-chip--accent">
                            {match.score}% {t.teammates.match}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                  <Button variant="quiet" size="sm" onClick={() => setTab("teammates")}>
                    {t.overview.viewTeammates}
                    <Arrow />
                  </Button>
                </section>
              </div>
            )}

            {tab === "projects" && (
              <section className="ws-section">
                <div className="ws-section-head">
                  <div>
                    <h2>{t.projects.title}</h2>
                    <p className="ws-muted">{t.projects.subtitle}</p>
                  </div>
                  <Button variant="hero" size="sm" onClick={() => setCreateOpen(true)}>
                    <Plus size={14} />
                    {t.projects.create}
                  </Button>
                </div>
                <div className="ws-filters">
                  {filters.map((option) => (
                    <button
                      key={option}
                      type="button"
                      className={`ws-filter ${filter === option ? "is-active" : ""}`}
                      onClick={() => setFilter(option)}
                    >
                      {t.projects.filters[option]}
                    </button>
                  ))}
                  <div className="ws-search">
                    <Search size={14} aria-hidden="true" />
                    <Input
                      value={search}
                      onChange={(event) => setSearch(event.target.value)}
                      placeholder={t.projects.search}
                      aria-label={t.projects.search}
                    />
                  </div>
                </div>
                <ProjectList
                  items={data.projects.filter((p) => {
                    if (filter !== "all" && p.project.category !== filter) return false;
                    const query = search.trim().toLowerCase();
                    if (!query) return true;
                    return [p.project.title, p.project.summary, ...p.project.required_skills]
                      .join(" ")
                      .toLowerCase()
                      .includes(query);
                  })}
                  language={language}
                  reviewProjectId={reviewProjectId}
                  onToggleReview={(id) => setReviewProjectId(reviewProjectId === id ? null : id)}
                  onApply={(project) => setApplyProject(project)}
                  onEdit={(project) => setEditProject(project)}
                  onLeave={onLeave}
                  onRespond={onRespond}
                  onDelete={onDelete}
                />
              </section>
            )}

            {tab === "teammates" && (
              <section className="ws-section">
                <h2>{t.teammates.title}</h2>
                <p className="ws-muted">{t.teammates.subtitle}</p>
                {data.matches.length === 0 ? (
                  <p className="ws-muted">{t.overview.noMatches}</p>
                ) : (
                  <div className="ws-cards">
                    {data.matches.map((match) => (
                      <article key={match.profile.id} className="ws-card ws-match-card">
                        <div className="ws-match-head">
                          <div>
                            <h3>{match.profile.display_name}</h3>
                            <p className="ws-muted">
                              {[match.profile.university, match.profile.major]
                                .filter(Boolean)
                                .join(" · ")}
                            </p>
                          </div>
                          <span className="ws-score">
                            {match.score}% <small>{t.teammates.match}</small>
                          </span>
                        </div>
                        {match.profile.bio && <p>{match.profile.bio}</p>}
                        <p className="ws-reason">{t.teammates.reason[match.reason]}</p>
                        {match.matchedSkills.length > 0 && (
                          <div className="ws-tag-group">
                            <span className="ws-muted">{t.teammates.matchedSkills}:</span>
                            {match.matchedSkills.map((skill) => (
                              <span key={skill} className="ws-chip ws-chip--accent">
                                {skill}
                              </span>
                            ))}
                          </div>
                        )}
                        {match.complementarySkills.length > 0 && (
                          <div className="ws-tag-group">
                            <span className="ws-muted">{t.teammates.complementarySkills}:</span>
                            {match.complementarySkills.map((skill) => (
                              <span key={skill} className="ws-chip">
                                {skill}
                              </span>
                            ))}
                          </div>
                        )}
                      </article>
                    ))}
                  </div>
                )}
              </section>
            )}

            {tab === "applications" && (
              <section className="ws-section">
                <h2>{t.applications.title}</h2>
                <div className="ws-grid">
                  <div className="ws-card">
                    <h3>{t.applications.received}</h3>
                    {data.applications.received.length === 0 ? (
                      <p className="ws-muted">{t.applications.emptyReceived}</p>
                    ) : (
                      <ApplicationRows
                        rows={data.applications.received}
                        language={language}
                        onRespond={onRespond}
                      />
                    )}
                  </div>
                  <div className="ws-card">
                    <h3>{t.applications.sent}</h3>
                    {data.applications.sent.length === 0 ? (
                      <p className="ws-muted">{t.applications.emptySent}</p>
                    ) : (
                      <ApplicationRows
                        rows={data.applications.sent}
                        language={language}
                        onWithdraw={onWithdraw}
                      />
                    )}
                  </div>
                </div>
              </section>
            )}
          </>
        )}
      </main>

      <footer className="ws-footer">
        <span>{landingCopy[language].rights}</span>
        <strong dir="ltr">{landingCopy[language].founderCopyright}</strong>
      </footer>

      {authOpen && (
        <Suspense fallback={null}>
          <AuthDialog open={authOpen} onOpenChange={setAuthOpen} language={language} />
        </Suspense>
      )}
      {profileEditOpen && (
        <ProfileOnboarding
          language={language}
          profile={data?.profile}
          editing
          onCancel={() => setProfileEditOpen(false)}
        />
      )}
      <CreateProjectDialog language={language} open={createOpen} onOpenChange={setCreateOpen} />
      {editProject && (
        <EditProjectDialog
          language={language}
          project={editProject}
          open={Boolean(editProject)}
          onOpenChange={(open) => {
            if (!open) setEditProject(null);
          }}
        />
      )}
      {applyProject && (
        <ApplyDialog
          language={language}
          project={applyProject}
          open={Boolean(applyProject)}
          onOpenChange={(open) => {
            if (!open) setApplyProject(null);
          }}
        />
      )}
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="ws-card ws-stat">
      <span className="ws-stat-value">{value}</span>
      <span className="ws-muted">{label}</span>
    </div>
  );
}

function ProjectList({
  items,
  language,
  reviewProjectId,
  onToggleReview,
  onApply,
  onEdit,
  onLeave,
  onRespond,
  onDelete,
}: {
  items: ProjectWithContext[];
  language: Language;
  reviewProjectId: string | null;
  onToggleReview: (id: string) => void;
  onApply: (project: ProjectRecord) => void;
  onEdit: (project: ProjectRecord) => void;
  onLeave: (projectId: string) => void;
  onRespond: (applicationId: string, accept: boolean) => void;
  onDelete: (projectId: string) => void;
}) {
  const t = workspaceCopy[language].projects;
  const applicationStatuses = workspaceCopy[language].applications.statuses;
  if (items.length === 0) return <p className="ws-muted">{t.empty}</p>;

  return (
    <div className="ws-cards">
      {items.map(
        ({ project, ownerName, memberCount, isMember, hasApplied, canReview, applications }) => {
          const pendingCount = (applications ?? []).filter(
            (app) => app.status === "pending",
          ).length;
          return (
            <article key={project.id} className="ws-card ws-project-card">
              <div className="ws-project-head">
                <div>
                  <h3>{project.title}</h3>
                  <p className="ws-muted">
                    {t.categories[project.category]} · {t.statuses[project.status]}
                  </p>
                </div>
                <span className="ws-chip">
                  <Users size={12} /> {memberCount}/{project.max_members}
                </span>
              </div>
              <p>{project.summary}</p>
              <div className="ws-tag-group">
                <span className="ws-muted">{t.skillsRequired}:</span>
                {project.required_skills.map((skill) => (
                  <span key={skill} className="ws-chip ws-chip--accent">
                    {skill}
                  </span>
                ))}
              </div>
              <p className="ws-muted">
                {t.owner}: {ownerName ?? "—"}
              </p>
              <div className="ws-actions">
                {canReview ? (
                  <>
                    <Button variant="quiet" size="sm" onClick={() => onToggleReview(project.id)}>
                      {t.reviewApplications} ({pendingCount})
                    </Button>
                    <Button variant="quiet" size="sm" onClick={() => onEdit(project)}>
                      {t.edit}
                    </Button>
                    <Button variant="destructive" size="sm" onClick={() => onDelete(project.id)}>
                      {t.delete}
                    </Button>
                  </>
                ) : isMember ? (
                  <>
                    <span className="ws-chip ws-chip--accent">{t.member}</span>
                    <Button variant="quiet" size="sm" onClick={() => onLeave(project.id)}>
                      {t.leave}
                    </Button>
                  </>
                ) : hasApplied ? (
                  <span className="ws-chip">{t.applied}</span>
                ) : (
                  <Button variant="hero" size="sm" onClick={() => onApply(project)}>
                    {t.apply}
                  </Button>
                )}
              </div>
              {canReview && reviewProjectId === project.id && (
                <div className="ws-review">
                  {(applications ?? []).length === 0 ? (
                    <p className="ws-muted">{t.noApplications}</p>
                  ) : (
                    (applications ?? []).map((app) => (
                      <div key={app.id} className="ws-list-row">
                        <div>
                          <strong>{app.applicant_name ?? app.applicant_id.slice(0, 8)}</strong>
                          {app.message && <p className="ws-muted">{app.message}</p>}
                        </div>
                        <div className="ws-actions">
                          <span className="ws-chip">{applicationStatuses[app.status]}</span>
                          {app.status === "pending" && (
                            <>
                              <Button
                                variant="hero"
                                size="sm"
                                onClick={() => onRespond(app.id, true)}
                              >
                                {t.accept}
                              </Button>
                              <Button
                                variant="quiet"
                                size="sm"
                                onClick={() => onRespond(app.id, false)}
                              >
                                {t.reject}
                              </Button>
                            </>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </article>
          );
        },
      )}
    </div>
  );
}

function ApplicationRows({
  rows,
  language,
  onRespond,
  onWithdraw,
}: {
  rows: ApplicationWithNames[];
  language: Language;
  onRespond?: (applicationId: string, accept: boolean) => void;
  onWithdraw?: (applicationId: string) => void;
}) {
  const t = workspaceCopy[language].applications;
  return (
    <ul className="ws-list">
      {rows.map((row) => (
        <li key={row.id} className="ws-list-row">
          <div>
            <strong>{row.project_title ?? row.applicant_name ?? "—"}</strong>
            <p className="ws-muted">{row.message}</p>
          </div>
          <div className="ws-actions">
            <span className="ws-chip">{t.statuses[row.status]}</span>
            {onRespond && row.status === "pending" && (
              <>
                <Button variant="hero" size="sm" onClick={() => onRespond(row.id, true)}>
                  {workspaceCopy[language].projects.accept}
                </Button>
                <Button variant="quiet" size="sm" onClick={() => onRespond(row.id, false)}>
                  {workspaceCopy[language].projects.reject}
                </Button>
              </>
            )}
            {onWithdraw && row.status === "pending" && (
              <Button variant="destructive" size="sm" onClick={() => onWithdraw(row.id)}>
                {t.withdraw}
              </Button>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
