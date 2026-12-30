import type { Language } from "@/components/landing/content";

export type RadarCategory = "hackathons" | "research" | "ideas" | "challenges";
export type RadarFilter = "all" | RadarCategory;
export type RadarDifficulty = "beginner" | "intermediate" | "advanced";

export type RadarSignal = {
  id: string;
  code: string;
  category: RadarCategory;
  /** Angle in degrees (0 = top / north, clockwise) */
  angleDeg: number;
  /** Normalized distance from center (0.22 - 0.84) */
  radiusRatio: number;
  /** Individual pulse cycle duration in seconds */
  pulseDuration: number;
  pulseDelay: number;
  difficulty: RadarDifficulty;
  skills: readonly string[];
  tags: Record<Language, readonly string[]>;
  title: Record<Language, string>;
  summary: Record<Language, string>;
  description: Record<Language, string>;
  sector: string;
};

export const RADAR_CATEGORIES: readonly RadarCategory[] = [
  "hackathons",
  "research",
  "ideas",
  "challenges",
];

export const radarSignals: readonly RadarSignal[] = [
  {
    id: "sig-ai-sprint",
    code: "SIG-01",
    category: "hackathons",
    angleDeg: 34,
    radiusRatio: 0.72,
    pulseDuration: 3.1,
    pulseDelay: 0.2,
    difficulty: "intermediate",
    skills: ["React", "TypeScript", "AI APIs", "UI Design"],
    tags: {
      ar: ["نموذج أولي", "48 ساعة", "فرق متعددة"],
      en: ["Prototype", "48-Hour Sprint", "Cross-Functional"],
    },
    title: {
      ar: "هاكاثون مساعد الدراسة الذكي",
      en: "Smart Study Copilot Hackathon",
    },
    summary: {
      ar: "تحدي بناء أداة تلخيص وتنظيم مذاكرة تفاعلية للطلاب خلال عطلة نهاية الأسبوع.",
      en: "Weekend sprint to prototype an interactive study planner and summarizer for students.",
    },
    description: {
      ar: "فرصة توضيحية لفريق من مطوري الواجهات والذكاء الاصطناعي وتصميم التجربة لبناء نموذج أولي يساعد الطلاب على تقسيم المقررات ومراجعة المفاهيم الصعبة بوضوح.",
      en: "A demonstration sprint bringing together frontend builders, AI engineers, and UX designers to prototype a tool that breaks complex coursework into guided study sessions.",
    },
    sector: "N-034° / R-72",
  },
  {
    id: "sig-civic-hack",
    code: "SIG-02",
    category: "hackathons",
    angleDeg: 218,
    radiusRatio: 0.56,
    pulseDuration: 3.6,
    pulseDelay: 1.1,
    difficulty: "beginner",
    skills: ["Next / React", "Maps UI", "Product Thinking"],
    tags: {
      ar: ["أثر مجتمعي", "وصول شامل", "مفتوح للطلاب"],
      en: ["Civic Impact", "Accessibility", "Student Friendly"],
    },
    title: {
      ar: "هاكاثون التنقل الذكي داخل الحرم",
      en: "Accessible Campus Mobility Hack",
    },
    summary: {
      ar: "تصميم خرائط مسارات واضحة وميسّرة للتنقل داخل الجامعات والمرافق العامة.",
      en: "Design clear, accessible navigation paths across university campuses and public hubs.",
    },
    description: {
      ar: "مثال توضيحي لهاكاثون يركز على بناء تجربة توجيه سريعة تساعد الطلاب والزوار في العثور على القاعات والمرافق المهيأة للجميع بدون تعقيد.",
      en: "A sample hackathon concept focused on building a fast wayfinding interface that helps students and visitors locate accessible routes and facilities.",
    },
    sector: "S-218° / R-56",
  },
  {
    id: "sig-arabic-nlp",
    code: "SIG-03",
    category: "research",
    angleDeg: 112,
    radiusRatio: 0.78,
    pulseDuration: 3.4,
    pulseDelay: 0.5,
    difficulty: "advanced",
    skills: ["Python", "NLP", "Evaluation", "Data Curation"],
    tags: {
      ar: ["لغة عربية", "مجموعة بيانات", "ورقة بحثية"],
      en: ["Arabic NLP", "Dataset", "Research Paper"],
    },
    title: {
      ar: "مختبر تقييم النماذج العربية المتخصصة",
      en: "Arabic Domain LLM Evaluation Lab",
    },
    summary: {
      ar: "مبادرة بحثية لتطوير معايير تقييم دقيقة لفهم النصوص العلمية العربية.",
      en: "Collaborative research track building clearer benchmarks for scientific Arabic text understanding.",
    },
    description: {
      ar: "مسار بحثي توضيحي يجمع طلاب الدراسات العليا والباحثين لبناء اختبارات تقييم مفتوحة تقيس دقة النماذج اللغوية في السياقات الأكاديمية والهندسية العربية.",
      en: "A demonstration research track uniting graduate students and engineers to build transparent evaluation suites for Arabic academic and engineering reasoning.",
    },
    sector: "E-112° / R-78",
  },
  {
    id: "sig-edge-vision",
    code: "SIG-04",
    category: "research",
    angleDeg: 306,
    radiusRatio: 0.44,
    pulseDuration: 2.9,
    pulseDelay: 1.4,
    difficulty: "advanced",
    skills: ["PyTorch", "Computer Vision", "Edge AI"],
    tags: {
      ar: ["رؤية حاسوبية", "كفاءة طاقة", "أجهزة طرفية"],
      en: ["Computer Vision", "Low Power", "Edge Devices"],
    },
    title: {
      ar: "بحث ضغط نماذج الرؤية للأجهزة المحدودة",
      en: "Lightweight Vision Compression Study",
    },
    summary: {
      ar: "دراسة تقليص حجم نماذج التعرف البصري لتعمل بسلاسة على الهواتف والمتحكمات.",
      en: "Investigating model quantization so real-time vision runs smoothly on compact devices.",
    },
    description: {
      ar: "فرصة بحثية توضيحية تركز على اختبار تقنيات التكميم والتقليم ومقارنة الأداء والدقة على أجهزة منخفضة الاستهلاك للطاقة.",
      en: "A sample research opportunity exploring pruning and quantization trade-offs to maintain visual accuracy on low-power edge hardware.",
    },
    sector: "W-306° / R-44",
  },
  {
    id: "sig-green-grid",
    code: "SIG-05",
    category: "ideas",
    angleDeg: 158,
    radiusRatio: 0.64,
    pulseDuration: 3.3,
    pulseDelay: 0.8,
    difficulty: "intermediate",
    skills: ["IoT", "Data Viz", "Frontend", "Sustainability"],
    tags: {
      ar: ["طاقة نظيفة", "مشروع تخرج", "لوحة تفاعلية"],
      en: ["Clean Tech", "Capstone Idea", "Interactive UI"],
    },
    title: {
      ar: "فكرة منصة متابعة استهلاك الطاقة الذكي",
      en: "Micro-Grid Energy Pulse Platform",
    },
    summary: {
      ar: "تصور لمشروع يعرض استهلاك الكهرباء في المباني الجامعية ويقترح فرص توفير فورية.",
      en: "Concept for a visual energy monitor helping student buildings spot waste and cut peaks.",
    },
    description: {
      ar: "فكرة مشروع توضيحية قابلة للتطوير كمشروع تخرج أو منتج ناشئ، تجمع بين تصور البيانات وتنبيهات الكفاءة لتشجيع السلوك المستدام.",
      en: "A sample project concept suited for a capstone or startup MVP, combining live telemetry visualizations with actionable sustainability recommendations.",
    },
    sector: "S-158° / R-64",
  },
  {
    id: "sig-creator-studio",
    code: "SIG-06",
    category: "ideas",
    angleDeg: 342,
    radiusRatio: 0.8,
    pulseDuration: 3.8,
    pulseDelay: 0.3,
    difficulty: "beginner",
    skills: ["UI/UX", "React", "Storytelling"],
    tags: {
      ar: ["منتج إبداعي", "تصميم", "تعاون مرن"],
      en: ["Creative Tool", "Design", "Async Collab"],
    },
    title: {
      ar: "فكرة مساحة تخطيط لمشاريع التخرج",
      en: "Capstone Team Blueprint Workspace",
    },
    summary: {
      ar: "أداة بصرية بسيطة تساعد الفرق الطلابية على تقسيم المهام وتوثيق مراحل البناء.",
      en: "Lightweight visual planner helping student teams scope milestones and share roles.",
    },
    description: {
      ar: "فكرة توضيحية تهدف إلى تقليل الفوضى في بداية المشاريع الجماعية عبر خريطة واضحة للأدوار والمهارات المطلوبة والجدول الزمني.",
      en: "A demonstration product idea designed to remove early team friction through clear role maps, skill checklists, and milestone timelines.",
    },
    sector: "N-342° / R-80",
  },
  {
    id: "sig-realtime-sync",
    code: "SIG-07",
    category: "challenges",
    angleDeg: 74,
    radiusRatio: 0.48,
    pulseDuration: 2.7,
    pulseDelay: 0.9,
    difficulty: "advanced",
    skills: ["TypeScript", "WebSockets", "Systems Design"],
    tags: {
      ar: ["تزامن لحظي", "أداء عالٍ", "هندسة نظم"],
      en: ["Real-Time Sync", "Performance", "Systems"],
    },
    title: {
      ar: "تحدي محرك المزامنة منخفض الكمون",
      en: "Low-Latency Collaborative Sync Challenge",
    },
    summary: {
      ar: "تحدٍ هندسي لبناء مزامنة حالة فورية بدون تعارضات بين عدة متعاونين.",
      en: "Engineering challenge to design conflict-free live state updates across concurrent editors.",
    },
    description: {
      ar: "تحدٍ تقني توضيحي لاختبار تصميم بنية بيانات متزامنة تحافظ على سلاسة التعديل اللحظي حتى مع الاتصال المتقطع.",
      en: "A sample technical challenge focused on building resilient state synchronization that handles offline edits and fast reconciliation cleanly.",
    },
    sector: "E-074° / R-48",
  },
  {
    id: "sig-a11y-audit",
    code: "SIG-08",
    category: "challenges",
    angleDeg: 264,
    radiusRatio: 0.76,
    pulseDuration: 3.2,
    pulseDelay: 1.6,
    difficulty: "intermediate",
    skills: ["HTML/CSS", "Accessibility", "Testing", "RTL"],
    tags: {
      ar: ["إتاحة الوصول", "عربي RTL", "جودة واجهات"],
      en: ["Accessibility", "RTL Craft", "UI Quality"],
    },
    title: {
      ar: "تحدي تدقيق واجهات عربية متاحة للجميع",
      en: "Bilingual RTL Accessibility Challenge",
    },
    summary: {
      ar: "تحسين تباين الألوان والتنقل بلوحة المفاتيح وتجربة قارئات الشاشة في تطبيقات الويب.",
      en: "Optimize keyboard navigation, contrast, and screen-reader semantics for Arabic/English apps.",
    },
    description: {
      ar: "تحدٍ توضيحي يشجع المطورين والمصممين على بناء مكونات تفاعلية تعمل بدقة كاملة في الاتجاهين العربي والإنجليزي مع أداء سلس على الجوال.",
      en: "A demonstration engineering challenge inviting builders to craft accessible interactive components that perform seamlessly in both RTL and LTR layouts.",
    },
    sector: "W-264° / R-76",
  },
] as const;

export function filterRadarSignals(filter: RadarFilter): readonly RadarSignal[] {
  if (filter === "all") return radarSignals;
  return radarSignals.filter((signal) => signal.category === filter);
}

export function polarToCartesian(
  angleDeg: number,
  radiusRatio: number,
  center = 300,
  maxRadius = 248,
): { x: number; y: number } {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  const r = Math.max(0, Math.min(radiusRatio, 1)) * maxRadius;
  return {
    x: Math.round((center + r * Math.cos(rad)) * 100) / 100,
    y: Math.round((center + r * Math.sin(rad)) * 100) / 100,
  };
}

/**
 * Computes the trailing angular distance in degrees (0..360) behind the
 * clockwise-rotating radar beam. Small values (e.g. 0..22) mean the beam
 * just swept over `nodeAngleDeg`.
 */
export function sweepTrailDistanceDeg(beamAngleDeg: number, nodeAngleDeg: number): number {
  const normalizedBeam = ((beamAngleDeg % 360) + 360) % 360;
  const normalizedNode = ((nodeAngleDeg % 360) + 360) % 360;
  return (((normalizedBeam - normalizedNode) % 360) + 360) % 360;
}

export function isBeamDetecting(
  beamAngleDeg: number,
  nodeAngleDeg: number,
  windowDeg = 18,
): boolean {
  return sweepTrailDistanceDeg(beamAngleDeg, nodeAngleDeg) <= windowDeg;
}

export const radarCopy = {
  ar: {
    eyebrow: "INNOVATION RADAR",
    title: "رادار الابتكار التفاعلي",
    subtitle:
      "نظام استكشاف بصري يجمع إشارات الهاكاثونات والفرص البحثية وأفكار المشاريع والتحديات التقنية في مشهد حي واحد.",
    demoBadge: "بيانات توضيحية — عرض تجريبي",
    demoNote:
      "جميع الإشارات والفرص المعروضة في رادار الابتكار أمثلة توضيحية لتجربة الاستكشاف وليست مسابقات أو فرصاً حقيقية مُعلنة.",
    hudSignals: "الإشارات الظاهرة",
    hudCategory: "التصنيف النشط",
    hudStatus: "حالة المسح",
    hudScanning: "مسح نشط",
    hudPaused: "مسح متوقف مؤقتاً",
    hudReduced: "وضع الحركة الهادئة",
    hudBearing: "زاوية المسح",
    pauseScan: "إيقاف المسح",
    resumeScan: "استئناف المسح",
    resetFilter: "إعادة الضبط",
    filterAria: "تصفية إشارات رادار الابتكار",
    radarAria: "رادار الابتكار التفاعلي — اختر أي إشارة لعرض تفاصيلها",
    categories: {
      all: "كل الإشارات",
      hackathons: "هاكاثونات",
      research: "فرص بحثية",
      ideas: "أفكار مشاريع",
      challenges: "تحديات تقنية",
    },
    difficulties: {
      beginner: "مبتدئ",
      intermediate: "متوسط",
      advanced: "متقدم",
    },
    hoverHint: "مرّر المؤشر أو اضغط على أي إشارة مضيئة لاستكشاف تفاصيلها.",
    touchHint: "اضغط على أي إشارة مضيئة على الرادار أو اختر بطاقة بالأسفل.",
    panelEmptyTitle: "اختر إشارة من الرادار",
    panelEmptyText:
      "اضغط على أي نقطة مضيئة داخل الرادار أو على إحدى بطاقات الاستكشاف بالأسفل لعرض المهارات والمستوى والتفاصيل.",
    requiredSkills: "المهارات المطلوبة",
    difficultyLabel: "مستوى الصعوبة",
    tagsLabel: "الوسوم",
    sectorLabel: "إحداثيات الإشارة",
    actionPreview: "حجز اهتمام (قريباً)",
    actionClose: "إغلاق التفاصيل",
    discoveryHeading: "إشارات مختارة للاستكشاف",
    discoverySubheading:
      "تتزامن هذه البطاقات مباشرة مع تصفية الرادار وتعرض نفس الإشارات التوضيحية.",
    discoverAction: "استكشف الإشارة",
    selectedBadge: "محددة على الرادار",
  },
  en: {
    eyebrow: "INNOVATION RADAR",
    title: "Interactive Innovation Radar",
    subtitle:
      "A live holographic discovery radar mapping sample hackathons, research tracks, project ideas, and technical challenges in one view.",
    demoBadge: "Demonstration Data — Preview",
    demoNote:
      "All signals shown in Innovation Radar are demonstration examples for interactive discovery, not live verified competitions or external listings.",
    hudSignals: "Visible Signals",
    hudCategory: "Active Category",
    hudStatus: "Scan Status",
    hudScanning: "Live Sweep",
    hudPaused: "Sweep Paused",
    hudReduced: "Reduced Motion",
    hudBearing: "Bearing",
    pauseScan: "Pause Scan",
    resumeScan: "Resume Scan",
    resetFilter: "Reset Filters",
    filterAria: "Filter Innovation Radar signals",
    radarAria: "Interactive Innovation Radar — select any signal node to inspect details",
    categories: {
      all: "All Signals",
      hackathons: "Hackathons",
      research: "Research Opportunities",
      ideas: "Project Ideas",
      challenges: "Technical Challenges",
    },
    difficulties: {
      beginner: "Beginner",
      intermediate: "Intermediate",
      advanced: "Advanced",
    },
    hoverHint: "Hover or click any glowing signal node to inspect its details.",
    touchHint: "Tap any glowing radar node or choose a discovery card below.",
    panelEmptyTitle: "Select a Radar Signal",
    panelEmptyText:
      "Click any glowing node on the radar or any discovery card below to view required skills, difficulty, and details.",
    requiredSkills: "Required Skills",
    difficultyLabel: "Difficulty",
    tagsLabel: "Tags",
    sectorLabel: "Signal Coordinates",
    actionPreview: "Express Interest (Preview)",
    actionClose: "Clear Selection",
    discoveryHeading: "Selected Opportunity Previews",
    discoverySubheading:
      "Synced directly with the radar filter using the same demonstration dataset.",
    discoverAction: "Inspect Signal",
    selectedBadge: "Highlighted on Radar",
  },
} as const;
