import { Check, Compass, Fingerprint, ShieldCheck, Sparkles, Target } from "lucide-react";
import { AmbientBackdrop, TextReveal, TiltCard, WordReveal } from "@/components/motion";
import { copy, type Language } from "./content";

export function AboutSection({ language }: { language: Language }) {
  const t = copy[language];

  return (
    <section className="section about-section" id="about">
      <AmbientBackdrop variant="section" />
      <div className="shell about-stack">
        <div className="about-intro">
          <TextReveal variant="fade-up" delay={0}>
            <span className="eyebrow">
              <Fingerprint size={14} />
              {t.aboutLabel}
            </span>
          </TextReveal>
          <WordReveal text={t.aboutTitle} as="h2" className="about-headline" baseDelay={60} />
          <TextReveal variant="blur" delay={200} className="about-lead-group">
            <p className="about-lead">{t.aboutText}</p>
            <p className="about-story">{t.aboutStory}</p>
          </TextReveal>
          <TextReveal variant="fade-up" delay={300}>
            <div className="about-philosophy">
              <div className="about-philosophy-quote">
                <span className="about-philosophy-label">
                  <Sparkles size={13} />
                  {t.aboutPhilosophyLabel}
                </span>
                <blockquote>{t.aboutPhilosophy}</blockquote>
              </div>
              <span className="about-tagline-pill" dir="ltr">
                Find Your People. Build Something Greater.
              </span>
            </div>
          </TextReveal>
        </div>

        <div className="about-pillars">
          <TextReveal variant="fade-up" delay={80} className="about-pillar-wrap">
            <article className="about-pillar about-pillar--vision">
              <div className="about-pillar-head">
                <span className="about-pillar-icon">
                  <Compass size={18} />
                </span>
                <span className="eyebrow">{t.visionLabel}</span>
              </div>
              <WordReveal text={t.visionTitle} as="h3" baseDelay={120} stepMs={36} />
              <TextReveal variant="blur" delay={220}>
                <p>{t.visionText}</p>
              </TextReveal>
            </article>
          </TextReveal>

          <TextReveal variant="fade-up" delay={160} className="about-pillar-wrap">
            <article className="about-pillar about-pillar--mission">
              <div className="about-pillar-head">
                <span className="about-pillar-icon">
                  <Target size={18} />
                </span>
                <span className="eyebrow">{t.missionLabel}</span>
              </div>
              <WordReveal text={t.missionTitle} as="h3" baseDelay={180} stepMs={36} />
              <TextReveal variant="blur" delay={280}>
                <p>{t.missionText}</p>
              </TextReveal>
            </article>
          </TextReveal>
        </div>

        <TextReveal variant="fade-up" delay={100}>
          <TiltCard maxDeg={2.5}>
            <article className="founder-showcase">
              <div className="founder-identity">
                <div className="founder-monogram" dir="ltr">
                  MT
                  <span />
                </div>
                <span className="eyebrow">{t.founderLabel}</span>
                <h3 className="founder-name">
                  <WordReveal
                    text={language === "ar" ? "محمد طارق" : "Mohammed Tareq"}
                    as="span"
                    baseDelay={100}
                    stepMs={55}
                  />{" "}
                  <TextReveal variant="blur" delay={210} className="founder-name-alt-wrap">
                    <bdi className="founder-name-alt" dir={language === "ar" ? "ltr" : "rtl"}>
                      ({language === "ar" ? "Mohammed Tareq" : "محمد طارق"})
                    </bdi>
                  </TextReveal>
                </h3>
                <strong className="founder-role">{t.founderRole}</strong>
                <span className="founder-signature" dir="ltr">
                  TEAMMATE AI · 2026
                </span>
              </div>
              <div className="founder-narrative">
                <TextReveal variant="blur" delay={200}>
                  <p className="founder-lead">{t.founderStoryLead}</p>
                </TextReveal>
                <TextReveal variant="blur" delay={300}>
                  <p className="founder-bio">{t.founderText}</p>
                </TextReveal>
              </div>
            </article>
          </TiltCard>
        </TextReveal>

        <TextReveal variant="fade-up" delay={100}>
          <article className="ip-panel" aria-labelledby="ip-heading">
            <div className="ip-header">
              <span className="ip-icon">
                <ShieldCheck size={20} />
              </span>
              <div>
                <span className="eyebrow">{t.ipLabel}</span>
                <WordReveal text={t.ipTitle} as="h3" baseDelay={100} stepMs={36} />
              </div>
            </div>
            <TextReveal variant="blur" delay={200}>
              <p className="ip-intro" id="ip-heading">
                {t.ipIntro}
              </p>
            </TextReveal>
            <ul className="ip-list">
              {t.ipItems.map((item, index) => (
                <li key={item}>
                  <TextReveal variant="fade-up" delay={220 + index * 55}>
                    <span className="ip-item">
                      <Check size={14} />
                      <span>{item}</span>
                    </span>
                  </TextReveal>
                </li>
              ))}
            </ul>
            <TextReveal variant="blur" delay={340}>
              <div className="ip-notices">
                <p>{t.ipRestriction}</p>
                <p className="ip-third-party">{t.ipThirdParty}</p>
              </div>
            </TextReveal>
          </article>
        </TextReveal>
      </div>
    </section>
  );
}
