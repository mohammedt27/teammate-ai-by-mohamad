import type { CSSProperties } from "react";
import { ParallaxLayer } from "./parallax";

interface ParticleSpec {
  id: string;
  top: string;
  inlineStart: string;
  size: number;
  duration: string;
  delay: string;
  tone: "primary" | "blue" | "mint";
  mobileHidden?: boolean;
}

const HERO_PARTICLES: ParticleSpec[] = [
  {
    id: "p1",
    top: "14%",
    inlineStart: "8%",
    size: 4,
    duration: "11s",
    delay: "-1s",
    tone: "primary",
  },
  {
    id: "p2",
    top: "28%",
    inlineStart: "44%",
    size: 3,
    duration: "15s",
    delay: "-4s",
    tone: "blue",
  },
  {
    id: "p3",
    top: "68%",
    inlineStart: "16%",
    size: 5,
    duration: "13s",
    delay: "-7s",
    tone: "primary",
  },
  {
    id: "p4",
    top: "76%",
    inlineStart: "52%",
    size: 3,
    duration: "16s",
    delay: "-2s",
    tone: "mint",
    mobileHidden: true,
  },
  {
    id: "p5",
    top: "22%",
    inlineStart: "86%",
    size: 4,
    duration: "14s",
    delay: "-6s",
    tone: "blue",
    mobileHidden: true,
  },
  {
    id: "p6",
    top: "58%",
    inlineStart: "91%",
    size: 3,
    duration: "12s",
    delay: "-9s",
    tone: "primary",
    mobileHidden: true,
  },
  {
    id: "p7",
    top: "40%",
    inlineStart: "28%",
    size: 3,
    duration: "17s",
    delay: "-5s",
    tone: "blue",
    mobileHidden: true,
  },
  {
    id: "p8",
    top: "84%",
    inlineStart: "74%",
    size: 4,
    duration: "13.5s",
    delay: "-3s",
    tone: "primary",
    mobileHidden: true,
  },
];

const SECTION_PARTICLES: ParticleSpec[] = [
  {
    id: "s1",
    top: "18%",
    inlineStart: "10%",
    size: 4,
    duration: "14s",
    delay: "-2s",
    tone: "primary",
  },
  {
    id: "s2",
    top: "74%",
    inlineStart: "88%",
    size: 3,
    duration: "16s",
    delay: "-6s",
    tone: "blue",
  },
  {
    id: "s3",
    top: "36%",
    inlineStart: "82%",
    size: 4,
    duration: "13s",
    delay: "-4s",
    tone: "primary",
    mobileHidden: true,
  },
  {
    id: "s4",
    top: "64%",
    inlineStart: "18%",
    size: 3,
    duration: "15s",
    delay: "-8s",
    tone: "mint",
    mobileHidden: true,
  },
];

const FOOTER_PARTICLES: ParticleSpec[] = [
  {
    id: "f1",
    top: "24%",
    inlineStart: "14%",
    size: 3,
    duration: "15s",
    delay: "-3s",
    tone: "primary",
  },
  {
    id: "f2",
    top: "52%",
    inlineStart: "84%",
    size: 4,
    duration: "17s",
    delay: "-7s",
    tone: "blue",
  },
  {
    id: "f3",
    top: "32%",
    inlineStart: "54%",
    size: 3,
    duration: "13s",
    delay: "-5s",
    tone: "primary",
    mobileHidden: true,
  },
];

export type AmbientVariant = "hero" | "section" | "footer";

export function AmbientBackdrop({ variant = "section" }: { variant?: AmbientVariant }) {
  const particles =
    variant === "hero"
      ? HERO_PARTICLES
      : variant === "footer"
        ? FOOTER_PARTICLES
        : SECTION_PARTICLES;

  return (
    <div className={`ambient-stage ambient-stage--${variant}`} aria-hidden="true">
      <ParallaxLayer speed="ambientSlow" className="ambient-layer">
        <div className="ambient-glow ambient-glow--primary" />
      </ParallaxLayer>
      <ParallaxLayer speed="ambientMid" className="ambient-layer">
        <div className="ambient-glow ambient-glow--blue" />
      </ParallaxLayer>
      {variant !== "footer" && (
        <ParallaxLayer speed="geometry" horizontal={0.18} className="ambient-layer">
          <div className="ambient-geo ambient-geo--ring" />
          <div className="ambient-geo ambient-geo--diamond" />
        </ParallaxLayer>
      )}
      <ParallaxLayer
        speed={variant === "hero" ? 0.16 : 0.1}
        maxOffset={42}
        className="ambient-layer ambient-particles"
      >
        {particles.map((particle) => (
          <span
            key={particle.id}
            className={`ambient-particle tone-${particle.tone} ${particle.mobileHidden ? "is-desktop-only" : ""}`}
            style={
              {
                top: particle.top,
                insetInlineStart: particle.inlineStart,
                width: `${particle.size}px`,
                height: `${particle.size}px`,
                "--float-duration": particle.duration,
                "--float-delay": particle.delay,
              } as CSSProperties
            }
          />
        ))}
      </ParallaxLayer>
    </div>
  );
}
