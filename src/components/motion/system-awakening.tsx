import { useCallback, useEffect, useState } from "react";
import { Network } from "lucide-react";
import { prefersReducedMotion } from "./motion-config";

const SESSION_KEY = "teammate-ai:awakened";

const PARTICLES = [
  { x: -160, y: -96, delay: 0, size: 5 },
  { x: 175, y: -88, delay: 40, size: 4 },
  { x: -140, y: 110, delay: 80, size: 5 },
  { x: 150, y: 104, delay: 30, size: 4 },
  { x: -210, y: 8, delay: 60, size: 3 },
  { x: 215, y: -10, delay: 90, size: 3 },
  { x: -55, y: -155, delay: 50, size: 4 },
  { x: 68, y: 152, delay: 70, size: 4 },
  { x: -105, y: -42, delay: 20, size: 3 },
  { x: 112, y: 46, delay: 110, size: 3 },
  { x: 22, y: -120, delay: 95, size: 3 },
  { x: -28, y: 126, delay: 45, size: 4 },
] as const;

/**
 * 01. System Awakening — one-time cinematic particle convergence forming the
 * TEAMMATE AI logo (~1.75s). Plays once per browser session, is immediately
 * skippable, respects prefers-reduced-motion, and never blocks SSR or routing.
 */
export function SystemAwakening() {
  const [phase, setPhase] = useState<"idle" | "active" | "exiting" | "done">("idle");

  const dismiss = useCallback(() => {
    setPhase((current) => {
      if (current === "done" || current === "idle") return "done";
      try {
        window.sessionStorage.setItem(SESSION_KEY, "1");
      } catch {
        // ignore storage restrictions
      }
      return "exiting";
    });
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (prefersReducedMotion()) {
      setPhase("done");
      return;
    }
    let alreadyPlayed = false;
    try {
      alreadyPlayed = window.sessionStorage.getItem(SESSION_KEY) === "1";
    } catch {
      alreadyPlayed = false;
    }
    if (alreadyPlayed) {
      setPhase("done");
      return;
    }

    setPhase("active");
    const exitTimer = window.setTimeout(() => {
      try {
        window.sessionStorage.setItem(SESSION_KEY, "1");
      } catch {
        // ignore storage restrictions
      }
      setPhase("exiting");
    }, 1450);

    const doneTimer = window.setTimeout(() => {
      setPhase("done");
    }, 1850);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" || event.key === " " || event.key === "Enter") {
        dismiss();
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(doneTimer);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [dismiss]);

  useEffect(() => {
    if (phase !== "exiting") return;
    const t = window.setTimeout(() => setPhase("done"), 420);
    return () => window.clearTimeout(t);
  }, [phase]);

  if (phase === "idle" || phase === "done") return null;

  return (
    <div
      className={`awakening-overlay ${phase === "exiting" ? "is-exiting" : ""}`}
      role="presentation"
      onClick={dismiss}
    >
      <div className="awakening-stage" aria-hidden="true">
        <div className="awakening-pulse" />
        <div className="awakening-particles">
          {PARTICLES.map((p, index) => (
            <span
              key={index}
              className="awakening-particle"
              style={{
                ["--px" as string]: `${p.x}px`,
                ["--py" as string]: `${p.y}px`,
                ["--p-delay" as string]: `${p.delay}ms`,
                width: `${p.size}px`,
                height: `${p.size}px`,
              }}
            />
          ))}
        </div>
        <div className="awakening-logo" dir="ltr">
          <span className="awakening-mark">
            <Network strokeWidth={1.8} />
          </span>
          <span className="awakening-wordmark">
            TEAMMATE <span className="text-primary">AI</span>
          </span>
        </div>
      </div>
      <button
        type="button"
        className="awakening-skip"
        onClick={(e) => {
          e.stopPropagation();
          dismiss();
        }}
      >
        Skip
      </button>
    </div>
  );
}
