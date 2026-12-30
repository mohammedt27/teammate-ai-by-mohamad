import { useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  FlaskConical,
  Pause,
  Play,
  Radar,
  RotateCcw,
  SlidersHorizontal,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Language } from "@/components/landing/content";
import { AmbientBackdrop, Reveal, TiltCard, prefersReducedMotion } from "@/components/motion";
import {
  RADAR_CATEGORIES,
  filterRadarSignals,
  radarCopy,
  radarSignals,
  type RadarFilter,
  type RadarSignal,
} from "./radar-data";
import { RadarCanvas } from "./radar-canvas";
import { RadarDetailPanel } from "./radar-detail-panel";

const FILTER_OPTIONS: readonly RadarFilter[] = ["all", ...RADAR_CATEGORIES];

export function InnovationRadar({
  language,
  onOpenPreview,
}: {
  language: Language;
  onOpenPreview: () => void;
}) {
  const [filter, setFilter] = useState<RadarFilter>("all");
  const [selectedId, setSelectedId] = useState<string | null>(radarSignals[0]?.id ?? null);
  const [paused, setPaused] = useState(false);
  const bearingRef = useRef<HTMLSpanElement>(null);
  const detailRef = useRef<HTMLDivElement>(null);
  const t = radarCopy[language];
  const Arrow = language === "ar" ? ArrowLeft : ArrowRight;

  const visibleSignals = useMemo(() => filterRadarSignals(filter), [filter]);
  const visibleIds = useMemo(
    () => new Set(visibleSignals.map((signal) => signal.id)),
    [visibleSignals],
  );

  const selectedSignal = useMemo(
    () => visibleSignals.find((signal) => signal.id === selectedId) ?? null,
    [visibleSignals, selectedId],
  );

  const handleFilterChange = (next: RadarFilter) => {
    setFilter(next);
    const nextList = filterRadarSignals(next);
    if (selectedId && !nextList.some((item) => item.id === selectedId)) {
      setSelectedId(nextList[0]?.id ?? null);
    }
  };

  const handleReset = () => {
    setFilter("all");
    setSelectedId(radarSignals[0]?.id ?? null);
    setPaused(false);
  };

  const handleSelectSignal = (signal: RadarSignal, scrollToInspector = false) => {
    if (!visibleIds.has(signal.id)) {
      setFilter(signal.category);
    }
    setSelectedId(signal.id);
    if (scrollToInspector && detailRef.current) {
      detailRef.current.scrollIntoView({
        behavior: prefersReducedMotion() ? "instant" : "smooth",
        block: "nearest",
      });
    }
  };

  const isFilteredOrChanged = filter !== "all" || selectedId !== radarSignals[0]?.id || paused;

  return (
    <section className="section radar-section" id="innovation-radar">
      <AmbientBackdrop variant="section" />
      <div className="shell radar-shell">
        <Reveal>
          <div className="radar-header">
            <div className="radar-heading-group">
              <span className="eyebrow radar-eyebrow" dir="ltr">
                <Radar size={13} />
                {t.eyebrow}
              </span>
              <h2>{t.title}</h2>
              <p>{t.subtitle}</p>
            </div>
            <span className="radar-demo-pill">
              <FlaskConical size={13} />
              {t.demoBadge}
            </span>
          </div>
        </Reveal>

        {/* HUD telemetry bar */}
        <Reveal delay={60}>
          <div className="radar-hud-bar" role="status" aria-live="polite">
            <div className="radar-hud-metric">
              <span>{t.hudSignals}</span>
              <strong dir="ltr">
                {String(visibleSignals.length).padStart(2, "0")} /{" "}
                {String(radarSignals.length).padStart(2, "0")}
              </strong>
            </div>
            <div className="radar-hud-metric">
              <span>{t.hudCategory}</span>
              <strong className={filter !== "all" ? `radar-text-${filter}` : ""}>
                {t.categories[filter]}
              </strong>
            </div>
            <div className="radar-hud-metric">
              <span>{t.hudStatus}</span>
              <strong className="radar-status-live">
                <span
                  className={`radar-live-dot ${paused ? "is-paused" : ""}`}
                  aria-hidden="true"
                />
                {paused ? t.hudPaused : t.hudScanning}
              </strong>
            </div>
            <div className="radar-hud-metric is-bearing">
              <span>{t.hudBearing}</span>
              <strong dir="ltr">
                <span ref={bearingRef}>024°</span> · SYS-OK
              </strong>
            </div>
          </div>
        </Reveal>

        {/* Category filter & compact control panel */}
        <Reveal delay={100}>
          <div className="radar-controls">
            <div className="radar-filters" role="group" aria-label={t.filterAria}>
              <span className="radar-filter-icon" aria-hidden="true">
                <SlidersHorizontal size={14} />
              </span>
              {FILTER_OPTIONS.map((item) => {
                const count = filterRadarSignals(item).length;
                const active = filter === item;
                return (
                  <button
                    key={item}
                    type="button"
                    aria-pressed={active}
                    className={`radar-filter-btn ${item !== "all" ? `radar-cat-${item}` : ""} ${
                      active ? "is-active" : ""
                    }`}
                    onClick={() => handleFilterChange(item)}
                  >
                    {item !== "all" && <span className="radar-dot" aria-hidden="true" />}
                    <span>{t.categories[item]}</span>
                    <small dir="ltr">{count}</small>
                  </button>
                );
              })}
            </div>
            <div className="radar-control-actions">
              <Button
                variant="quiet"
                size="sm"
                onClick={() => setPaused((value) => !value)}
                aria-pressed={paused}
              >
                {paused ? <Play size={14} /> : <Pause size={14} />}
                {paused ? t.resumeScan : t.pauseScan}
              </Button>
              {isFilteredOrChanged && (
                <Button variant="ghost" size="sm" onClick={handleReset}>
                  <RotateCcw size={14} />
                  {t.resetFilter}
                </Button>
              )}
            </div>
          </div>
        </Reveal>

        {/* Main holographic radar + inspector panel */}
        <div className="radar-workspace">
          <div className="radar-visual-column">
            <RadarCanvas
              language={language}
              visibleIds={visibleIds}
              selectedId={selectedSignal?.id ?? null}
              paused={paused}
              bearingRef={bearingRef}
              onSelect={(signal) => handleSelectSignal(signal, false)}
            />
            <p className="radar-hint">{t.hoverHint}</p>
          </div>
          <div ref={detailRef} className="radar-inspector-column">
            <RadarDetailPanel
              signal={selectedSignal}
              language={language}
              onClear={() => setSelectedId(null)}
              onAction={onOpenPreview}
            />
          </div>
        </div>

        {/* Discovery Experience cards synced with the radar */}
        <div className="radar-discovery">
          <Reveal>
            <div className="radar-discovery-head">
              <div>
                <h3>{t.discoveryHeading}</h3>
                <p>{t.discoverySubheading}</p>
              </div>
              <span className="radar-discovery-count" dir="ltr">
                {visibleSignals.length} {language === "ar" ? "إشارات" : "SIGNALS"}
              </span>
            </div>
          </Reveal>
          <div className="radar-card-grid" key={`${language}-${filter}`}>
            {visibleSignals.map((signal) => {
              const isSelected = selectedSignal?.id === signal.id;
              return (
                <TiltCard key={signal.id}>
                  <article
                    className={`radar-card radar-cat-${signal.category} ${
                      isSelected ? "is-selected" : ""
                    }`}
                  >
                    <div className="radar-card-top">
                      <span className={`radar-category-pill radar-cat-${signal.category}`}>
                        <span className="radar-dot" aria-hidden="true" />
                        {t.categories[signal.category]}
                      </span>
                      <span className="radar-difficulty-badge">
                        {t.difficulties[signal.difficulty]}
                      </span>
                    </div>
                    <h4>{signal.title[language]}</h4>
                    <p>{signal.summary[language]}</p>
                    <div className="tags" dir="ltr">
                      {signal.skills.slice(0, 3).map((skill) => (
                        <span className="tag" key={skill}>
                          {skill}
                        </span>
                      ))}
                    </div>
                    <div className="radar-card-bottom">
                      <span className="radar-card-code" dir="ltr">
                        {signal.code}
                      </span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleSelectSignal(signal, true)}
                      >
                        {isSelected ? t.selectedBadge : t.discoverAction}
                        <Arrow size={14} />
                      </Button>
                    </div>
                  </article>
                </TiltCard>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
