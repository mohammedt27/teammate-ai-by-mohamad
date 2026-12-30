import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { prefersReducedMotion } from "./motion-config";

type FullscreenDocument = Document & {
  webkitFullscreenElement?: Element | null;
  webkitFullscreenEnabled?: boolean;
  webkitExitFullscreen?: () => Promise<void> | void;
};

type FullscreenElement = HTMLElement & {
  webkitRequestFullscreen?: () => Promise<void> | void;
};

export interface FullscreenContextValue {
  isFullscreen: boolean;
  isSupported: boolean;
  isStandalone: boolean;
  isTransitioning: boolean;
  toggleFullscreen: () => Promise<"entered" | "exited" | "unsupported">;
}

const FullscreenContext = createContext<FullscreenContextValue>({
  isFullscreen: false,
  isSupported: false,
  isStandalone: false,
  isTransitioning: false,
  toggleFullscreen: async () => "unsupported",
});

function getActiveFullscreenElement(): Element | null {
  if (typeof document === "undefined") return null;
  const doc = document as FullscreenDocument;
  return doc.fullscreenElement ?? doc.webkitFullscreenElement ?? null;
}

function detectFullscreenSupport(): boolean {
  if (typeof document === "undefined") return false;
  const doc = document as FullscreenDocument;
  const root = document.documentElement as FullscreenElement;
  const enabled = doc.fullscreenEnabled ?? doc.webkitFullscreenEnabled ?? true;
  return Boolean(enabled && (root.requestFullscreen || root.webkitRequestFullscreen));
}

function detectStandaloneDisplay(): boolean {
  if (typeof window === "undefined") return false;
  const mediaStandalone = window.matchMedia("(display-mode: standalone)").matches;
  const navStandalone = Boolean((window.navigator as { standalone?: boolean }).standalone);
  return mediaStandalone || navStandalone;
}

/**
 * Manages native document-level fullscreen state at the application root so
 * fullscreen persists seamlessly across TanStack Router page navigations.
 * Never activates fullscreen automatically without explicit user interaction.
 */
export function FullscreenProvider({ children }: { children: ReactNode }) {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isSupported, setIsSupported] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const timerRef = useRef<number | null>(null);

  const triggerTransitionPulse = useCallback(() => {
    if (typeof window === "undefined" || prefersReducedMotion()) return;
    setIsTransitioning(true);
    document.documentElement.setAttribute("data-fullscreen-transition", "true");
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      setIsTransitioning(false);
      document.documentElement.removeAttribute("data-fullscreen-transition");
      timerRef.current = null;
    }, 360);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    setIsSupported(detectFullscreenSupport());
    setIsStandalone(detectStandaloneDisplay());

    const syncState = () => {
      const active = Boolean(getActiveFullscreenElement());
      setIsFullscreen((prev) => {
        if (prev !== active) triggerTransitionPulse();
        return active;
      });
      if (active) document.documentElement.setAttribute("data-fullscreen", "true");
      else document.documentElement.removeAttribute("data-fullscreen");
    };

    syncState();
    document.addEventListener("fullscreenchange", syncState);
    document.addEventListener("webkitfullscreenchange", syncState);

    const standaloneMedia = window.matchMedia("(display-mode: standalone)");
    const onStandaloneChange = () => setIsStandalone(detectStandaloneDisplay());
    standaloneMedia.addEventListener("change", onStandaloneChange);

    return () => {
      document.removeEventListener("fullscreenchange", syncState);
      document.removeEventListener("webkitfullscreenchange", syncState);
      standaloneMedia.removeEventListener("change", onStandaloneChange);
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      document.documentElement.removeAttribute("data-fullscreen");
      document.documentElement.removeAttribute("data-fullscreen-transition");
    };
  }, [triggerTransitionPulse]);

  const toggleFullscreen = useCallback(async (): Promise<"entered" | "exited" | "unsupported"> => {
    if (typeof document === "undefined") return "unsupported";
    const doc = document as FullscreenDocument;
    const root = document.documentElement as FullscreenElement;

    try {
      if (getActiveFullscreenElement()) {
        if (doc.exitFullscreen) await doc.exitFullscreen();
        else if (doc.webkitExitFullscreen) await doc.webkitExitFullscreen();
        return "exited";
      }
      if (root.requestFullscreen) {
        await root.requestFullscreen();
        return "entered";
      }
      if (root.webkitRequestFullscreen) {
        await root.webkitRequestFullscreen();
        return "entered";
      }
      return "unsupported";
    } catch {
      return "unsupported";
    }
  }, []);

  return (
    <FullscreenContext.Provider
      value={{ isFullscreen, isSupported, isStandalone, isTransitioning, toggleFullscreen }}
    >
      {children}
      <div
        className={`fullscreen-cinematic-veil ${isTransitioning ? "is-active" : ""}`}
        aria-hidden="true"
      />
    </FullscreenContext.Provider>
  );
}

export function useFullscreen() {
  return useContext(FullscreenContext);
}
