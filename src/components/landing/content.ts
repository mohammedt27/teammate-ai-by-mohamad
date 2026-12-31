export type Language = "ar" | "en";
export type ProjectType = "ai" | "green" | "community";
export type ProjectFilter = "all" | ProjectType;
export type NetworkNodeId = "people" | "skills" | "projects" | "teams" | "ai";
export const defaultLanguage: Language = "ar";

export const copy = {
  ar: {
    nav: ["الرئيسية", "رادار الابتكار", "اكتشف المشاريع", "كيف تعمل المنصة؟", "عن المنصة"],
    login: "تسجيل الدخول",
    signup: "إنشاء حساب",
    badge: "أفكار طموحة. أشخاص استثنائيون.",
    headline: "لا تبنِ مشروعك",
    emphasis: "وحدك.",
    subtitle:
      "اكتشف زملاء يشاركونك طموحك، كوّن فريقك، وحوّل أفكارك إلى مشاريع حقيقية مع TEAMMATE AI.",
    discover: "اكتشف المشاريع",
    start: "ابدأ رحلتك",
    note: "كل فكرة كبيرة تبدأ بفريق يؤمن بها",
    audience: "مساحة تجمع الطموح، مهما كان تخصصك",
    audiences: ["الطلاب", "المطورون", "المبتكرون", "صنّاع المشاريع"],
    networkLabel: "شبكة TEAMMATE التفاعلية",
    networkHint: "اختر أي عقدة لاستكشاف العلاقة بين أصحاب الفكرة والمهارات والفرق.",
    networkMatch: "تطابق توضيحي",
    networkMatchNote: "مثال مرئي وليس تحليلاً حقيقياً",
    networkNodes: {
      people: "الأشخاص",
      skills: "المهارات",
      projects: "المشاريع",
      teams: "الفرق",
      ai: "الذكاء الاصطناعي",
    },
    networkDetails: {
      people: { title: "الأشخاص أولاً", text: "اكتشف زملاء يشاركونك الاهتمام ويكملون خبرتك." },
      skills: { title: "مهارات تتكامل", text: "اجمع التقنية والتصميم والأعمال في فريق متوازن." },
      projects: {
        title: "أفكار تتحول إلى مشاريع",
        text: "اعثر على فكرة تلهمك ومساحة حقيقية للمساهمة.",
      },
      teams: { title: "فريق أوضح من البداية", text: "اجمع الأدوار المناسبة حول هدف مشترك." },
      ai: {
        title: "ذكاء يساعدك على الاختيار",
        text: "توضيح بصري لتجربة التوصيات المستقبلية، دون تشغيل تحليل فعلي.",
      },
    },
    howLabel: "من الفكرة إلى الفريق",
    howTitle: "خطوات بسيطة. إمكانيات بلا حدود.",
    howSubtitle: "لا تحتاج إلى معرفة الجميع. فقط الأشخاص المناسبين.",
    steps: [
      ["اكتشف المشاريع", "تصفّح أفكاراً ومشاريع تثير شغفك وتناسب اهتماماتك."],
      ["اعثر على الأشخاص المناسبين", "تعرّف على أشخاص يكملون مهاراتك ويشاركونك الطموح."],
      ["كوّن فريقك وابدأ التنفيذ", "اجمع فريقك، وزّع الأدوار، وابدأ تحويل الفكرة إلى واقع."],
    ],
    featureLabel: "صُممت لتجمعكم",
    featureTitle: "أكثر من منصة. بداية لشراكة حقيقية.",
    featureSubtitle: "كل ما تحتاجه للعثور على فريقك القادم، في مكان واحد.",
    features: [
      {
        title: "زميلك المناسب، بذكاء اصطناعي",
        description:
          "توصيات مستقبلية تربطك بأشخاص تتكامل مهاراتهم مع مهاراتك، وتلتقي اهتماماتهم مع طموحك.",
        details:
          "ستعتمد التوصيات عند إطلاقها على المهارات والاهتمامات والأدوار المطلوبة. النتائج المعروضة حالياً بيانات توضيحية ثابتة.",
      },
      {
        title: "مجتمعات جامعية",
        description: "تواصل مع طلاب من جامعتك وخارجها، ووسّع دائرة الفرص.",
        details:
          "مساحات مستقبلية للجامعات والتخصصات تساعدك على الوصول إلى مجتمعك الأكاديمي والمهني.",
      },
      {
        title: "مشاريع تستحق وقتك",
        description: "اكتشف أفكاراً ملهمة ومشاريع حقيقية تبحث عن مساهمتك.",
        details:
          "استخدم المرشحات لاستكشاف المشاريع حسب مجالها، ثم افتح بطاقة المشروع لمعرفة مهاراته المطلوبة.",
      },
      {
        title: "فرق متكاملة، من البداية",
        description: "اجمع تخصصات مختلفة، وحدّد الأدوار، وابنِ فريقاً متوازناً.",
        details:
          "تصور واضح للأدوار الموجودة والشاغرة يساعد صاحب الفكرة على معرفة ما يحتاجه فريقه فعلاً.",
      },
      {
        title: "توصيات حسب المهارات",
        description: "اعثر على فرص تناسب خبراتك وتساعدك على تطويرها.",
        details:
          "ستربط التجربة المستقبلية كل مهارة بفرص وأشخاص مناسبين، بدلاً من الاعتماد على عدد المتابعين.",
      },
      {
        title: "فرص للتعاون",
        description: "حوّل الاهتمام المشترك إلى مساحة عمل وشراكة قابلة للنمو.",
        details: "من أول نقاش إلى تشكيل الفريق، صُممت TEAMMATE AI لتجعل بداية التعاون أكثر وضوحاً.",
      },
    ],
    showMore: "اعرف المزيد",
    showLess: "إخفاء التفاصيل",
    preview: {
      label: "لمحة من تجربة المنصة",
      title: "فريقك القادم، بصورة أوضح",
      subtitle: "استكشف كيف ستبدو التوصيات وتشكيل الفريق داخل مساحة العمل.",
      workspace: "مساحة اكتشاف الزملاء",
      recommended: "زملاء مقترحون",
      matchScore: "تطابق توضيحي",
      selected: "الملف المحدد",
      teamComposition: "تشكيل الفريق",
      rolesFilled: "3 من 4 أدوار ممثلة",
      openRole: "إدارة المنتج — دور شاغر",
      basedOn: "لماذا هذا الاقتراح؟",
      disclaimer:
        "جميع الملفات والنتائج والتوصيات هنا بيانات توضيحية ثابتة. لا يعمل تحليل ذكاء اصطناعي ولا تُرسل أي بيانات.",
      stats: ["مشاريع توضيحية", "ملفات توضيحية", "مهارات ممثلة"],
    },
    projectLabel: "قد تكون هذه بدايتك",
    projectTitle: "مشاريع تبحث عن أشخاص مثلك",
    projectSubtitle: "اكتشف الفكرة التي تلهمك، والفريق الذي يكملك.",
    demo: "بيانات توضيحية",
    recruiting: "يبحث عن أعضاء",
    members: "أعضاء",
    details: "تفاصيل المشروع",
    filterLabel: "تصفية المشاريع",
    filters: { all: "الكل", ai: "ذكاء اصطناعي", green: "استدامة", community: "مجتمعات" },
    aboutLabel: "من نحن",
    aboutTitle: "حيث تلتقي الأفكار بالأشخاص المناسبين.",
    aboutText:
      "TEAMMATE AI منصة رقمية صُممت لربط الطلاب والمطورين والمبتكرين وروّاد الأعمال والعقول المبدعة بالأشخاص المناسبين لبناء الفرق، وتبادل المعرفة، والتعاون لتحويل الأفكار إلى مشاريع حقيقية.",
    aboutStory:
      "تساعد المنصة الأفراد على اكتشاف زملاء موهوبين، وتكوين الفرق، ومشاركة المهارات، والعمل معاً على مشاريع أكاديمية وتقنية وريادية. TEAMMATE AI ليست مجرد منصة تواصل؛ بل بيئة تلتقي فيها الأفكار بالناس ويتحول فيها التعاون إلى إنجاز.",
    aboutPhilosophyLabel: "فلسفة المنصة",
    aboutPhilosophy: "الأفكار العظيمة تصبح أعظم عندما يعمل الأشخاص المناسبون معاً.",
    visionLabel: "رؤيتنا",
    visionTitle: "مجتمع رقمي مترابط بلا حدود",
    visionText:
      "بناء مجتمع رقمي مترابط يتيح للأشخاص الموهوبين اكتشاف الفرص، والتعاون بلا حدود، وتحويل الأفكار الطموحة إلى إنجازات حقيقية ذات أثر.",
    missionLabel: "رسالتنا",
    missionTitle: "العثور على الزميل المناسب ببساطة",
    missionText:
      "تسهيل العثور على الزميل المناسب من خلال ربط الأشخاص بناءً على الاهتمامات المشتركة، والمهارات المتكاملة، والطموحات الموحّدة.",
    founderLabel: "المؤسسان المشاركان",
    founderNamePrimary: "محمد طارق ومومن محمد",
    founderNameAlt: "Mohammed Tareq & Mumin Mohammed",
    founderName: "محمد طارق ومومن محمد (Mohammed Tareq & Mumin Mohammed)",
    founderRole: "المؤسسان المشاركان ومنشئا المشروع",
    founderStoryLead:
      "بدأت TEAMMATE AI كفكرة تنطلق من رؤية تهدف إلى جعل التعاون أسهل ومساعدة الأشخاص على إيجاد الشركاء المناسبين لتحويل أفكارهم إلى واقع.",
    founderText:
      "محمد طارق ومومن محمد (Mohammed Tareq & Mumin Mohammed) هما المؤسسان المشاركان والمنشئان وراء المشروع، والمسؤولان عن الفكرة الأصلية، والهوية، والتوجه التصميمي، وتطوير المنصة.",
    ipLabel: "حقوق الملكية الفكرية",
    ipTitle: "ملكية الأعمال الأصلية وحدود التراخيص",
    ipIntro:
      "تُنسب الأعمال الأصلية التالية لمشروع TEAMMATE AI إلى محمد طارق ومومن محمد (Mohammed Tareq & Mumin Mohammed)، وذلك مع مراعاة التراخيص والمكوّنات المطبّقة الخاصة بالأطراف الثالثة:",
    ipItems: [
      "الهوية الأصلية للمشروع والعلامة التجارية.",
      "الشعار الأصلي والهوية البصرية.",
      "تصميم الموقع الأصلي وتجربة وواجهات المستخدم (UI/UX).",
      "الشيفرة المصدرية والمكوّنات المطوّرة خصيصاً للمشروع.",
      "المحتوى النصي الأصلي والمواد الإبداعية.",
    ],
    ipRestriction:
      "يُحظر النسخ غير المصرّح به أو إعادة الإنتاج أو إعادة التوزيع أو الاستغلال التجاري للمواد الأصلية المحمية دون إذن مسبق من صاحب الحقوق.",
    ipThirdParty:
      "لا يدّعي المشروع ملكية أي مكتبات أو أطر عمل أو أدوات مفتوحة المصدر أو موارد مرخّصة خارجياً تابعة لأطراف ثالثة.",
    finalTitle: "فكرتك تستحق فريقاً مميزاً.",
    finalSubtitle: "لا تترك أفكارك على الورق. ابحث عن أشخاص يؤمنون بها، وابدأوا معاً.",
    finalButton: "انضم إلى TEAMMATE AI",
    tagline: "اعثر على فريقك. وابنِ شيئاً أعظم.",
    footerAbout: "منصة للتعاون الذكي وتكوين فرق متكاملة حول الأفكار الطموحة.",
    rights: "© 2026 TEAMMATE AI. جميع الحقوق محفوظة.",
    rightsEnglish: "© 2026 TEAMMATE AI. All Rights Reserved.",
    founderCopyright: "Created, Designed & Developed by Mohammed Tareq & Mumin Mohammed.",
    contact: "التواصل",
    contactPlaceholder: "قنوات التواصل ستتوفر عند الإطلاق",
    language: "اللغة",
    languageAction: "Switch to English",
    comingTitle: "بداية عظيمة، قريباً",
    comingText:
      "المنصة في مرحلة المعاينة — يمكنك الآن إنشاء حساب وتسجيل الدخول. هذه الميزة قريباً، وفي الوقت الحالي يمكنك استكشاف نماذج المشاريع والتعرّف على المنصة.",
    contactTitle: "التواصل، قريباً",
    contactText:
      "لم تُضف قنوات تواصل رسمية بعد. لن نطلب بياناتك أو ننشئ نموذجاً غير متصل بخدمة حقيقية.",
    back: "استكشف نماذج المشاريع",
    demoText:
      "هذا مشروع توضيحي لعرض تجربة المنصة، وليس فرصة انضمام فعلية. ستكون تفاصيل الفرق وطلبات الانضمام متاحة عند إطلاق المنصة.",
    skills: "المهارات المطلوبة",
  },
  en: {
    nav: ["Home", "Innovation Radar", "Discover projects", "How it works", "About"],
    login: "Log in",
    signup: "Sign up",
    badge: "Ambitious ideas. Exceptional people.",
    headline: "Don’t build your project",
    emphasis: "alone.",
    subtitle:
      "Discover teammates who share your ambition, form your team, and turn your ideas into real projects with TEAMMATE AI.",
    discover: "Discover projects",
    start: "Start your journey",
    note: "Every great idea starts with a team that believes in it",
    audience: "A place for ambition, whatever your specialty",
    audiences: ["Students", "Developers", "Innovators", "Project creators"],
    networkLabel: "TEAMMATE interactive network",
    networkHint: "Select a node to explore how people, skills, and teams connect.",
    networkMatch: "Demonstration match",
    networkMatchNote: "A visual example, not a real analysis",
    networkNodes: {
      people: "People",
      skills: "Skills",
      projects: "Projects",
      teams: "Teams",
      ai: "AI",
    },
    networkDetails: {
      people: {
        title: "People first",
        text: "Discover teammates who share your interests and complement your experience.",
      },
      skills: {
        title: "Skills that connect",
        text: "Bring technology, design, and business together in a balanced team.",
      },
      projects: {
        title: "Ideas becoming projects",
        text: "Find an idea that inspires you and a meaningful way to contribute.",
      },
      teams: {
        title: "A clearer team from day one",
        text: "Bring the right roles together around one shared goal.",
      },
      ai: {
        title: "AI to guide your choice",
        text: "A visual preview of future recommendations, with no live analysis running.",
      },
    },
    howLabel: "From idea to team",
    howTitle: "Simple steps. Endless possibilities.",
    howSubtitle: "You don’t need to know everyone. Just the right people.",
    steps: [
      [
        "Discover projects",
        "Explore ideas and projects that spark your passion and match your interests.",
      ],
      ["Find the right people", "Meet people who complement your skills and share your ambition."],
      [
        "Build your team and start",
        "Bring your team together, define roles, and turn your idea into reality.",
      ],
    ],
    featureLabel: "Designed to bring you together",
    featureTitle: "More than a platform. A real partnership.",
    featureSubtitle: "Everything you need to find your next team, in one place.",
    features: [
      {
        title: "Your right teammate, powered by AI",
        description:
          "Future recommendations will connect you with people whose skills complement yours and whose interests meet your ambition.",
        details:
          "At launch, recommendations will use skills, interests, and required roles. All results currently shown are static demonstration data.",
      },
      {
        title: "University communities",
        description:
          "Connect with students at your university and beyond to discover new opportunities.",
        details:
          "Future spaces for universities and disciplines will help you reach your academic and professional community.",
      },
      {
        title: "Projects worth your time",
        description:
          "Discover inspiring ideas and meaningful projects looking for your contribution.",
        details:
          "Use filters to explore projects by field, then open a project card to see its required skills.",
      },
      {
        title: "Balanced teams, from day one",
        description:
          "Bring different specialties together, define roles, and build a balanced team.",
        details:
          "A clear view of filled and open roles helps project creators understand exactly what their team needs.",
      },
      {
        title: "Skills-based recommendations",
        description: "Find opportunities that match your experience and help you grow.",
        details:
          "The future experience will connect each skill with relevant opportunities and people instead of focusing on follower counts.",
      },
      {
        title: "Collaboration opportunities",
        description: "Turn shared interests into a workspace and a partnership that can grow.",
        details:
          "From the first conversation to team formation, TEAMMATE AI is designed to make starting together clearer.",
      },
    ],
    showMore: "Learn more",
    showLess: "Show less",
    preview: {
      label: "A look inside the platform",
      title: "A clearer view of your next team",
      subtitle: "Explore how recommendations and team composition could appear in your workspace.",
      workspace: "Teammate discovery workspace",
      recommended: "Recommended teammates",
      matchScore: "Demo match",
      selected: "Selected profile",
      teamComposition: "Team composition",
      rolesFilled: "3 of 4 roles represented",
      openRole: "Product management — open role",
      basedOn: "Why this suggestion?",
      disclaimer:
        "Every profile, score, and recommendation here is static demonstration data. No AI analysis is running and no data is sent.",
      stats: ["Demo projects", "Demo profiles", "Skills represented"],
    },
    projectLabel: "This could be your beginning",
    projectTitle: "Projects looking for people like you",
    projectSubtitle: "Discover the idea that inspires you and the team that complements you.",
    demo: "Demonstration data",
    recruiting: "Seeking members",
    members: "members",
    details: "Project details",
    filterLabel: "Filter projects",
    filters: { all: "All", ai: "AI", green: "Sustainability", community: "Communities" },
    aboutLabel: "About Us",
    aboutTitle: "Where ideas meet the right people.",
    aboutText:
      "TEAMMATE AI is a digital platform designed to connect students, developers, innovators, entrepreneurs, and creative minds with the right people to build teams, exchange knowledge, collaborate, and transform ideas into real projects.",
    aboutStory:
      "Built around collaboration, innovation, and meaningful connections, the platform helps individuals discover talented teammates, share skills, and work together on academic, technological, and entrepreneurial projects. TEAMMATE AI is more than a networking platform—it is an environment where ideas meet people and collaboration becomes achievement.",
    aboutPhilosophyLabel: "Brand Philosophy",
    aboutPhilosophy: "Great ideas become greater when the right people work together.",
    visionLabel: "Our Vision",
    visionTitle: "A connected community without boundaries",
    visionText:
      "To build a connected digital community where talented individuals can discover opportunities, collaborate without boundaries, and turn ambitious ideas into meaningful achievements.",
    missionLabel: "Our Mission",
    missionTitle: "Making the right match simpler",
    missionText:
      "To make finding the right teammate easier by connecting people through shared interests, complementary skills, and common ambitions.",
    founderLabel: "Co-Founders",
    founderNamePrimary: "Mohammed Tareq & Mumin Mohammed",
    founderNameAlt: "محمد طارق ومومن محمد",
    founderName: "Mohammed Tareq & Mumin Mohammed (محمد طارق ومومن محمد)",
    founderRole: "Co-Founders & Original Creators",
    founderStoryLead:
      "TEAMMATE AI began as an idea driven by a vision of making collaboration easier and helping people find the right partners to bring their ideas to life.",
    founderText:
      "Mohammed Tareq and Mumin Mohammed are the co-founders and original creators behind the project, responsible for its original concept, identity, design direction, and development.",
    ipLabel: "Intellectual Property & Ownership",
    ipTitle: "Original works attribution & license boundaries",
    ipIntro:
      "The original works of TEAMMATE AI listed below are attributed to Mohammed Tareq & Mumin Mohammed, subject to applicable third-party licenses and components:",
    ipItems: [
      "Original project identity and branding.",
      "Original logo and visual identity.",
      "Original website design and UI/UX.",
      "Custom-developed source code and components.",
      "Original written content and creative materials.",
    ],
    ipRestriction:
      "Unauthorized copying, reproduction, redistribution, or commercial exploitation of protected original materials is prohibited without prior permission from the rights holder.",
    ipThirdParty:
      "No ownership is claimed over third-party libraries, frameworks, open-source tools, or externally licensed resources.",
    finalTitle: "Your idea deserves an exceptional team.",
    finalSubtitle:
      "Don’t leave your ideas on paper. Find people who believe in them, and start together.",
    finalButton: "Join TEAMMATE AI",
    tagline: "Find Your People. Build Something Greater.",
    footerAbout:
      "A platform for intelligent collaboration and balanced teams built around ambitious ideas.",
    rights: "© 2026 TEAMMATE AI. All Rights Reserved.",
    rightsEnglish: "© 2026 TEAMMATE AI. All Rights Reserved.",
    founderCopyright: "Created, Designed & Developed by Mohammed Tareq & Mumin Mohammed.",
    contact: "Contact",
    contactPlaceholder: "Official contact channels are coming at launch",
    language: "Language",
    languageAction: "التبديل إلى العربية",
    comingTitle: "A great beginning, coming soon",
    comingText:
      "The platform is in preview — you can create an account and log in now. This feature is coming soon; meanwhile you can explore sample projects and learn about the platform.",
    contactTitle: "Contact is coming soon",
    contactText:
      "Official contact channels have not been added yet. We will not ask for your details or show a form that is not connected to a real service.",
    back: "Explore sample projects",
    demoText:
      "This is a demonstration project, not a real opportunity to join. Team details and applications will be available when the platform launches.",
    skills: "Skills needed",
  },
};

export type Project = {
  id: string;
  name: Record<Language, string>;
  description: Record<Language, string>;
  skills: readonly string[];
  members: number;
  type: ProjectType;
};

export const projects = [
  {
    id: "learning",
    name: { ar: "مُعين — مساعد التعلّم الذكي", en: "Mueen — AI learning assistant" },
    description: {
      ar: "منصة تعليمية تستخدم الذكاء الاصطناعي لتبسيط المواد الجامعية وتقديم تجربة تعلّم تناسب كل طالب.",
      en: "An educational platform using AI to simplify university subjects and personalize learning for every student.",
    },
    skills: ["Python", "React", "UI/UX"],
    members: 3,
    type: "ai",
  },
  {
    id: "green",
    name: { ar: "أثر — نحو حرم جامعي مستدام", en: "Athar — a sustainable campus" },
    description: {
      ar: "تطبيق يشجّع الطلاب على تبنّي عادات مستدامة، وقياس أثرهم البيئي من خلال تحديات جماعية.",
      en: "An app encouraging sustainable habits and measuring students’ environmental impact through team challenges.",
    },
    skills: ["Flutter", "Firebase", "Design"],
    members: 4,
    type: "green",
  },
  {
    id: "skills",
    name: { ar: "تبادل — مجتمع لتبادل المهارات", en: "Tabadol — a skill-sharing community" },
    description: {
      ar: "مساحة تجمع الطلاب لتبادل الخبرات والمهارات، من البرمجة والتصميم إلى صناعة المحتوى.",
      en: "A space for students to exchange expertise, from coding and design to content creation.",
    },
    skills: ["Next.js", "Node.js", "UI/UX"],
    members: 2,
    type: "community",
  },
] as const satisfies readonly Project[];

export function filterProjects(filter: ProjectFilter): readonly Project[] {
  return filter === "all" ? projects : projects.filter((project) => project.type === filter);
}

export const teammates = [
  {
    id: "sara",
    initials: "SA",
    name: { ar: "سارة أحمد", en: "Sara Ahmed" },
    role: { ar: "مصممة تجربة وواجهات", en: "Product & UI/UX designer" },
    skills: ["UI/UX", "Figma", "Research"],
    match: 94,
    reason: {
      ar: "خبرتها في البحث والتصميم تكمل احتياج مشروع مُعين إلى تجربة تعلّم أكثر وضوحاً.",
      en: "Her research and design experience complements Mueen’s need for a clearer learning experience.",
    },
  },
  {
    id: "omar",
    initials: "OM",
    name: { ar: "عمر خالد", en: "Omar Khaled" },
    role: { ar: "مطور واجهات أمامية", en: "Front-end developer" },
    skills: ["React", "TypeScript", "CSS"],
    match: 89,
    reason: {
      ar: "مهاراته في React وTypeScript تناسب بناء واجهة تفاعلية قابلة للتوسع.",
      en: "His React and TypeScript skills fit an interactive interface designed to scale.",
    },
  },
  {
    id: "layla",
    initials: "LA",
    name: { ar: "ليلى علي", en: "Layla Ali" },
    role: { ar: "مهندسة ذكاء اصطناعي", en: "AI engineer" },
    skills: ["Python", "NLP", "FastAPI"],
    match: 86,
    reason: {
      ar: "خبرتها في Python ومعالجة اللغة تتوافق مع مسار المساعد التعليمي التوضيحي.",
      en: "Her Python and language-processing experience aligns with the demo learning assistant.",
    },
  },
] as const;
