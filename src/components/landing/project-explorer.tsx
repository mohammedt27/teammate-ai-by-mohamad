import { Suspense, useState, type CSSProperties } from "react";
import { ArrowLeft, ArrowRight, BrainCircuit, FlaskConical, Leaf, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/lazy-dialog";
import { TiltCard } from "@/components/motion";
import { copy, filterProjects, type Language, type Project, type ProjectFilter } from "./content";
import { Reveal } from "./motion";

const filters: ProjectFilter[] = ["all", "ai", "green", "community"];

function ProjectCard({
  project,
  language,
  onSelect,
  index,
}: {
  project: Project;
  language: Language;
  onSelect: (project: Project) => void;
  index: number;
}) {
  const t = copy[language];
  const Icon = project.type === "ai" ? BrainCircuit : project.type === "green" ? Leaf : Users;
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
          <span className="project-status">{t.recruiting}</span>
        </div>
        <h3>{project.name[language]}</h3>
        <p>{project.description[language]}</p>
        <div className="tags" dir="ltr">
          {project.skills.map((skill) => (
            <span className="tag" key={skill}>
              {skill}
            </span>
          ))}
        </div>
        <div className="project-bottom">
          <span className="team-size">
            <Users size={15} />
            {project.members} {t.members}
          </span>
          <Button variant="ghost" onClick={() => onSelect(project)}>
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
  const [selected, setSelected] = useState<Project | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const selectProject = (project: Project) => {
    setSelected(project);
    setDetailOpen(true);
  };
  const t = copy[language];
  const visibleProjects = filterProjects(filter);

  return (
    <section className="section shell" id="projects">
      <Reveal>
        <div className="project-heading">
          <div>
            <span className="eyebrow">{t.projectLabel}</span>
            <h2>{t.projectTitle}</h2>
            <p>{t.projectSubtitle}</p>
          </div>
          <span className="demo-label">
            <FlaskConical size={13} />
            {t.demo}
          </span>
        </div>
      </Reveal>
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
              <span>{filterProjects(item).length}</span>
            </button>
          ))}
        </div>
      </Reveal>
      <div className="projects" key={`${language}-${filter}`} aria-live="polite">
        {visibleProjects.map((project, index) => (
          <ProjectCard
            key={project.id}
            project={project}
            language={language}
            onSelect={selectProject}
            index={index}
          />
        ))}
      </div>
      {selected !== null && (
        <Suspense fallback={null}>
          <Dialog
            open={detailOpen}
            onOpenChange={(open) => {
              if (!open) setDetailOpen(false);
            }}
          >
            <DialogContent className="preview-dialog" dir={language === "ar" ? "rtl" : "ltr"}>
              {selected && (
                <>
                  <span className="demo-label w-fit">
                    <FlaskConical size={13} />
                    {t.demo}
                  </span>
                  <DialogTitle>{selected.name[language]}</DialogTitle>
                  <DialogDescription>{selected.description[language]}</DialogDescription>
                  <h3 className="text-sm font-medium">{t.skills}</h3>
                  <div className="tags" dir="ltr">
                    {selected.skills.map((skill) => (
                      <span className="tag" key={skill}>
                        {skill}
                      </span>
                    ))}
                  </div>
                  <p className="text-sm text-muted-foreground">{t.demoText}</p>
                </>
              )}
            </DialogContent>
          </Dialog>
        </Suspense>
      )}
    </section>
  );
}
