import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  Sparkles,
  Users,
  GraduationCap,
  Code2,
  Lightbulb,
  Rocket,
  Search,
  UserRoundSearch,
  Layers3,
  Network,
  BrainCircuit,
  Menu,
  X,
  Globe2,
  Check,
  ChevronDown,
  Handshake,
  Mail,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import networkImage from "@/assets/team-network.jpg";
import {
  AmbientBackdrop,
  EnergyFlow,
  FullscreenToggle,
  LivingAtmosphere,
  Magnetic,
  ParallaxLayer,
  ReactiveGlass,
  useScrollProgress,
} from "@/components/motion";
import { copy, defaultLanguage, type Language } from "./content";
import { AccountPanel } from "./account-panel";
import { AboutSection } from "./about-section";
import { NetworkVisualization } from "./network-visual";
import { ProductPreview } from "./product-preview";
import { ProjectExplorer } from "./project-explorer";
import { Reveal } from "./motion";
import { InnovationRadar } from "@/components/radar/innovation-radar";
import { HeroTypography, SignatureTypography } from "./living-typography";

function Brand() {
  return (
    <a href="#home" className="brand" dir="ltr" aria-label="TEAMMATE AI">
      <span className="brand-mark">
        <Network strokeWidth={1.8} />
      </span>
      <span>
        TEAMMATE <span className="text-primary">AI</span>
      </span>
    </a>
  );
}

const stepIcons = [Search, UserRoundSearch, Rocket];
const featureIcons = [BrainCircuit, GraduationCap, Search, Users, Layers3, Handshake];
const audienceIcons = [GraduationCap, Code2, Lightbulb, Rocket];
const anchors = ["home", "innovation-radar", "projects", "how-it-works", "about"];

function SectionHeading({
  label,
  title,
  subtitle,
}: {
  label: string;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="section-heading">
      <span className="eyebrow">{label}</span>
      <h2>{title}</h2>
      <p>{subtitle}</p>
    </div>
  );
}

function FeatureCard({
  feature,
  index,
  language,
}: {
  feature: { title: string; description: string; details: string };
  index: number;
  language: Language;
}) {
  const [expanded, setExpanded] = useState(false);
  const t = copy[language];
  const Icon = featureIcons[index] ?? Sparkles;
  return (
    <ReactiveGlass tilt className="feature-glass-shell">
      <article className={`feature ${expanded ? "is-expanded" : ""}`}>
        <span className="feature-icon">
          <Icon />
        </span>
        <h3>{feature.title}</h3>
        <p>{feature.description}</p>
        <button
          className="feature-more"
          aria-expanded={expanded}
          onClick={() => setExpanded((value) => !value)}
        >
          {expanded ? t.showLess : t.showMore}
          <ChevronDown />
        </button>
        <div className="feature-details" aria-hidden={!expanded}>
          <div>
            <p>{feature.details}</p>
          </div>
        </div>
      </article>
    </ReactiveGlass>
  );
}

export function LandingPage() {
  const [language, setLanguage] = useState<Language>(defaultLanguage);
  const [menu, setMenu] = useState(false);
  const [accountMode, setAccountMode] = useState<"login" | "signup">("signup");
  const [activeAnchor, setActiveAnchor] = useState("home");
  const [dialog, setDialog] = useState<"account" | "contact" | null>(null);
  const { scrolled, barRef } = useScrollProgress();
  const t = copy[language];
  const Arrow = language === "ar" ? ArrowLeft : ArrowRight;

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
  }, [language]);

  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const sections = anchors
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    if (sections.length === 0) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveAnchor(entry.target.id);
          }
        }
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: 0 },
    );
    for (const section of sections) observer.observe(section);
    return () => observer.disconnect();
  }, []);

  const toggleLanguage = () => setLanguage((value) => (value === "ar" ? "en" : "ar"));
  const discover = () => {
    setDialog(null);
    setMenu(false);
    setActiveAnchor("projects");
    document.getElementById("projects")?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  };

  return (
    <div dir={language === "ar" ? "rtl" : "ltr"}>
      <LivingAtmosphere activeSection={activeAnchor} />
      <header className={`site-header ${scrolled ? "is-scrolled" : ""}`}>
        <div ref={barRef} className="scroll-progress-bar" aria-hidden="true" />
        <div className="shell header-inner">
          <Brand />
          <nav
            aria-label={language === "ar" ? "القائمة الرئيسية" : "Main navigation"}
            className={`nav-links ${menu ? "mobile-open" : ""}`}
          >
            {t.nav.map((item, index) => (
              <a
                key={item}
                href={`#${anchors[index]}`}
                className={activeAnchor === anchors[index] ? "is-active" : ""}
                onClick={() => {
                  setMenu(false);
                  setActiveAnchor(anchors[index] ?? "home");
                }}
              >
                {item}
              </a>
            ))}
            <Link to="/digital-campus" onClick={() => setMenu(false)}>
              {language === "ar" ? "الحرم الرقمي" : "Digital Campus"}
            </Link>
            {menu && (
              <>
                <Button variant="ghost" onClick={() => { setMenu(false); setAccountMode("login"); setDialog("account"); }}>{t.login}</Button>
                <Button variant="hero" onClick={() => { setMenu(false); setAccountMode("signup"); setDialog("account"); }}>{t.signup}</Button>
              </>
            )}
          </nav>
          <div className="header-actions">
            <Button
              variant="ghost"
              className="language"
              aria-label={t.languageAction}
              onClick={toggleLanguage}
            >
              <Globe2 size={14} />
              {language === "ar" ? "EN" : "AR"}
            </Button>
            <FullscreenToggle language={language} />
            <Button variant="ghost" className="login-button" onClick={() => { setAccountMode("login"); setDialog("account"); }}>
              {t.login}
            </Button>
            <Magnetic strength={5} className="signup-button">
              <Button variant="hero" onClick={() => { setAccountMode("signup"); setDialog("account"); }}>
                {t.signup}
                <Arrow />
              </Button>
            </Magnetic>
            <Button
              size="icon"
              variant="ghost"
              className="menu-toggle"
              aria-label={language === "ar" ? "فتح القائمة" : "Open menu"}
              aria-expanded={menu}
              onClick={() => setMenu(!menu)}
            >
              {menu ? <X /> : <Menu />}
            </Button>
          </div>
        </div>
      </header>

      <main>
        <section className="hero" id="home">
          <ParallaxLayer speed="background" maxOffset={36} className="hero-art-layer" ariaHidden>
            <img
              className="hero-art"
              src={networkImage}
              width={1536}
              height={1024}
              alt=""
              fetchPriority="high"
            />
          </ParallaxLayer>
          <AmbientBackdrop variant="hero" />
          <div className="ambient-orb orb-one" aria-hidden="true" />
          <div className="ambient-orb orb-two" aria-hidden="true" />
          <div className="shell hero-layout">
            <div className="hero-content">
              <span className="eyebrow hero-badge">
                <Sparkles size={13} />
                {t.badge}
              </span>
              <HeroTypography headline={t.headline} emphasis={t.emphasis} language={language} />
              <p className="hero-subtitle">{t.subtitle}</p>
              <div className="hero-actions">
                <Magnetic strength={6}>
                  <Button variant="hero" onClick={() => setDialog("account")}>
                    {t.start}
                    <Arrow />
                  </Button>
                </Magnetic>
                <Magnetic strength={5}>
                  <Button variant="quiet" onClick={discover}>
                    {t.discover}
                    <Arrow />
                  </Button>
                </Magnetic>
              </div>
              <p className="hero-note">
                <Check />
                {t.note}
              </p>
            </div>
            <div className="hero-network">
              <ParallaxLayer speed="cardSubtle" maxOffset={24}>
                <NetworkVisualization language={language} />
              </ParallaxLayer>
            </div>
          </div>
        </section>

        <div className="audience-band">
          <div className="shell audience-inner">
            <p>{t.audience}</p>
            <div className="audience-list">
              {t.audiences.map((name, index) => {
                const Icon = audienceIcons[index] ?? Users;
                return (
                  <span key={name}>
                    <Icon />
                    {name}
                  </span>
                );
              })}
            </div>
          </div>
        </div>

        <SignatureTypography language={language} />

        <section className="section shell" id="how-it-works">
          <Reveal>
            <SectionHeading label={t.howLabel} title={t.howTitle} subtitle={t.howSubtitle} />
          </Reveal>
          <div className="steps">
            {t.steps.map(([title, description], index) => {
              const Icon = stepIcons[index] ?? Search;
              return (
                <Reveal key={title} delay={index * 110}>
                  <div className="step">
                    <div className="step-icon">
                      <Icon />
                      <span className="step-number">0{index + 1}</span>
                    </div>
                    <h3>{title}</h3>
                    <p>{description}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </section>

        <EnergyFlow variant="primary" />

        <section className="section features-section" id="features">
          <AmbientBackdrop variant="section" />
          <div className="shell">
            <Reveal>
              <SectionHeading
                label={t.featureLabel}
                title={t.featureTitle}
                subtitle={t.featureSubtitle}
              />
            </Reveal>
            <div className="feature-grid">
              {t.features.map((feature, index) => (
                <Reveal key={feature.title} delay={(index % 3) * 80}>
                  <FeatureCard feature={feature} index={index} language={language} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <EnergyFlow variant="cyan" />

        <ProductPreview language={language} />
        <InnovationRadar language={language} onOpenPreview={() => setDialog("account")} />
        <EnergyFlow variant="violet" />
        <ProjectExplorer language={language} />

        <AboutSection language={language} />

        <section className="final-section">
          <div className="shell">
            <span className="feature-icon">
              <Sparkles />
            </span>
            <h2>{t.finalTitle}</h2>
            <p>{t.finalSubtitle}</p>
            <Magnetic strength={6}>
              <Button variant="hero" onClick={() => setDialog("account")}>
                {t.finalButton}
                <Arrow />
              </Button>
            </Magnetic>
          </div>
        </section>
      </main>

      <footer className="footer shell">
        <AmbientBackdrop variant="footer" />
        <Reveal>
          <div className="footer-main">
            <div className="footer-brand">
              <Brand />
              <p>{t.tagline}</p>
            </div>
            <div className="footer-column">
              <h3>{language === "ar" ? "المنصة" : "Platform"}</h3>
              <nav
                className="footer-links"
                aria-label={language === "ar" ? "روابط التذييل" : "Footer navigation"}
              >
                {t.nav.map((item, index) => (
                  <a key={item} href={`#${anchors[index]}`}>
                    {item}
                  </a>
                ))}
                <Link to="/digital-campus">
                  {language === "ar" ? "الحرم الرقمي" : "Digital Campus"}
                </Link>
              </nav>
            </div>
            <div className="footer-column">
              <h3>{t.aboutLabel}</h3>
              <p>{t.footerAbout}</p>
            </div>
            <div className="footer-column">
              <h3>{t.contact}</h3>
              <button className="footer-contact" onClick={() => setDialog("contact")}>
                <Mail />
                {t.contactPlaceholder}
              </button>
              <h3 className="footer-language-label">{t.language}</h3>
              <Button variant="quiet" size="sm" onClick={toggleLanguage}>
                <Globe2 />
                {t.languageAction}
              </Button>
            </div>
          </div>
          <div className="footer-bottom">
            <div>
              <span>{t.rights}</span>
              <span dir="ltr">{t.rightsEnglish}</span>
            </div>
            <strong dir="ltr">{t.founderCopyright}</strong>
          </div>
        </Reveal>
      </footer>

      <Dialog
        open={dialog !== null}
        onOpenChange={(open) => {
          if (!open) setDialog(null);
        }}
      >
        <DialogContent className="preview-dialog" dir={language === "ar" ? "rtl" : "ltr"}>
          <span className="feature-icon">{dialog === "contact" ? <Mail /> : <Rocket />}</span>
          <DialogTitle>{dialog === "contact" ? t.contactTitle : language === "ar" ? "حسابي — TEAMMATE AI" : "My account — TEAMMATE AI"}</DialogTitle>
          <DialogDescription>
            {dialog === "contact" ? t.contactText : language === "ar" ? "سجل الدخول أو أنشئ حسابك وأكمل ملفك الشخصي." : "Sign in or create an account and complete your profile."}
          </DialogDescription>
          {dialog === "account" ? <AccountPanel language={language} initialMode={accountMode} /> : <Button variant="hero" onClick={discover}>{t.back}<Arrow /></Button>}
        </DialogContent>
      </Dialog>
    </div>
  );
}
