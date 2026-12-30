import type { CSSProperties } from "react";
import { ParallaxLayer } from "./parallax";

export type FloatingSceneVariant = "hero" | "section" | "preview" | "about" | "cta";

function WireframeCube({ style }: { style?: CSSProperties }) {
  return (
    <div className="float-object float-cube-wrap" style={style}>
      <div className="float-cube">
        <span className="cube-face cube-front" />
        <span className="cube-face cube-back" />
        <span className="cube-face cube-right" />
        <span className="cube-face cube-left" />
        <span className="cube-face cube-top" />
        <span className="cube-face cube-bottom" />
      </div>
    </div>
  );
}

function GlassPanelShard({
  variant = "code",
  style,
}: {
  variant?: "code" | "match" | "academic";
  style?: CSSProperties;
}) {
  return (
    <div className={`float-object float-glass float-glass--${variant}`} style={style}>
      <div className="float-glass-inner">
        <span className="float-glass-dot" />
        <span className="float-glass-bar float-glass-bar--lg" />
        <span className="float-glass-bar float-glass-bar--sm" />
      </div>
    </div>
  );
}

function NeuralLattice({ style }: { style?: CSSProperties }) {
  return (
    <div className="float-object float-lattice" style={style}>
      <svg viewBox="0 0 120 120" fill="none" aria-hidden="true">
        <line x1="22" y1="30" x2="64" y2="20" />
        <line x1="64" y1="20" x2="98" y2="54" />
        <line x1="22" y1="30" x2="48" y2="78" />
        <line x1="48" y1="78" x2="98" y2="54" />
        <line x1="64" y1="20" x2="48" y2="78" />
        <line x1="48" y1="78" x2="76" y2="100" />
        <circle cx="22" cy="30" r="3.5" className="lattice-node lattice-node--primary" />
        <circle cx="64" cy="20" r="4" className="lattice-node lattice-node--blue" />
        <circle cx="98" cy="54" r="3.5" className="lattice-node lattice-node--mint" />
        <circle cx="48" cy="78" r="4.5" className="lattice-node lattice-node--primary" />
        <circle cx="76" cy="100" r="3" className="lattice-node lattice-node--blue" />
      </svg>
    </div>
  );
}

function OrbitalPrism({ style }: { style?: CSSProperties }) {
  return (
    <div className="float-object float-prism" style={style}>
      <div className="float-prism-ring" />
      <div className="float-prism-core" />
    </div>
  );
}

export function FloatingObjects({ variant = "section" }: { variant?: FloatingSceneVariant }) {
  if (variant === "hero") {
    return (
      <div className="floating-scene floating-scene--hero" aria-hidden="true">
        <ParallaxLayer speed={0.19} horizontal={0.14} maxOffset={48} className="floating-depth">
          <WireframeCube
            style={
              {
                top: "14%",
                insetInlineStart: "4%",
                "--depth-x": "16px",
                "--depth-y": "12px",
                "--float-dur": "13s",
                "--float-del": "-2s",
              } as CSSProperties
            }
          />
        </ParallaxLayer>
        <ParallaxLayer speed={-0.14} horizontal={-0.1} maxOffset={42} className="floating-depth">
          <GlassPanelShard
            variant="match"
            style={
              {
                top: "72%",
                insetInlineStart: "3%",
                "--depth-x": "-14px",
                "--depth-y": "10px",
                "--float-dur": "15s",
                "--float-del": "-5s",
              } as CSSProperties
            }
          />
        </ParallaxLayer>
        <ParallaxLayer speed={0.13} horizontal={-0.12} maxOffset={36} className="floating-depth">
          <NeuralLattice
            style={
              {
                top: "12%",
                insetInlineEnd: "3%",
                "--depth-x": "18px",
                "--depth-y": "-12px",
                "--float-dur": "17s",
                "--float-del": "-3s",
              } as CSSProperties
            }
          />
        </ParallaxLayer>
        <ParallaxLayer speed={-0.11} maxOffset={34} className="floating-depth">
          <OrbitalPrism
            style={
              {
                bottom: "10%",
                insetInlineEnd: "5%",
                "--depth-x": "-12px",
                "--depth-y": "-10px",
                "--float-dur": "14s",
                "--float-del": "-6s",
              } as CSSProperties
            }
          />
        </ParallaxLayer>
      </div>
    );
  }

  if (variant === "preview" || variant === "about") {
    return (
      <div className={`floating-scene floating-scene--${variant}`} aria-hidden="true">
        <ParallaxLayer speed={0.16} horizontal={0.12} maxOffset={40} className="floating-depth">
          <GlassPanelShard
            variant={variant === "preview" ? "code" : "academic"}
            style={
              {
                top: "14%",
                insetInlineEnd: "2.5%",
                "--depth-x": "14px",
                "--depth-y": "10px",
                "--float-dur": "16s",
                "--float-del": "-4s",
              } as CSSProperties
            }
          />
        </ParallaxLayer>
        <ParallaxLayer speed={-0.15} horizontal={-0.1} maxOffset={38} className="floating-depth">
          <OrbitalPrism
            style={
              {
                bottom: "16%",
                insetInlineStart: "2.5%",
                "--depth-x": "-12px",
                "--depth-y": "12px",
                "--float-dur": "18s",
                "--float-del": "-7s",
              } as CSSProperties
            }
          />
        </ParallaxLayer>
      </div>
    );
  }

  if (variant === "cta") {
    return (
      <div className="floating-scene floating-scene--cta" aria-hidden="true">
        <ParallaxLayer speed={0.14} maxOffset={32} className="floating-depth">
          <WireframeCube
            style={
              {
                top: "20%",
                insetInlineStart: "6%",
                "--depth-x": "12px",
                "--depth-y": "10px",
                "--float-dur": "14s",
                "--float-del": "-1s",
              } as CSSProperties
            }
          />
        </ParallaxLayer>
        <ParallaxLayer speed={-0.13} maxOffset={32} className="floating-depth">
          <NeuralLattice
            style={
              {
                bottom: "14%",
                insetInlineEnd: "6%",
                "--depth-x": "-14px",
                "--depth-y": "-10px",
                "--float-dur": "16s",
                "--float-del": "-4s",
              } as CSSProperties
            }
          />
        </ParallaxLayer>
      </div>
    );
  }

  return (
    <div className="floating-scene floating-scene--section" aria-hidden="true">
      <ParallaxLayer speed={0.15} horizontal={0.1} maxOffset={36} className="floating-depth">
        <NeuralLattice
          style={
            {
              top: "12%",
              insetInlineStart: "2%",
              "--depth-x": "12px",
              "--depth-y": "9px",
              "--float-dur": "18s",
              "--float-del": "-2s",
            } as CSSProperties
          }
        />
      </ParallaxLayer>
      <ParallaxLayer speed={-0.14} maxOffset={34} className="floating-depth">
        <GlassPanelShard
          variant="code"
          style={
            {
              bottom: "12%",
              insetInlineEnd: "2.5%",
              "--depth-x": "-11px",
              "--depth-y": "-9px",
              "--float-dur": "15s",
              "--float-del": "-6s",
            } as CSSProperties
          }
        />
      </ParallaxLayer>
    </div>
  );
}
