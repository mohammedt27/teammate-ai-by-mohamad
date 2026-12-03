import type { CSSProperties } from "react";
import { WordReveal } from "@/components/motion/text-reveal";
import type { Language } from "./content";

export const SIGNATURE_PHRASES = [
  "ONE IDEA.",
  "MANY MINDS.",
  "LIMITLESS POSSIBILITIES.",
] as const;

function AnimatedWords({
  text,
  startDelay,
  step = 90,
}: {
  text: string;
  startDelay: number;
  step?: number;
}) {
  return (
    <>
      {text.split(/\s+/).map((word, index) => (
        <span key={`${word}-${index}`}>
          <span
            className="hero-title-word"
            style={{ "--type-delay": `${startDelay + index * step}ms` } as CSSProperties}
          >
            {word}
          </span>
          {index < text.split(/\s+/).length - 1 ? " " : null}
        </span>
      ))}
    </>
  );
}

function AnimatedLetters({ text, startDelay }: { text: string; startDelay: number }) {
  const letters = Array.from(text);
  return letters.map((letter, index) => (
    <span
      key={`${letter}-${index}`}
      className="hero-title-letter"
      style={{ "--type-delay": `${startDelay + index * 52}ms` } as CSSProperties}
    >
      {letter}
    </span>
  ));
}

export function HeroTypography({
  headline,
  emphasis,
  language,
}: {
  headline: string;
  emphasis: string;
  language: Language;
}) {
  return (
    <h1 key={language} className="hero-title" aria-label={`${headline} ${emphasis}`}>
      <span className="hero-title-line" aria-hidden="true">
        <AnimatedWords text={headline} startDelay={120} />
      </span>
      <span className="hero-title-line hero-title-accent" aria-hidden="true">
        {language === "en" ? (
          <AnimatedLetters text={emphasis} startDelay={510} />
        ) : (
          <AnimatedWords text={emphasis} startDelay={440} step={120} />
        )}
      </span>
    </h1>
  );
}

const phraseTiming = [
  { baseDelay: 30, stepMs: 110 },
  { baseDelay: 170, stepMs: 85 },
  { baseDelay: 320, stepMs: 125 },
] as const;

export function SignatureTypography({ language }: { language: Language }) {
  return (
    <section
      className="signature-typography"
      aria-labelledby="signature-typography-title"
      dir={language === "ar" ? "rtl" : "ltr"}
    >
      <div className="shell signature-shell">
        <div className="signature-topline">
          <span className="signature-kicker">
            {language === "ar" ? "التعاون، بصوتٍ أعلى." : "COLLABORATION, AMPLIFIED."}
          </span>
          <span className="signature-sequence" dir="ltr" aria-hidden="true">
            001 — 003
          </span>
        </div>
        <h2 id="signature-typography-title" className="sr-only">
          {language === "ar"
            ? "فكرة واحدة. عقول كثيرة. إمكانيات بلا حدود."
            : SIGNATURE_PHRASES.join(" ")}
        </h2>
        <div className="signature-stage" dir="ltr">
          {SIGNATURE_PHRASES.map((phrase, index) => {
            const timing = phraseTiming[index] ?? phraseTiming[0];
            return (
              <div className={`signature-row signature-row--${index + 1}`} key={phrase}>
                <span className="signature-number" aria-hidden="true">
                  0{index + 1}
                </span>
                <WordReveal
                  text={phrase}
                  as="p"
                  className={`signature-line signature-line--${index + 1}`}
                  baseDelay={timing.baseDelay}
                  stepMs={timing.stepMs}
                />
              </div>
            );
          })}
        </div>
        <p className="signature-caption">
          {language === "ar"
            ? "حين تلتقي العقول المناسبة، تتحول الفكرة إلى زخمٍ مشترك."
            : "When the right minds connect, an idea becomes shared momentum."}
        </p>
      </div>
    </section>
  );
}
