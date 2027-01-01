import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  Globe2,
  LogOut,
  Plus,
  Search,
  Settings,
  Share2,
  ShieldBan,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Language, ProjectFilter } from "@/components/landing/content";
import { copy as landingCopy } from "@/components/landing/content";
import { useAuth } from "@/components/auth/auth-provider";
import { useLanguage } from "@/components/language/language-provider";
import {
  useBlockUser,
  useCreateInvite,
  useDeleteProject,
  useLeaveProject,
  useProductSession,
  useRealtimeRefresh,
  useRespondToApplication,
  useRespondToInvite,
  useUnblockUser,
  useWithdrawApplication,
  useWorkspaceData,
} from "@/lib/product/hooks";
import type {
  ApplicationWithNames,
  NotificationRecord,
  Profile,
  ProjectInvite,
  ProjectRecord,
  ProjectWithContext,
} from "@/lib/product/types";
import { absoluteUrl } from "@/lib/seo";
import { ApplyDialog, CreateProjectDialog, EditProjectDialog } from "./project-dialogs";
import { ProfileOnboarding } from "./profile-onboarding";
import { NotificationsMenu } from "./notifications-menu";
import { AccountSettingsDialog } from "./account-settings-dialog";
import { ProjectTeamPanel } from "./project-team-panel";
import { ReportDialog, type ReportTarget } from "./report-dialog";
import { workspaceCopy } from "./workspace-copy";
import "../../workspace.css";

const AuthDialog = lazy(() =>
  import("@/components/auth/auth-dialog").then((m) => ({ default: m.AuthDialog })),
);

type Tab = "overview" | "projects" | "teammates" | "applications" | "invites";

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
  const respondInvite = useRespondToInvite();
  const createInvite = useCreateInvite();
  const blockUser = useBlockUser();
  const unblockUser = useUnblockUser();

  const [tab, setTab] = useState<Tab>("overview");
  const [filter, setFilter] = useState<ProjectFilter>("all");
  const [search, setSearch] = useState("");
  const [authOpen, setAuthOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [profileEditOpen, setProfileEditOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [editProject, setEditProject] = useState<ProjectRecord | null>(null);
  const [applyProject, setApplyProject] = useState<ProjectRecord | null>(null);
  const [reviewProjectId, setReviewProjectId] = useState<string | null>(null);
  const [teamProjectId, setTeamProjectId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [pendingLeaveId, setPendingLeaveId] = useState<string | null>(null);
  const [reportTarget, setReportTarget] = useState<ReportTarget | null>(null);
  const [inviteTeammate, setInviteTeammate] = useState<Profile | null>(null);
  const [inviteProjectId, setInviteProjectId] = useState("");
  const [blockTarget, setBlockTarget] = useState<Profile | null>(null);
  const routedRef = useRef(false);

  const data = workspace.data?.ok ? workspace.data.data : null;
  const profile = data?.profile ?? null;
  const ownedProjects = data?.projects.filter((p) => p.canReview) ?? [];
  const blockedIds = data?.blockedIds ?? [];

  useRealtimeRefresh(teamProjectId);

  useEffect(() => {
    if (recoveryMode) setAuthOpen(true);
  }, [recoveryMode]);

  // Role-based entry: project owners go straight to their projects (and are
  // prompted to publish when they have none), collaborators start browsing
  // open projects to join.
  useEffect(() => {
    if (!data?.profile || routedRef.current) return;
    routedRef.current = true;
    if (data.profile.profile_role === "owner") {
      setTab("projects");
      if (data.projects.every((item) => !item.canReview)) setCreateOpen(true);
    } else {
      setTab("projects");
      setFilter("all");
    }
  }, [data]);

  const Arrow = language === "ar" ? ArrowLeft : ArrowRight;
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
          else toast.success(t.toasts.applicationUpdated);
        },
      },
    );
  }

  function confirmDelete() {
    const projectId = pendingDeleteId;
    if (!projectId) return;
    setActionError(null);
    removeProject.mutate(projectId, {
      onSuccess: (result) => {
        if (!result.ok) setActionError(errorText(result.code));
        else {
          toast.success(t.toasts.projectDeleted);
          setReviewProjectId(null);
          if (teamProjectId === projectId) setTeamProjectId(null);
        }
        setPendingDeleteId(null);
      },
    });
  }

  function onWithdraw(applicationId: string) {
    setActionError(null);
    withdraw.mutate(applicationId, {
      onSuccess: (result) => {
        if (!result.ok) setActionError(errorText(result.code));
        else toast.success(t.toasts.applicationWithdrawn);
      },
    });
  }

  function confirmLeave() {
    const projectId = pendingLeaveId;
    if (!projectId) return;
    setActionError(null);
    leave.mutate(projectId, {
      onSuccess: (result) => {
        if (!result.ok) setActionError(errorText(result.code));
        else {
          toast.success(t.toasts.leftProject);
          if (teamProjectId === projectId) setTeamProjectId(null);
        }
        setPendingLeaveId(null);
      },
    });
  }

  function onInviteRespond(inviteId: string, accept: boolean) {
    setActionError(null);
    respondInvite.mutate(
      { inviteId, accept },
      {
        onSuccess: (result) => {
          if (!result.ok) setActionError(errorText(result.code));
          else toast.success(t.toasts.inviteResponded);
        },
      },
    );
  }

  function onSendInvite() {
    const teammate = inviteTeammate;
    if (!teammate || !inviteProjectId) return;
    setActionError(null);
    createInvite.mutate(
      { projectId: inviteProjectId, inviteeId: teammate.id },
      {
        onSuccess: (result) => {
          if (!result.ok) {
            setActionError(errorText(result.code));
          } else {
            toast.success(t.toasts.inviteSent);
            setInviteTeammate(null);
          }
        },
      },
    );
  }

  function openInvite(teammate: Profile) {
    setInviteTeammate(teammate);
    const firstOwned = ownedProjects[0]?.project.id ?? "";
    setInviteProjectId(firstOwned);
  }

  async function copyProjectLink(projectId: string) {
    const url = absoluteUrl(`/projects/${projectId}`);
    try {
      if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(url);
      toast.success(t.toasts.linkCopied);
    } catch {
      toast.message(url);
    }
  }

  function onOpenNotification(item: NotificationRecord) {
    if (
      item.type === "application_received" ||
      item.type === "application_accepted" ||
      item.type === "application_rejected"
    ) {
      setTab("applications");
    } else {
      setTab("invites");
    }
  }

  function confirmBlock() {
    const target = blockTarget;
    if (!target) return;
    setActionError(null);
    blockUser.mutate(
      { blockedId: target.id },
      {
        onSuccess: (result) => {
          if (!result.ok) setActionError(errorText(result.code));
          else toast.success(t.toasts.blocked);
          setBlockTarget(null);
        },
      },
    );
  }

  function onUnblock(blockedId: string) {
    unblockUser.mutate(
      { blockedId },
      {
        onSuccess: (result) => {
          if (!result.ok) setActionError(errorText(result.code));
          else toast.success(t.toasts.unblocked);
        },
      },
    );
  }

  const isOwner = profile?.profile_role === "owner";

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
            {session.ready && <NotificationsMenu onOpen={onOpenNotification} />}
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

      <main className="ws-main" id="main-content">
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
                <p className="ws-muted">
                  {data.profile.profile_role === "owner"
                    ? t.overview.ownerGreeting
                    : t.overview.collaboratorGreeting}
                </p>
                <p className="ws-note">
                  {data.profile.profile_role === "owner"
                    ? t.overview.ownerHint
                    : t.overview.collaboratorHint}
                </p>
              </div>
              <div className="ws-profile-tags">
                {data.profile.avatar_url && (
                  <img
                    className="ws-avatar-md"
                    src={data.profile.avatar_url}
                    alt={data.profile.display_name}
                  />
                )}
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
                {data.profile.portfolio_url && (
                  <a
                    className="ws-chip"
                    href={data.profile.portfolio_url}
                    target="_blank"
                    rel="noreferrer noopener"
                    dir="ltr"
                  >
                    {t.onboarding.portfolioUrl}
                  </a>
                )}
              </div>
              <div className="ws-actions">
                <Button variant="quiet" size="sm" onClick={() => setProfileEditOpen(true)}>
                  {t.overview.editProfile}
                </Button>
                <Button variant="quiet" size="sm" onClick={() => setSettingsOpen(true)}>
                  <Settings size={14} />
                  {t.overview.openSettings}
                </Button>
              </div>
            </div>

            {(data.profile.project_idea || data.profile.looking_for) && (
              <div className="ws-card ws-role-note">
                <span className="ws-muted">{t.overview.profileIdeaLabels}:</span>
                <p>{data.profile.project_idea || data.profile.looking_for}</p>
              </div>
            )}

            {actionError && (
              <p className="ws-error ws-global-error" role="alert">
                {actionError}
              </p>
            )}

            <div className="ws-tabs" role="tablist" aria-label={t.workspace}>
              {(["overview", "projects", "teammates", "applications", "invites"] as const).map(
                (key) => (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={tab === key}
                    className={`ws-tab ${tab === key ? "is-active" : ""}`}
                    onClick={() => setTab(key)}
                  >
                    {t.tabs[key]}
                    {key === "invites" &&
                      data.invites.received.filter((i) => i.status === "pending").length > 0 && (
                        <span className="ws-badge">
                          {data.invites.received.filter((i) => i.status === "pending").length}
                        </span>
                      )}
                  </button>
                ),
              )}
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
                      {isOwner ? t.overview.viewProjects : t.overview.browseOpen}
                      <Arrow />
                    </Button>
                    {isOwner ? (
                      <Button variant="hero" size="sm" onClick={() => setCreateOpen(true)}>
                        <Plus size={14} />
                        {ownedProjects.length === 0 ? t.overview.createFirst : t.projects.create}
                      </Button>
                    ) : (
                      <Button variant="quiet" size="sm" onClick={() => setTab("projects")}>
                        {t.overview.browseOpen}
                        <Arrow />
                      </Button>
                    )}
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
                  {isOwner && (
                    <Button variant="hero" size="sm" onClick={() => setCreateOpen(true)}>
                      <Plus size={14} />
                      {t.projects.create}
                    </Button>
                  )}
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
                  currentUserId={session.userId}
                  reviewProjectId={reviewProjectId}
                  teamProjectId={teamProjectId}
                  onToggleReview={(id) => setReviewProjectId(reviewProjectId === id ? null : id)}
                  onToggleTeam={(id) => setTeamProjectId(teamProjectId === id ? null : id)}
                  onApply={(project) => setApplyProject(project)}
                  onEdit={(project) => setEditProject(project)}
                  onLeave={(projectId) => setPendingLeaveId(projectId)}
                  onRespond={onRespond}
                  onDelete={(projectId) => setPendingDeleteId(projectId)}
                  onReport={(project) =>
                    setReportTarget({ type: "project", id: project.id, label: project.title })
                  }
                  onShare={(projectId) => void copyProjectLink(projectId)}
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
                          <div className="ws-member-info">
                            {match.profile.avatar_url ? (
                              <img
                                className="ws-avatar-md"
                                src={match.profile.avatar_url}
                                alt={match.profile.display_name}
                              />
                            ) : (
                              <span
                                className="ws-avatar-md ws-avatar-placeholder"
                                aria-hidden="true"
                              >
                                {(match.profile.display_name || "?").charAt(0).toUpperCase()}
                              </span>
                            )}
                            <div>
                              <h3>{match.profile.display_name}</h3>
                              <p className="ws-muted">
                                {[match.profile.university, match.profile.major]
                                  .filter(Boolean)
                                  .join(" · ")}
                              </p>
                            </div>
                          </div>
                          <span className="ws-score">
                            {match.score}% <small>{t.teammates.match}</small>
                          </span>
                        </div>
                        {match.profile.bio && <p>{match.profile.bio}</p>}
                        {match.profile.project_idea && <p>{match.profile.project_idea}</p>}
                        {match.profile.looking_for && (
                          <p className="ws-muted">{match.profile.looking_for}</p>
                        )}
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
                        <div className="ws-actions">
                          {isOwner && ownedProjects.length > 0 && (
                            <Button
                              variant="hero"
                              size="sm"
                              onClick={() => openInvite(match.profile)}
                            >
                              {t.invites.invite}
                            </Button>
                          )}
                          <Button
                            variant="quiet"
                            size="sm"
                            onClick={() =>
                              setReportTarget({
                                type: "user",
                                id: match.profile.id,
                                label: match.profile.display_name,
                              })
                            }
                          >
                            {t.reports.report}
                          </Button>
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => setBlockTarget(match.profile)}
                          >
                            <ShieldBan size={14} />
                            {t.team.block}
                          </Button>
                        </div>
                      </article>
                    ))}
                  </div>
                )}

                {blockedIds.length > 0 && (
                  <div className="ws-card ws-blocked-list">
                    <h3>{t.team.blockedList}</h3>
                    <ul className="ws-list">
                      {blockedIds.map((blockedId) => (
                        <li key={blockedId} className="ws-list-row">
                          <span dir="ltr">{blockedId.slice(0, 8)}…</span>
                          <Button variant="quiet" size="sm" onClick={() => onUnblock(blockedId)}>
                            {t.team.unblock}
                          </Button>
                        </li>
                      ))}
                    </ul>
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

            {tab === "invites" && (
              <section className="ws-section">
                <h2>{t.invites.title}</h2>
                <div className="ws-grid">
                  <div className="ws-card">
                    <h3>{t.invites.received}</h3>
                    {data.invites.received.length === 0 ? (
                      <p className="ws-muted">{t.invites.emptyReceived}</p>
                    ) : (
                      <ul className="ws-list">
                        {data.invites.received.map((invite) => (
                          <li key={invite.id} className="ws-list-row">
                            <div>
                              <strong>{invite.project_title ?? "—"}</strong>
                              <p className="ws-muted">
                                {t.invites.selectedTeammate}: {invite.invitee_name ?? "—"}
                                {invite.inviter_name ? ` · ${invite.inviter_name}` : ""}
                              </p>
                            </div>
                            <div className="ws-actions">
                              <span className="ws-chip">{t.invites.statuses[invite.status]}</span>
                              {invite.status === "pending" && (
                                <>
                                  <Button
                                    variant="hero"
                                    size="sm"
                                    onClick={() => onInviteRespond(invite.id, true)}
                                    disabled={respondInvite.isPending}
                                  >
                                    {t.invites.accept}
                                  </Button>
                                  <Button
                                    variant="quiet"
                                    size="sm"
                                    onClick={() => onInviteRespond(invite.id, false)}
                                    disabled={respondInvite.isPending}
                                  >
                                    {t.invites.decline}
                                  </Button>
                                </>
                              )}
                            </div>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                  <div className="ws-card">
                    <h3>{t.invites.sent}</h3>
                    {data.invites.sent.length === 0 ? (
                      <p className="ws-muted">{t.invites.emptySent}</p>
                    ) : (
                      <ul className="ws-list">
                        {data.invites.sent.map((invite) => (
                          <InviteRow key={invite.id} invite={invite} language={language} />
                        ))}
                      </ul>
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
        <Dialog open={profileEditOpen} onOpenChange={setProfileEditOpen}>
          <DialogContent
            className="ws-dialog ws-dialog--scroll"
            dir={language === "ar" ? "rtl" : "ltr"}
          >
            <DialogTitle>{t.overview.editProfile}</DialogTitle>
            <DialogDescription>{t.onboarding.text}</DialogDescription>
            <ProfileOnboarding
              language={language}
              profile={data?.profile}
              editing
              onCancel={() => setProfileEditOpen(false)}
              onSaved={() => setProfileEditOpen(false)}
            />
          </DialogContent>
        </Dialog>
      )}
      {settingsOpen && (
        <AccountSettingsDialog
          language={language}
          open={settingsOpen}
          onOpenChange={setSettingsOpen}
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
      {inviteTeammate && (
        <Dialog
          open={Boolean(inviteTeammate)}
          onOpenChange={(open) => {
            if (!open) setInviteTeammate(null);
          }}
        >
          <DialogContent className="ws-dialog" dir={language === "ar" ? "rtl" : "ltr"}>
            <DialogTitle>{t.invites.inviteTitle}</DialogTitle>
            <DialogDescription>
              {t.invites.selectedTeammate}: {inviteTeammate.display_name}
            </DialogDescription>
            <div className="ws-form">
              <div className="ws-field">
                <Label htmlFor="ws-invite-project">{t.invites.project}</Label>
                <select
                  id="ws-invite-project"
                  className="ws-select"
                  value={inviteProjectId}
                  onChange={(event) => setInviteProjectId(event.target.value)}
                >
                  {ownedProjects.map((item) => (
                    <option key={item.project.id} value={item.project.id}>
                      {item.project.title}
                    </option>
                  ))}
                </select>
              </div>
              <p className="ws-muted">{t.invites.inviteText}</p>
              <div className="ws-actions">
                <Button
                  variant="hero"
                  size="sm"
                  disabled={createInvite.isPending || !inviteProjectId}
                  onClick={onSendInvite}
                >
                  {createInvite.isPending ? t.invites.sending : t.invites.send}
                </Button>
                <Button variant="quiet" size="sm" onClick={() => setInviteTeammate(null)}>
                  {t.cancel}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}

      <ReportDialog
        language={language}
        target={reportTarget}
        open={Boolean(reportTarget)}
        onOpenChange={(open) => {
          if (!open) setReportTarget(null);
        }}
      />

      <AlertDialog
        open={Boolean(pendingDeleteId)}
        onOpenChange={(open) => !open && setPendingDeleteId(null)}
      >
        <AlertDialogContent dir={language === "ar" ? "rtl" : "ltr"}>
          <AlertDialogHeader>
            <AlertDialogTitle>{t.confirm.deleteTitle}</AlertDialogTitle>
            <AlertDialogDescription>{t.confirm.deleteText}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t.confirm.cancel}</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={(event) => {
                event.preventDefault();
                confirmDelete();
              }}
            >
              {t.projects.delete}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog
        open={Boolean(pendingLeaveId)}
        onOpenChange={(open) => !open && setPendingLeaveId(null)}
      >
        <AlertDialogContent dir={language === "ar" ? "rtl" : "ltr"}>
          <AlertDialogHeader>
            <AlertDialogTitle>{t.confirm.leaveTitle}</AlertDialogTitle>
            <AlertDialogDescription>{t.confirm.leaveText}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t.confirm.cancel}</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={(event) => {
                event.preventDefault();
                confirmLeave();
              }}
            >
              {t.projects.leave}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog
        open={Boolean(blockTarget)}
        onOpenChange={(open) => !open && setBlockTarget(null)}
      >
        <AlertDialogContent dir={language === "ar" ? "rtl" : "ltr"}>
          <AlertDialogHeader>
            <AlertDialogTitle>{t.team.blockTitle}</AlertDialogTitle>
            <AlertDialogDescription>
              {blockTarget?.display_name} — {t.team.blockText}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t.confirm.cancel}</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={(event) => {
                event.preventDefault();
                confirmBlock();
              }}
            >
              {t.team.block}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function InviteRow({ invite, language }: { invite: ProjectInvite; language: Language }) {
  const t = workspaceCopy[language].invites;
  return (
    <li className="ws-list-row">
      <div>
        <strong>{invite.project_title ?? "—"}</strong>
        <p className="ws-muted">{invite.invitee_name ?? "—"}</p>
      </div>
      <span className="ws-chip">{t.statuses[invite.status]}</span>
    </li>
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
  currentUserId,
  reviewProjectId,
  teamProjectId,
  onToggleReview,
  onToggleTeam,
  onApply,
  onEdit,
  onLeave,
  onRespond,
  onDelete,
  onReport,
  onShare,
}: {
  items: ProjectWithContext[];
  language: Language;
  currentUserId: string | null;
  reviewProjectId: string | null;
  teamProjectId: string | null;
  onToggleReview: (id: string) => void;
  onToggleTeam: (id: string) => void;
  onApply: (project: ProjectRecord) => void;
  onEdit: (project: ProjectRecord) => void;
  onLeave: (projectId: string) => void;
  onRespond: (applicationId: string, accept: boolean) => void;
  onDelete: (projectId: string) => void;
  onReport: (project: ProjectRecord) => void;
  onShare: (projectId: string) => void;
}) {
  const copy = workspaceCopy[language];
  const t = copy.projects;
  const applicationStatuses = copy.applications.statuses;
  if (items.length === 0) return <p className="ws-muted">{t.empty}</p>;

  return (
    <div className="ws-cards">
      {items.map(
        ({
          project,
          ownerName,
          memberCount,
          isMember,
          hasApplied,
          canReview,
          applications,
          members,
        }) => {
          const pendingCount = (applications ?? []).filter(
            (app) => app.status === "pending",
          ).length;
          const canSeeTeam = canReview || isMember;
          return (
            <article key={project.id} className="ws-card ws-project-card">
              {project.cover_url && (
                <img
                  className="ws-project-cover"
                  src={project.cover_url}
                  alt=""
                  aria-hidden="true"
                />
              )}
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
                    <Button variant="quiet" size="sm" onClick={() => onShare(project.id)}>
                      <Share2 size={14} />
                      {copy.projectDetail.share}
                    </Button>
                    <Button variant="destructive" size="sm" onClick={() => onDelete(project.id)}>
                      {t.delete}
                    </Button>
                  </>
                ) : isMember ? (
                  <>
                    <span className="ws-chip ws-chip--accent">{t.member}</span>
                    <Button variant="quiet" size="sm" onClick={() => onShare(project.id)}>
                      <Share2 size={14} />
                      {copy.projectDetail.share}
                    </Button>
                    <Button variant="quiet" size="sm" onClick={() => onLeave(project.id)}>
                      {t.leave}
                    </Button>
                  </>
                ) : hasApplied ? (
                  <>
                    <span className="ws-chip">{t.applied}</span>
                    <Button variant="quiet" size="sm" onClick={() => onShare(project.id)}>
                      <Share2 size={14} />
                      {copy.projectDetail.share}
                    </Button>
                  </>
                ) : (
                  <>
                    <Button variant="hero" size="sm" onClick={() => onApply(project)}>
                      {t.apply}
                    </Button>
                    <Button variant="quiet" size="sm" onClick={() => onShare(project.id)}>
                      <Share2 size={14} />
                      {copy.projectDetail.share}
                    </Button>
                  </>
                )}
                {!canReview && (
                  <Button variant="quiet" size="sm" onClick={() => onReport(project)}>
                    {copy.reports.report}
                  </Button>
                )}
                {canSeeTeam && (
                  <Button variant="quiet" size="sm" onClick={() => onToggleTeam(project.id)}>
                    {copy.team.manage}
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
              {canSeeTeam && teamProjectId === project.id && (
                <ProjectTeamPanel
                  projectId={project.id}
                  members={members ?? []}
                  isOwner={canReview}
                  language={language}
                />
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
