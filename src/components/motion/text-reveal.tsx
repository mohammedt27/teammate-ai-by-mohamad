import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { prefersReducedMotion } from "./motion-config";

function useRevealOnce<T extends HTMLElement>(threshold = 0.14) {
  const ref = useRef<T>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (prefersReducedMotion() || !("IntersectionObserver" in window)) {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold, rootMargin: "0px 0px -28px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [threshold]);

  return { ref, visible };
}

type HeadingTag = "h2" | "h3" | "p" | "span";

export function WordReveal({
  text,
  as: Tag = "h2",
  className = "",
  baseDelay = 0,
  stepMs = 42,
}: {
  text: string;
  as?: HeadingTag;
  className?: string;
  baseDelay?: number;
  stepMs?: number;
}) {
  const { ref, visible } = useRevealOnce<HTMLElement>(0.15);
  const words = text.trim().split(/\s+/);

  return (
    <Tag
      ref={ref as never}
      className={`word-reveal ${visible ? "is-visible" : ""} ${className}`.trim()}
    >
      {words.map((word, index) => (
        <span key={`${index}-${word}`} className="word-reveal-unit">
          <span
            className="word-reveal-word"
            style={{ "--word-delay": `${baseDelay + index * stepMs}ms` } as CSSProperties}
          >
            {word}
          </span>
          {index < words.length - 1 ? " " : ""}
        </span>
      ))}
    </Tag>
  );
}

export function TextReveal({
  children,
  variant = "fade-up",
  delay = 0,
  className = "",
}: {
  children: ReactNode;
  variant?: "fade-up" | "blur";
  delay?: number;
  className?: string;
}) {
  const { ref, visible } = useRevealOnce<HTMLDivElement>(0.12);

  return (
    <div
      ref={ref}
      className={`text-reveal text-reveal--${variant} ${visible ? "is-visible" : ""} ${className}`.trim()}
      style={{ "--reveal-delay": `${delay}ms` } as CSSProperties}
    >
      {children}
    </div>
  );
}
