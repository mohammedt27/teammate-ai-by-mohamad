import { Suspense, useState, type CSSProperties } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, BrainCircuit, Leaf, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/lazy-dialog";
import { TiltCard } from "@/components/motion";
import { usePublicProjects, usePublicStats } from "@/lib/product/hooks";
import type { ProjectWithContext } from "@/lib/product/types";
import { copy, type Language, type ProjectFilter } from "./content";
import { Reveal } from "./motion";

const filters: ProjectFilter[] = ["all", "ai", "green", "community"];

const categoryIcons = {
  ai: BrainCircuit,
  green: Leaf,
  community: Users,
} as const;

function ProjectCard({
  item,
  language,
  onSelect,
  index,
}: {
  item: ProjectWithContext;
  language: Language;
  onSelect: (item: ProjectWithContext) => void;
  index: number;
}) {
  const t = copy[language];
  const { project } = item;
  const Icon = categoryIcons[project.category] ?? Users;
  const Arrow = language === "ar" ? ArrowLeft : ArrowRight;
  return (
    <TiltCard>
      <article
        className="project-card"
        style={{ "--card-stagger": `${index * 70}ms` } as CSSProperties}
      >
        <div className="project-top">
          <span className="project-icon">
            <Icon size={24} />
          </span>
          <span className="project-status">{t.projectStatus[project.status]}</span>
        </div>
        <h3>{project.title}</h3>
        <p>{project.summary}</p>
        <div className="tags" dir="ltr">
          {project.required_skills.map((skill) => (
            <span className="tag" key={skill}>
              {skill}
            </span>
          ))}
        </div>
        <div className="project-bottom">
          <span className="team-size">
            <Users size={15} />
            {item.memberCount}/{project.max_members} {t.members}
          </span>
          <Button variant="ghost" onClick={() => onSelect(item)}>
            {t.details}
            <Arrow size={14} />
          </Button>
        </div>
      </article>
    </TiltCard>
  );
}

export function ProjectExplorer({ language }: { language: Language }) {
  const [filter, setFilter] = useState<ProjectFilter>("all");
  const [selected, setSelected] = useState<ProjectWithContext | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const selectProject = (item: ProjectWithContext) => {
    setSelected(item);
    setDetailOpen(true);
  };
  const t = copy[language];
  const Arrow = language === "ar" ? ArrowLeft : ArrowRight;
  const projectsQuery = usePublicProjects();
  const statsQuery = usePublicStats();
  const stats = statsQuery.data?.ok ? statsQuery.data.data : null;

  const allProjects = projectsQuery.data?.ok ? projectsQuery.data.data : [];
  const visibleProjects =
    filter === "all" ? allProjects : allProjects.filter((item) => item.project.category === filter);

  const countFor = (item: ProjectFilter) =>
    item === "all"
      ? allProjects.length
      : allProjects.filter((entry) => entry.project.category === item).length;

  return (
    <section className="section shell" id="projects">
      <Reveal>
        <div className="project-heading">
          <div>
            <span className="eyebrow">{t.projectLabel}</span>
            <h2>{t.projectTitle}</h2>
            <p>{t.projectSubtitle}</p>
          </div>
        </div>
      </Reveal>
      {stats && (
        <Reveal delay={60}>
          <div className="project-stats" aria-label={t.statsLabel}>
            <span className="project-stats-label">{t.statsLabel}</span>
            <span className="project-stat">
              <strong>{stats.users}</strong> {t.statsUsers}
            </span>
            <span className="project-stat">
              <strong>{stats.projects}</strong> {t.statsProjects}
            </span>
          </div>
        </Reveal>
      )}
      <Reveal delay={80}>
        <div className="project-filters" role="group" aria-label={t.filterLabel}>
          {filters.map((item) => (
            <button
              key={item}
              className={filter === item ? "is-active" : ""}
              aria-pressed={filter === item}
              onClick={() => setFilter(item)}
            >
              {t.filters[item]}
              <span>{countFor(item)}</span>
            </button>
          ))}
        </div>
      </Reveal>
      {projectsQuery.isPending ? (
        <p className="project-state">{t.projectLoading}</p>
      ) : !projectsQuery.data?.ok ? (
        <p className="project-state">{t.projectUnavailable}</p>
      ) : allProjects.length === 0 ? (
        <p className="project-state">{t.projectEmpty}</p>
      ) : visibleProjects.length === 0 ? (
        <p className="project-state">{t.projectEmpty}</p>
      ) : (
        <div className="projects" key={`${language}-${filter}`} aria-live="polite">
          {visibleProjects.map((item, index) => (
            <ProjectCard
              key={item.project.id}
              item={item}
              language={language}
              onSelect={selectProject}
              index={index}
            />
          ))}
        </div>
      )}
      {selected !== null && (
        <Suspense fallback={null}>
          <Dialog
            open={detailOpen}
            onOpenChange={(open) => {
              if (!open) setDetailOpen(false);
            }}
          >
            <DialogContent className="preview-dialog" dir={language === "ar" ? "rtl" : "ltr"}>
              <DialogTitle>{selected.project.title}</DialogTitle>
              <DialogDescription>{selected.project.summary}</DialogDescription>
              <p className="text-sm text-muted-foreground">
                {t.projectStatus[selected.project.status]} · {selected.memberCount}/
                {selected.project.max_members} {t.members}
                {selected.ownerName ? ` · ${t.projectOwner}: ${selected.ownerName}` : ""}
              </p>
              <h3 className="text-sm font-medium">{t.skills}</h3>
              <div className="tags" dir="ltr">
                {selected.project.required_skills.map((skill) => (
                  <span className="tag" key={skill}>
                    {skill}
                  </span>
                ))}
              </div>
              <div className="project-dialog-actions">
                <Button asChild variant="hero">
                  <Link to="/workspace">
                    {t.projectOpenWorkspace}
                    <Arrow />
                  </Link>
                </Button>
                <Button asChild variant="quiet">
                  <Link to="/projects/$id" params={{ id: selected.project.id }}>
                    {t.projectSharePage}
                  </Link>
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </Suspense>
      )}
    </section>
  );
}
