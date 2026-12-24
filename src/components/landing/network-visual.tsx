import { useEffect, useRef, useState, type CSSProperties } from "react";
import { BrainCircuit, FolderKanban, Sparkles, Users, UserRound, Wrench } from "lucide-react";
import { ParallaxLayer } from "@/components/motion";
import { copy, type Language, type NetworkNodeId } from "./content";

const nodes: {
  id: NetworkNodeId;
  x: number;
  y: number;
  icon: typeof Users;
  floatDuration: string;
  floatDelay: string;
}[] = [
  { id: "people", x: 50, y: 11, icon: UserRound, floatDuration: "6.4s", floatDelay: "0s" },
  { id: "skills", x: 84, y: 36, icon: Wrench, floatDuration: "7.2s", floatDelay: "-1.4s" },
  { id: "projects", x: 72, y: 80, icon: FolderKanban, floatDuration: "6.8s", floatDelay: "-2.8s" },
  { id: "teams", x: 28, y: 80, icon: Users, floatDuration: "7.6s", floatDelay: "-0.9s" },
  { id: "ai", x: 16, y: 36, icon: BrainCircuit, floatDuration: "6.1s", floatDelay: "-2.1s" },
];

const outerEdges: [NetworkNodeId, NetworkNodeId, number, number, number, number][] = [
  ["people", "skills", 50, 11, 84, 36],
  ["skills", "projects", 84, 36, 72, 80],
  ["projects", "teams", 72, 80, 28, 80],
  ["teams", "ai", 28, 80, 16, 36],
  ["ai", "people", 16, 36, 50, 11],
];

export function NetworkVisualization({ language }: { language: Language }) {
  const [active, setActive] = useState<NetworkNodeId>("ai");
  const [hovered, setHovered] = useState<NetworkNodeId | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const t = copy[language];
  const highlighted = hovered ?? active;
  const activeNode = nodes.find((node) => node.id === active);
  const detail = t.networkDetails[active];

  // Freeze the flowing lines/pulses while the hero is scrolled out of view —
  // off-screen CSS animations otherwise keep spending paint budget the radar
  // and other visible sections need.
  useEffect(() => {
    const node = wrapRef.current;
    if (!node || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        node.setAttribute("data-idle", entry?.isIntersecting ? "false" : "true");
      },
      { threshold: 0 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="network-wrap universe-wrap" ref={wrapRef}>
      <div className="network-topline">
        <span className="demo-label">
          <Sparkles size={12} />
          {t.demo}
        </span>
        <span>{t.networkLabel}</span>
      </div>
      <div className="network-scene" dir="ltr">
        <div className="network-grid" aria-hidden="true" />
        <ParallaxLayer speed="networkOuter" maxOffset={18} className="universe-orbits" ariaHidden>
          <div className="universe-orbit universe-orbit--outer">
            <span className="orbit-satellite orbit-satellite--primary" />
            <span className="orbit-satellite orbit-satellite--blue" />
          </div>
          <div className="universe-orbit universe-orbit--inner">
            <span className="orbit-satellite orbit-satellite--mint" />
          </div>
        </ParallaxLayer>
        <svg
          className="network-lines"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          {outerEdges.map(([from, to, x1, y1, x2, y2]) => (
            <line
              key={`${from}-${to}`}
              className={highlighted === from || highlighted === to ? "is-related" : ""}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
            />
          ))}
          {nodes.map((node) => {
            const isHot = highlighted === node.id;
            return (
              <g key={node.id}>
                <line
                  className={isHot ? "is-active" : ""}
                  x1="50"
                  y1="48"
                  x2={node.x}
                  y2={node.y}
                />
                {isHot && (
                  <circle
                    className="network-pulse"
                    r="1.35"
                    cx={(50 + node.x) / 2}
                    cy={(48 + node.y) / 2}
                  />
                )}
              </g>
            );
          })}
        </svg>
        <button
          className="network-core"
          aria-label={t.networkNodes.ai}
          onClick={() => setActive("ai")}
          onMouseEnter={() => setHovered("ai")}
          onMouseLeave={() => setHovered(null)}
        >
          <span>
            <Sparkles />
          </span>
          <strong>
            TEAMMATE <b>AI</b>
          </strong>
        </button>
        {nodes.map((node) => {
          const Icon = node.icon;
          return (
            <button
              key={node.id}
              className={`network-node ${active === node.id ? "is-active" : ""} ${hovered === node.id ? "is-hovered" : ""}`}
              style={
                {
                  left: `${node.x}%`,
                  top: `${node.y}%`,
                  "--node-float-duration": node.floatDuration,
                  "--node-float-delay": node.floatDelay,
                } as CSSProperties
              }
              onClick={() => setActive(node.id)}
              onMouseEnter={() => setHovered(node.id)}
              onMouseLeave={() => setHovered(null)}
              aria-pressed={active === node.id}
              aria-label={t.networkNodes[node.id]}
            >
              <span className="network-node-body">
                <Icon />
                <span>{t.networkNodes[node.id]}</span>
              </span>
            </button>
          );
        })}
        <div className="network-score" dir={language === "ar" ? "rtl" : "ltr"}>
          <span className="match-icon">
            <Sparkles size={16} />
          </span>
          <div>
            <strong>94% · {t.networkMatch}</strong>
            <small>{t.networkMatchNote}</small>
          </div>
        </div>
      </div>
      <div className="network-detail" key={`${language}-${active}`} aria-live="polite">
        <span className="network-detail-icon">
          {activeNode ? <activeNode.icon /> : <Sparkles />}
        </span>
        <div>
          <strong>{detail.title}</strong>
          <p>{detail.text}</p>
        </div>
      </div>
      <p className="network-hint">{t.networkHint}</p>
    </div>
  );
}
