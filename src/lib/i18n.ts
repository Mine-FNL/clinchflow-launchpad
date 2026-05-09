// Lightweight i18n. Only the public surfaces (landing + onboarding viewer)
// are bilingual today — staff-facing dashboards stay English. The Arabic
// strings below are first-pass translations and should be reviewed by a
// native speaker before any large external campaign.

export type Lang = "en" | "ar";

const SUPPORTED: ReadonlySet<Lang> = new Set(["en", "ar"]);

export function getLang(input: { lang?: string | string[] | null } | null | undefined): Lang {
  const raw = input?.lang;
  const value = Array.isArray(raw) ? raw[0] : raw;
  return value && SUPPORTED.has(value as Lang) ? (value as Lang) : "en";
}

export function dirFor(lang: Lang): "rtl" | "ltr" {
  return lang === "ar" ? "rtl" : "ltr";
}

interface Dictionary {
  // Landing
  navSignIn: string;
  navGetStarted: string;
  heroEyebrow: string;
  heroTitle: string;
  heroSubtitle: string;
  heroPrimary: string;
  heroSecondary: string;
  heroFootnote: string;
  socialProofTitle: string;
  workflowTitle: string;
  workflowSubtitle: string;
  workflowAcquireTitle: string;
  workflowAcquireBody: string;
  workflowConvertTitle: string;
  workflowConvertBody: string;
  workflowOnboardTitle: string;
  workflowOnboardBody: string;
  featuresTitle: string;
  featuresSubtitle: string;
  pricingEyebrow: string;
  pricingTitle: string;
  pricingBody: string;
  pricingCta: string;
  faqTitle: string;
  finalCtaTitle: string;
  finalCtaBody: string;
  finalCtaPrimary: string;
  footerCopy: string;
  footerTerms: string;
  footerPrivacy: string;
  langToggleEnglish: string;
  langToggleArabic: string;

  // Onboarding viewer
  onboardingGreetingPrefix: string;
  onboardingGreetingFallback: string;
  onboardingGreetingSuffix: string;
  onboardingProgress: (done: number, total: number) => string;
  onboardingNoSteps: string;
  onboardingMarkComplete: string;
  onboardingMarkIncomplete: string;
  onboardingStepLabel: (n: number) => string;
}

const en: Dictionary = {
  navSignIn: "Sign in",
  navGetStarted: "Get started",
  heroEyebrow: "Outreach + Onboarding",
  heroTitle: "Acquire, convert, and onboard — for every app you ship.",
  heroSubtitle:
    "Clinchflow gives a multi-product team one workspace to run cold outreach, see who replied, and walk them through a per-app onboarding flow. Compliant by default, wired to Postgres + Resend, ready to drop into the apps you already have.",
  heroPrimary: "Start free",
  heroSecondary: "Sign in",
  heroFootnote: "Free during the beta · No credit card required",
  socialProofTitle: "Built for the products you already ship",
  workflowTitle: "The same loop, every product",
  workflowSubtitle: "Three stages, one funnel, every contact tracked end-to-end.",
  workflowAcquireTitle: "Acquire",
  workflowAcquireBody:
    "Run cold email campaigns with merge tokens, auto-injected unsubscribe links, and a CAN-SPAM-compliant footer baked into every send.",
  workflowConvertTitle: "Convert",
  workflowConvertBody:
    "Replies, opens, clicks, and bounces flow back from Resend in real time and update each contact's status, so you always know who's hot.",
  workflowOnboardTitle: "Onboard",
  workflowOnboardBody:
    "Hand converted contacts to a per-app onboarding flow. Share a personal link — no login required — and track step-level progress.",
  featuresTitle: "What's actually in the box",
  featuresSubtitle: "Concrete features, not roadmap items. Everything below works today.",
  pricingEyebrow: "Beta pricing",
  pricingTitle: "Free while we're shipping",
  pricingBody:
    "No credit card. Bring your own Resend domain. We'll publish a pricing page once the sequencer and team invites ship.",
  pricingCta: "Create your workspace",
  faqTitle: "Frequently asked",
  finalCtaTitle: "Stop wiring outreach into every new app.",
  finalCtaBody:
    "Ship the next product faster. Plug it into your launchpad and let outreach + onboarding follow the user, not the codebase.",
  finalCtaPrimary: "Start free",
  footerCopy: "Clinchflow.",
  footerTerms: "Terms",
  footerPrivacy: "Privacy",
  langToggleEnglish: "English",
  langToggleArabic: "العربية",

  onboardingGreetingPrefix: "Hi",
  onboardingGreetingFallback: "there",
  onboardingGreetingSuffix: "— welcome aboard.",
  onboardingProgress: (done, total) => `${done} of ${total} complete`,
  onboardingNoSteps: "No steps yet — your team is still putting this flow together.",
  onboardingMarkComplete: "Mark complete",
  onboardingMarkIncomplete: "Mark incomplete",
  onboardingStepLabel: (n) => `Step ${n}`,
};

const ar: Dictionary = {
  navSignIn: "تسجيل الدخول",
  navGetStarted: "ابدأ الآن",
  heroEyebrow: "التواصل وتأهيل العملاء",
  heroTitle: "اجذب العملاء، وحوّلهم، وأهّلهم — لكل تطبيق تطلقه.",
  heroSubtitle:
    "يمنح Clinchflow الفِرَق التي تطلق منتجات متعددة مساحة عمل واحدة لإدارة حملات التواصل البارد، ومعرفة من ردّ، وإرشادهم خلال تدفق تأهيل خاص بكل تطبيق. متوافق افتراضياً، مدعوم بـ Postgres و Resend، وجاهز للدمج في تطبيقاتك الحالية.",
  heroPrimary: "ابدأ مجاناً",
  heroSecondary: "تسجيل الدخول",
  heroFootnote: "مجاني خلال فترة التجربة · لا حاجة لبطاقة ائتمانية",
  socialProofTitle: "مصمم للمنتجات التي تعمل عليها بالفعل",
  workflowTitle: "نفس الحلقة، لكل منتج",
  workflowSubtitle: "ثلاث مراحل، قمع واحد، وتتبع شامل لكل جهة اتصال.",
  workflowAcquireTitle: "الاكتساب",
  workflowAcquireBody:
    "أطلق حملات بريد إلكتروني بارد مع رموز الدمج، وروابط إلغاء الاشتراك المدمجة تلقائياً، وتذييل متوافق مع قوانين مكافحة البريد العشوائي مضمَّن في كل إرسال.",
  workflowConvertTitle: "التحويل",
  workflowConvertBody:
    "تتدفق الردود وحالات الفتح والنقر والارتدادات من Resend مباشرة لتحديث حالة كل جهة اتصال، فتعرف دائماً من هو المهتم.",
  workflowOnboardTitle: "التأهيل",
  workflowOnboardBody:
    "سلّم العملاء المُحوَّلين إلى تدفق تأهيل خاص بكل تطبيق. شارك رابطاً شخصياً — دون الحاجة لتسجيل الدخول — وتتبّع التقدّم خطوة بخطوة.",
  featuresTitle: "ما الذي يقدمه فعلياً",
  featuresSubtitle: "ميزات جاهزة، لا وعود مستقبلية. كل ما يلي يعمل اليوم.",
  pricingEyebrow: "تسعير التجربة",
  pricingTitle: "مجاني خلال مرحلة الإطلاق",
  pricingBody:
    "بدون بطاقة ائتمانية. استخدم نطاقك الخاص في Resend. سنعلن صفحة الأسعار عند إطلاق ميزات إضافية.",
  pricingCta: "أنشئ مساحة العمل",
  faqTitle: "الأسئلة الشائعة",
  finalCtaTitle: "توقف عن إعادة بناء أنظمة التواصل لكل تطبيق جديد.",
  finalCtaBody:
    "أطلق منتجك التالي بشكل أسرع. اربطه بمنصة الإطلاق ودع التواصل والتأهيل يتبعان المستخدم، لا الكود.",
  finalCtaPrimary: "ابدأ مجاناً",
  footerCopy: "Clinchflow.",
  footerTerms: "الشروط",
  footerPrivacy: "الخصوصية",
  langToggleEnglish: "English",
  langToggleArabic: "العربية",

  onboardingGreetingPrefix: "مرحباً",
  onboardingGreetingFallback: "بك",
  onboardingGreetingSuffix: "— يسعدنا انضمامك.",
  onboardingProgress: (done, total) => `${done} من ${total} مكتمل`,
  onboardingNoSteps: "لا توجد خطوات بعد — يقوم فريقك بإعداد هذا التدفق.",
  onboardingMarkComplete: "وضع علامة مكتمل",
  onboardingMarkIncomplete: "إلغاء الإكمال",
  onboardingStepLabel: (n) => `الخطوة ${n}`,
};

const dictionaries: Record<Lang, Dictionary> = { en, ar };

export function getDictionary(lang: Lang): Dictionary {
  return dictionaries[lang];
}

export type { Dictionary };
