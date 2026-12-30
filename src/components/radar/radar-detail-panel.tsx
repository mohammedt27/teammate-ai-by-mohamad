import { ArrowLeft, ArrowRight, Compass, FlaskConical, Radar, Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Language } from "@/components/landing/content";
import { radarCopy, type RadarSignal } from "./radar-data";

export function RadarDetailPanel({
  signal,
  language,
  onClear,
  onAction,
}: {
  signal: RadarSignal | null;
  language: Language;
  onClear: () => void;
  onAction: () => void;
}) {
  const t = radarCopy[language];
  const Arrow = language === "ar" ? ArrowLeft : ArrowRight;

  if (!signal) {
    return (
      <aside className="radar-detail-panel is-empty" aria-live="polite">
        <div className="radar-detail-empty-icon" aria-hidden="true">
          <Radar size={26} />
        </div>
        <h3>{t.panelEmptyTitle}</h3>
        <p>{t.panelEmptyText}</p>
        <span className="radar-demo-pill">
          <FlaskConical size={13} />
          {t.demoBadge}
        </span>
      </aside>
    );
  }

  return (
    <aside
      key={signal.id}
      className={`radar-detail-panel is-active radar-cat-${signal.category}`}
      aria-live="polite"
    >
      <div className="radar-detail-top">
        <span className={`radar-category-pill radar-cat-${signal.category}`}>
          <span className="radar-dot" aria-hidden="true" />
          {t.categories[signal.category]}
        </span>
        <button
          type="button"
          className="radar-detail-close"
          onClick={onClear}
          aria-label={t.actionClose}
        >
          <X size={16} />
        </button>
      </div>

      <div className="radar-detail-meta" dir="ltr">
        <span>{signal.code}</span>
        <span>
          <Compass size={12} />
          {signal.sector}
        </span>
      </div>

      <h3>{signal.title[language]}</h3>
      <p className="radar-detail-desc">{signal.description[language]}</p>

      <div className="radar-detail-row">
        <span className="radar-detail-label">{t.difficultyLabel}</span>
        <span className="radar-difficulty-badge">{t.difficulties[signal.difficulty]}</span>
      </div>

      <div className="radar-detail-block">
        <span className="radar-detail-label">{t.requiredSkills}</span>
        <div className="tags" dir="ltr">
          {signal.skills.map((skill) => (
            <span className="tag" key={skill}>
              {skill}
            </span>
          ))}
        </div>
      </div>

      <div className="radar-detail-block">
        <span className="radar-detail-label">{t.tagsLabel}</span>
        <div className="radar-tag-list">
          {signal.tags[language].map((tag) => (
            <span className="radar-meta-tag" key={tag}>
              #{tag}
            </span>
          ))}
        </div>
      </div>

      <p className="radar-detail-demo-note">
        <FlaskConical size={13} />
        <span>{t.demoNote}</span>
      </p>

      <div className="radar-detail-actions">
        <Button variant="hero" size="sm" onClick={onAction}>
          <Sparkles size={14} />
          {t.actionPreview}
          <Arrow size={14} />
        </Button>
        <Button variant="quiet" size="sm" onClick={onClear}>
          {t.actionClose}
        </Button>
      </div>
    </aside>
  );
}
