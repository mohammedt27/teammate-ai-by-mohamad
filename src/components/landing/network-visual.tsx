import { useState } from "react";
import { BrainCircuit, FolderKanban, Sparkles, Users, UserRound, Wrench } from "lucide-react";
import { copy, type Language, type NetworkNodeId } from "./content";

const nodes: { id: NetworkNodeId; x: number; y: number; icon: typeof Users }[] = [
  { id: "people", x: 50, y: 11, icon: UserRound },
  { id: "skills", x: 84, y: 36, icon: Wrench },
  { id: "projects", x: 72, y: 80, icon: FolderKanban },
  { id: "teams", x: 28, y: 80, icon: Users },
  { id: "ai", x: 16, y: 36, icon: BrainCircuit },
];

export function NetworkVisualization({ language }: { language: Language }) {
  const [active, setActive] = useState<NetworkNodeId>("ai");
  const t = copy[language];
  const activeNode = nodes.find((node) => node.id === active);
  const detail = t.networkDetails[active];

  return (
    <div className="network-wrap">
      <div className="network-topline">
        <span className="demo-label">
          <Sparkles size={12} />
          {t.demo}
        </span>
        <span>{t.networkLabel}</span>
      </div>
      <div className="network-scene" dir="ltr">
        <div className="network-grid" aria-hidden="true" />
        <svg
          className="network-lines"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          {nodes.map((node) => (
            <line
              key={node.id}
              className={active === node.id ? "is-active" : ""}
              x1="50"
              y1="48"
              x2={node.x}
              y2={node.y}
            />
          ))}
          <line x1="50" y1="11" x2="84" y2="36" />
          <line x1="84" y1="36" x2="72" y2="80" />
          <line x1="72" y1="80" x2="28" y2="80" />
          <line x1="28" y1="80" x2="16" y2="36" />
          <line x1="16" y1="36" x2="50" y2="11" />
        </svg>
        <button
          className="network-core"
          aria-label={t.networkNodes.ai}
          onClick={() => setActive("ai")}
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
              className={`network-node ${active === node.id ? "is-active" : ""}`}
              style={{ left: `${node.x}%`, top: `${node.y}%` }}
              onClick={() => setActive(node.id)}
              aria-pressed={active === node.id}
              aria-label={t.networkNodes[node.id]}
            >
              <Icon />
              <span>{t.networkNodes[node.id]}</span>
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
      <div className="network-detail" aria-live="polite">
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
