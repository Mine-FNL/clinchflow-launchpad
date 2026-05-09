import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Mail,
  Rocket,
  ShieldCheck,
  Sparkles,
  Users,
  Workflow,
  Zap,
} from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { dirFor, getDictionary, getLang, type Lang } from "@/lib/i18n";

const FEATURES_EN = [
  {
    icon: Sparkles,
    title: "One workspace, every app",
    description:
      "Register every product you ship as an app. Contacts, campaigns, and onboarding flows are scoped per app inside one organization.",
  },
  {
    icon: ShieldCheck,
    title: "Compliant by default",
    description:
      "Mailing address required before the first send. Unsubscribed and bounced contacts skipped automatically. Per-contact unsubscribe URL in every email.",
  },
  {
    icon: Zap,
    title: "Real delivery feedback",
    description:
      "Resend webhook ingests delivered / opened / clicked / bounced / complained events. Status flows through to messages and contacts via Postgres trigger.",
  },
  {
    icon: Workflow,
    title: "Public onboarding viewer",
    description:
      "Per-contact /o/[token] URL renders the onboarding checklist with no auth. Drop the link in your in-app welcome screen or first-touch email.",
  },
  {
    icon: Users,
    title: "CSV import",
    description:
      "Header-based CSV upload upserts contacts on (workspace, email) so re-imports never duplicate. Tags, source, company, LinkedIn URL all supported.",
  },
  {
    icon: CheckCircle2,
    title: "Postgres + RLS isolation",
    description:
      "Every tenant table is row-level-secured. Even with the service role key, public surfaces (unsubscribe, onboarding viewer) only read by per-contact token.",
  },
];

const FEATURES_AR = [
  {
    icon: Sparkles,
    title: "مساحة عمل واحدة لكل تطبيق",
    description:
      "سجّل كل منتج تطلقه كتطبيق. جهات الاتصال والحملات وتدفقات التأهيل تُقسَّم حسب التطبيق داخل المنظمة الواحدة.",
  },
  {
    icon: ShieldCheck,
    title: "متوافق افتراضياً",
    description:
      "العنوان البريدي مطلوب قبل أول إرسال. تُستثنى جهات الاتصال التي ألغت اشتراكها أو ارتدّ بريدها تلقائياً، مع رابط إلغاء اشتراك مخصّص في كل بريد.",
  },
  {
    icon: Zap,
    title: "تغذية راجعة فورية للتسليم",
    description:
      "يلتقط Webhook الخاص بـ Resend أحداث التسليم والفتح والنقر والارتداد والشكوى، وتنعكس الحالة على الرسائل وجهات الاتصال عبر مشغّلات قاعدة البيانات.",
  },
  {
    icon: Workflow,
    title: "صفحة تأهيل عامة",
    description:
      "رابط /o/[token] لكل جهة اتصال يعرض قائمة التأهيل بدون تسجيل دخول. أضفه إلى شاشة الترحيب داخل تطبيقك أو في أول رسالة بريد.",
  },
  {
    icon: Users,
    title: "استيراد CSV",
    description:
      "رفع ملف CSV عبر العناوين يحدّث جهات الاتصال على (مساحة العمل، البريد) فلا تتكرّر عند إعادة الاستيراد. يدعم الوسوم والمصدر والشركة ورابط LinkedIn.",
  },
  {
    icon: CheckCircle2,
    title: "عزل Postgres + RLS",
    description:
      "كل جدول مؤجَّر مؤمَّن بصلاحيات الصفوف. حتى مع مفتاح الخدمة، لا تُقرأ الواجهات العامة (إلغاء الاشتراك، صفحة التأهيل) إلا برمز خاص بكل جهة اتصال.",
  },
];

const FAQS_EN = [
  {
    q: "Do I need to set up email infrastructure?",
    a: "Yes — you'll need a Resend account with a verified domain (free tier works for early sends). The README walks through API key, webhook signing secret, and DNS setup. We don't run a relay on your behalf.",
  },
  {
    q: "What channels are supported today?",
    a: "Email through Resend, with LinkedIn and SMS modeled in the schema and on the roadmap. Multi-step sequences fire from a Vercel cron every five minutes.",
  },
  {
    q: "How is the onboarding flow embedded in my app?",
    a: "Each contact gets a stable token. Generate a /o/[token] URL from the dashboard and either email it or render it inside your app once the user lands. The viewer is fully public; the token is the secret.",
  },
  {
    q: "Is my contact data isolated from other workspaces?",
    a: "Yes. Every tenant table uses Postgres row-level security. The browser and server clients hit the database with the requesting user's JWT; cross-workspace reads are denied at the row level.",
  },
  {
    q: "How does anti-spam compliance work?",
    a: "You set a workspace mailing address on /dashboard/settings. The campaign sender refuses to send until it's there. Every outbound email then ships with a footer containing your name, address, optional support email, and a per-contact unsubscribe URL.",
  },
  {
    q: "What does it cost?",
    a: "Free during the beta — no credit card. Founding-member pricing locks in once we open the paid tier.",
  },
];

const FAQS_AR = [
  {
    q: "هل أحتاج إلى إعداد بنية تحتية للبريد الإلكتروني؟",
    a: "نعم — تحتاج إلى حساب Resend مع نطاق موثَّق (الخطة المجانية تكفي للبداية). يوضّح ملف README إعداد المفتاح وSigning Secret وسجلات DNS. نحن لا نشغّل خادم بريد بالنيابة عنك.",
  },
  {
    q: "ما القنوات المدعومة اليوم؟",
    a: "البريد الإلكتروني عبر Resend، مع تصميم قواعد البيانات لدعم LinkedIn وSMS لاحقاً. تنفّذ التسلسلات متعددة الخطوات عبر Cron على Vercel كل خمس دقائق.",
  },
  {
    q: "كيف يتم تضمين تدفق التأهيل داخل تطبيقي؟",
    a: "تحصل كل جهة اتصال على رمز ثابت. أنشئ رابط /o/[token] من لوحة التحكم وأرسله بالبريد أو اعرضه داخل تطبيقك بعد الدخول. الصفحة عامة، والرمز هو السر.",
  },
  {
    q: "هل بيانات جهات الاتصال معزولة عن باقي مساحات العمل؟",
    a: "نعم. كل جدول مؤجَّر مؤمَّن بصلاحيات الصفوف في Postgres. يستعلم العميل المتصفح والخادم باستخدام JWT المستخدم، فتُرفض القراءة عبر مساحات العمل على مستوى الصف.",
  },
  {
    q: "كيف يعمل الالتزام بقوانين مكافحة البريد العشوائي؟",
    a: "تحدّد العنوان البريدي لمساحة العمل في /dashboard/settings. يرفض المرسل أي حملة قبل ضبطه. ثم يُرسَل كل بريد مع تذييل يحتوي على اسمك وعنوانك والبريد الداعم ورابط إلغاء اشتراك خاص بكل جهة اتصال.",
  },
  {
    q: "كم يكلف؟",
    a: "مجاني خلال فترة التجربة — بدون بطاقة ائتمانية. تسعير العضو المؤسس يثبت لاحقاً عند فتح الخطة المدفوعة.",
  },
];

const WORKFLOW_ICONS = [Mail, Users, Workflow] as const;

export default async function LandingPage({
  searchParams,
}: {
  searchParams: Promise<{ lang?: string }>;
}) {
  const params = await searchParams;
  const lang: Lang = getLang(params);
  const t = getDictionary(lang);
  const dir = dirFor(lang);
  const features = lang === "ar" ? FEATURES_AR : FEATURES_EN;
  const faqs = lang === "ar" ? FAQS_AR : FAQS_EN;
  const workflow = [
    { icon: WORKFLOW_ICONS[0], title: t.workflowAcquireTitle, description: t.workflowAcquireBody },
    { icon: WORKFLOW_ICONS[1], title: t.workflowConvertTitle, description: t.workflowConvertBody },
    { icon: WORKFLOW_ICONS[2], title: t.workflowOnboardTitle, description: t.workflowOnboardBody },
  ];
  const otherLang: Lang = lang === "ar" ? "en" : "ar";
  const otherLabel = lang === "ar" ? t.langToggleEnglish : t.langToggleArabic;

  return (
    <div className="flex min-h-screen flex-col" dir={dir} lang={lang}>
      <header className="border-b">
        <div className="container flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center gap-2 font-semibold">
            <Rocket className="h-5 w-5 text-primary" />
            <span>Clinchflow</span>
          </Link>
          <nav className="flex items-center gap-2">
            <Link
              href={`/?lang=${otherLang}`}
              className={buttonVariants({ variant: "ghost", size: "sm" })}
              aria-label={`Switch to ${otherLabel}`}
            >
              {otherLabel}
            </Link>
            <Link href="/login" className={buttonVariants({ variant: "ghost", size: "sm" })}>
              {t.navSignIn}
            </Link>
            <Link href="/signup" className={buttonVariants({ size: "sm" })}>
              {t.navGetStarted}
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="container py-24 text-center">
          <p className="mb-4 text-sm font-medium uppercase tracking-widest text-primary">
            {t.heroEyebrow}
          </p>
          <h1 className="mx-auto max-w-3xl text-4xl font-bold tracking-tight md:text-6xl">
            {t.heroTitle}
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">{t.heroSubtitle}</p>
          <div className="mt-10 flex items-center justify-center gap-3">
            <Link href="/signup" className={buttonVariants({ size: "lg" })}>
              {t.heroPrimary}
              <ArrowRight className="ms-2 h-4 w-4 rtl:rotate-180" />
            </Link>
            <Link href="/login" className={buttonVariants({ size: "lg", variant: "outline" })}>
              {t.heroSecondary}
            </Link>
          </div>
          <p className="mt-3 text-xs text-muted-foreground">{t.heroFootnote}</p>
        </section>

        {/* Social proof slot — replace with real logos */}
        <section className="container -mt-6 pb-16">
          <p className="mb-6 text-center text-xs font-medium uppercase tracking-widest text-muted-foreground">
            {t.socialProofTitle}
          </p>
          <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-center gap-x-10 gap-y-4 opacity-60">
            <span className="text-sm font-medium">Your app</span>
            <span className="text-sm font-medium">Your second app</span>
            <span className="text-sm font-medium">Your internal tool</span>
            <span className="text-sm font-medium">The next thing you launch</span>
          </div>
        </section>

        {/* Workflow */}
        <section className="border-y bg-muted/30 py-20">
          <div className="container">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-3xl font-bold tracking-tight">{t.workflowTitle}</h2>
              <p className="mt-3 text-muted-foreground">{t.workflowSubtitle}</p>
            </div>
            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {workflow.map((stage, index) => (
                <Card key={stage.title}>
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                        {index + 1}
                      </span>
                      <stage.icon className="h-5 w-5 text-primary" />
                    </div>
                    <CardTitle className="mt-4">{stage.title}</CardTitle>
                    <CardDescription>{stage.description}</CardDescription>
                  </CardHeader>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="container py-20">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight">{t.featuresTitle}</h2>
            <p className="mt-3 text-muted-foreground">{t.featuresSubtitle}</p>
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <Card key={feature.title}>
                <CardHeader>
                  <feature.icon className="mb-2 h-6 w-6 text-primary" />
                  <CardTitle className="text-lg">{feature.title}</CardTitle>
                  <CardDescription>{feature.description}</CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
        </section>

        {/* Pricing teaser */}
        <section className="border-y bg-muted/30 py-20">
          <div className="container">
            <Card className="mx-auto max-w-3xl border-primary/20">
              <CardHeader className="text-center">
                <p className="text-sm font-medium uppercase tracking-widest text-primary">
                  {t.pricingEyebrow}
                </p>
                <CardTitle className="mt-2 text-3xl">{t.pricingTitle}</CardTitle>
                <CardDescription className="mt-2 text-base">{t.pricingBody}</CardDescription>
              </CardHeader>
              <CardContent className="flex justify-center pb-8">
                <Link href="/signup" className={buttonVariants({ size: "lg" })}>
                  {t.pricingCta}
                  <ArrowRight className="ms-2 h-4 w-4 rtl:rotate-180" />
                </Link>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* FAQ */}
        <section className="container py-20">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight">{t.faqTitle}</h2>
          </div>
          <div className="mx-auto mt-12 max-w-3xl space-y-4">
            {faqs.map((faq) => (
              <details
                key={faq.q}
                className="group rounded-lg border bg-card p-5 transition-colors open:border-primary/40"
              >
                <summary className="flex cursor-pointer items-center justify-between gap-4 font-medium">
                  {faq.q}
                  <span className="text-xs text-muted-foreground transition-transform group-open:rotate-180">
                    ▾
                  </span>
                </summary>
                <p className="mt-3 text-sm text-muted-foreground">{faq.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* Final CTA */}
        <section className="container pb-24">
          <div className="rounded-2xl border bg-card px-6 py-16 text-center">
            <h2 className="text-3xl font-bold tracking-tight">{t.finalCtaTitle}</h2>
            <p className="mx-auto mt-3 max-w-xl text-muted-foreground">{t.finalCtaBody}</p>
            <div className="mt-8 flex items-center justify-center gap-3">
              <Link href="/signup" className={buttonVariants({ size: "lg" })}>
                {t.finalCtaPrimary}
                <ArrowRight className="ms-2 h-4 w-4 rtl:rotate-180" />
              </Link>
              <Link href="/login" className={buttonVariants({ size: "lg", variant: "outline" })}>
                {t.heroSecondary}
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t py-8">
        <div className="container flex flex-col items-center justify-between gap-3 text-sm text-muted-foreground md:flex-row">
          <p>
            &copy; {new Date().getFullYear()} {t.footerCopy}
          </p>
          <nav className="flex items-center gap-4">
            <Link href="/terms" className="hover:text-foreground">
              {t.footerTerms}
            </Link>
            <Link href="/privacy" className="hover:text-foreground">
              {t.footerPrivacy}
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
