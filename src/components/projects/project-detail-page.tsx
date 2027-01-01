import { useEffect } from "react";
import { Link, useParams } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Globe2, Share2, Users } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/language/language-provider";
import { copy as landingCopy } from "@/components/landing/content";
import { usePublicProject } from "@/lib/product/hooks";
import { workspaceCopy } from "@/components/workspace/workspace-copy";
import { absoluteUrl } from "@/lib/seo";
import "@/workspace.css";

function useDocumentMeta(title: string, description: string, path: string) {
  useEffect(() => {
    document.title = title;
    let descriptionMeta = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (!descriptionMeta) {
      descriptionMeta = document.createElement("meta");
      descriptionMeta.name = "description";
      document.head.appendChild(descriptionMeta);
    }
    descriptionMeta.content = description;
    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.appendChild(canonical);
    }
    canonical.href = absoluteUrl(path);
  }, [title, description, path]);
}

export function ProjectDetailPage() {
  const { id } = useParams({ strict: false }) as { id?: string };
  const { language, toggleLanguage } = useLanguage();
  const t = workspaceCopy[language].projectDetail;
  const landing = landingCopy[language];
  const projectQuery = usePublicProject(id);
  const data = projectQuery.data?.ok ? projectQuery.data.data : null;
  const project = data?.project;
  const Arrow = language === "ar" ? ArrowLeft : ArrowRight;

  useDocumentMeta(
    project ? `${project.title} — TEAMMATE AI` : `${t.title} — TEAMMATE AI`,
    project ? project.summary.slice(0, 155) : t.title,
    `/projects/${id ?? ""}`,
  );

  async function copyShareLink() {
    const url = absoluteUrl(`/projects/${id ?? ""}`);
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
      }
      toast.success(workspaceCopy[language].toasts.linkCopied);
    } catch {
      toast.message(url);
    }
  }

  return (
    <div className="ws-shell" dir={language === "ar" ? "rtl" : "ltr"}>
      <header className="ws-header">
        <div className="ws-header-inner">
          <div className="ws-header-brand">
            <Link to="/" className="ws-brand">
              TEAMMATE AI
            </Link>
            <span className="ws-brand-tag">{t.title}</span>
          </div>
          <div className="ws-header-actions">
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleLanguage}
              aria-label={language === "ar" ? "Switch to English" : "التبديل إلى العربية"}
            >
              <Globe2 size={14} />
              {language === "ar" ? "EN" : "AR"}
            </Button>
          </div>
        </div>
      </header>

      <main className="ws-main">
        {projectQuery.isPending ? (
          <section className="ws-card ws-state">
            <p className="ws-muted">{t.loading}</p>
          </section>
        ) : !projectQuery.data?.ok ? (
          <section className="ws-card ws-state">
            <h1>{projectQuery.data?.code === "not_found" ? t.notFound : t.unavailable}</h1>
            <Button asChild variant="hero">
              <Link to="/">
                {t.back}
                <Arrow />
              </Link>
            </Button>
          </section>
        ) : data && project ? (
          <article className="ws-card ws-project-detail">
            {project.cover_url && (
              <img className="ws-project-cover" src={project.cover_url} alt="" aria-hidden="true" />
            )}
            <span className="ws-eyebrow">{landing.projectLabel ?? "Project"}</span>
            <h1>{project.title}</h1>
            <div className="ws-profile-tags">
              <span className="ws-chip ws-chip--accent">{landing.filters[project.category]}</span>
              <span className="ws-chip">{landing.projectStatus[project.status]}</span>
              <span className="ws-chip">
                <Users size={12} /> {data.memberCount}/{project.max_members} {landing.members}
              </span>
            </div>
            <p className="ws-project-summary">{project.summary}</p>

            {project.required_skills.length > 0 && (
              <section>
                <h2>{t.skills}</h2>
                <div className="ws-tag-group">
                  {project.required_skills.map((skill) => (
                    <span key={skill} className="ws-chip ws-chip--accent">
                      {skill}
                    </span>
                  ))}
                </div>
              </section>
            )}

            {data.ownerName && (
              <p className="ws-muted">
                {t.owner}: <strong>{data.ownerName}</strong>
              </p>
            )}

            {data.members && data.members.length > 0 && (
              <section>
                <h2>{t.members}</h2>
                <ul className="ws-list">
                  {data.members.map((member) => (
                    <li key={member.user_id} className="ws-list-row">
                      <div className="ws-member-info">
                        {member.avatar_url ? (
                          <img className="ws-avatar-sm" src={member.avatar_url} alt="" />
                        ) : (
                          <span className="ws-avatar-sm ws-avatar-placeholder" aria-hidden="true">
                            {(member.display_name || "?").charAt(0).toUpperCase()}
                          </span>
                        )}
                        <div>
                          <strong>{member.display_name || member.user_id.slice(0, 8)}</strong>
                          {member.title && <p className="ws-muted">{member.title}</p>}
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <div className="ws-actions">
              <Button asChild variant="hero">
                <Link to="/workspace">
                  {t.openWorkspace}
                  <Arrow />
                </Link>
              </Button>
              <Button variant="quiet" onClick={() => void copyShareLink()}>
                <Share2 size={14} />
                {t.share}
              </Button>
            </div>
          </article>
        ) : null}
      </main>

      <footer className="ws-footer">
        <span>{landing.rights}</span>
        <strong dir="ltr">{landing.founderCopyright}</strong>
      </footer>
    </div>
  );
}
