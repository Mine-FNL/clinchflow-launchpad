import { describe, expect, it } from "vitest";

import { dirFor, getDictionary, getLang, type Dictionary, type Lang } from "./i18n";

type LangInput = Parameters<typeof getLang>[0];

const asInput = (value: unknown): LangInput => value as LangInput;

const SHARED_STRINGS = ["langToggleEnglish", "langToggleArabic", "footerCopy"] as const;

describe("getLang", () => {
  it("accepts the supported language codes as strings", () => {
    expect(getLang({ lang: "en" })).toBe("en");
    expect(getLang({ lang: "ar" })).toBe("ar");
  });

  it("uses the first entry when lang is an array", () => {
    expect(getLang({ lang: ["ar"] })).toBe("ar");
    expect(getLang({ lang: ["en"] })).toBe("en");
    expect(getLang({ lang: ["ar", "en"] })).toBe("ar");
    expect(getLang({ lang: ["en", "ar"] })).toBe("en");
  });

  it("falls back to en when the first array entry is unsupported or missing", () => {
    expect(getLang({ lang: [] })).toBe("en");
    expect(getLang({ lang: ["fr", "ar"] })).toBe("en");
    expect(getLang({ lang: ["", "ar"] })).toBe("en");
  });

  it("falls back to en when lang is null, missing or the whole input is absent", () => {
    expect(getLang({ lang: null })).toBe("en");
    expect(getLang({})).toBe("en");
    expect(getLang(null)).toBe("en");
    expect(getLang(undefined)).toBe("en");
  });

  it("falls back to en for unsupported, mis-cased or decorated values", () => {
    expect(getLang({ lang: "fr" })).toBe("en");
    expect(getLang({ lang: "AR" })).toBe("en");
    expect(getLang({ lang: "En" })).toBe("en");
    expect(getLang({ lang: "" })).toBe("en");
    expect(getLang({ lang: " ar" })).toBe("en");
    expect(getLang({ lang: "ar " })).toBe("en");
    expect(getLang({ lang: "ar-EG" })).toBe("en");
    expect(getLang({ lang: ["ar-EG", "en"] })).toBe("en");
  });

  it("falls back to en for non-string lang values without coercing them", () => {
    expect(getLang(asInput({ lang: 42 }))).toBe("en");
    expect(getLang(asInput({ lang: true }))).toBe("en");
    expect(getLang(asInput({ lang: { toString: () => "ar" } }))).toBe("en");
    expect(getLang(asInput({ lang: { 0: "ar", length: 1 } }))).toBe("en");
    expect(getLang(asInput({ lang: [1, "ar"] }))).toBe("en");
    expect(getLang(asInput({ lang: [null, "ar"] }))).toBe("en");
    expect(getLang(asInput({ lang: [["ar"]] }))).toBe("en");
  });

  it("falls back to en when input is not a params object at all", () => {
    expect(getLang(asInput("ar"))).toBe("en");
    expect(getLang(asInput(42))).toBe("en");
    expect(getLang(asInput([]))).toBe("en");
  });
});

describe("dirFor", () => {
  it("returns rtl for Arabic and ltr for English", () => {
    expect(dirFor("ar")).toBe("rtl");
    expect(dirFor("en")).toBe("ltr");
  });

  it("defaults any non-Arabic value to ltr", () => {
    expect(dirFor("fr" as Lang)).toBe("ltr");
  });

  it("agrees with every language getLang can return", () => {
    const detected: Lang[] = [getLang({ lang: "ar" }), getLang({ lang: "en" })];
    expect(detected.map((lang) => dirFor(lang))).toEqual(["rtl", "ltr"]);
  });
});

describe("getDictionary", () => {
  it("returns the English copy for en", () => {
    const t = getDictionary("en");
    expect(t.navSignIn).toBe("Sign in");
    expect(t.heroPrimary).toBe("Start free");
    expect(t.faqTitle).toBe("Frequently asked");
    expect(t.onboardingMarkComplete).toBe("Mark complete");
    expect(t.onboardingMarkIncomplete).toBe("Mark incomplete");
    expect(t.langToggleEnglish).toBe("English");
    expect(t.langToggleArabic).toBe("العربية");
  });

  it("returns the Arabic copy for ar", () => {
    const t = getDictionary("ar");
    expect(t.navSignIn).toBe("تسجيل الدخول");
    expect(t.heroPrimary).toBe("ابدأ مجاناً");
    expect(t.faqTitle).toBe("الأسئلة الشائعة");
    expect(t.onboardingMarkComplete).toBe("وضع علامة مكتمل");
    expect(t.onboardingMarkIncomplete).toBe("إلغاء الإكمال");
    expect(t.langToggleEnglish).toBe("English");
    expect(t.langToggleArabic).toBe("العربية");
  });

  it("returns a distinct, stable dictionary instance per language", () => {
    expect(getDictionary("en")).not.toBe(getDictionary("ar"));
    expect(getDictionary("en")).toBe(getDictionary("en"));
    expect(getDictionary("ar")).toBe(getDictionary("ar"));
  });

  it("keeps the English and Arabic dictionaries in key parity", () => {
    const enKeys = Object.keys(getDictionary("en")).sort();
    const arKeys = Object.keys(getDictionary("ar")).sort();

    expect(arKeys).toEqual(enKeys);
    expect(enKeys.length).toBeGreaterThan(30);

    for (const key of enKeys as (keyof Dictionary)[]) {
      expect(typeof getDictionary("ar")[key]).toBe(typeof getDictionary("en")[key]);
    }
  });

  it("has no empty or untrimmed string values in either language", () => {
    for (const lang of ["en", "ar"] as const) {
      for (const [key, value] of Object.entries(getDictionary(lang))) {
        if (typeof value === "string") {
          expect(value.length, `${lang}.${key}`).toBeGreaterThan(0);
          expect(value.trim(), `${lang}.${key}`).toBe(value);
        }
      }
    }
  });

  it("shares only the language names and brand footer between languages", () => {
    const en = getDictionary("en");
    const ar = getDictionary("ar");

    for (const key of Object.keys(en) as (keyof Dictionary)[]) {
      if (typeof en[key] !== "string") {
        continue;
      }
      if ((SHARED_STRINGS as readonly string[]).includes(key)) {
        expect(ar[key], key).toBe(en[key]);
      } else {
        expect(ar[key], key).not.toBe(en[key]);
      }
    }
  });

  it("formats the onboarding progress counter per language", () => {
    expect(getDictionary("en").onboardingProgress(2, 5)).toBe("2 of 5 complete");
    expect(getDictionary("en").onboardingProgress(0, 0)).toBe("0 of 0 complete");
    expect(getDictionary("en").onboardingProgress(12, 12)).toBe("12 of 12 complete");

    expect(getDictionary("ar").onboardingProgress(2, 5)).toBe("2 من 5 مكتمل");
    expect(getDictionary("ar").onboardingProgress(0, 3)).toBe("0 من 3 مكتمل");
  });

  it("formats the onboarding step label per language", () => {
    expect(getDictionary("en").onboardingStepLabel(3)).toBe("Step 3");
    expect(getDictionary("en").onboardingStepLabel(0)).toBe("Step 0");

    expect(getDictionary("ar").onboardingStepLabel(3)).toBe("الخطوة 3");
  });

  it("exposes greeting pieces that compose into a non-empty sentence", () => {
    for (const lang of ["en", "ar"] as const) {
      const t = getDictionary(lang);
      expect(t.onboardingGreetingPrefix.length).toBeGreaterThan(0);
      expect(t.onboardingGreetingFallback.length).toBeGreaterThan(0);
      expect(t.onboardingGreetingSuffix.length).toBeGreaterThan(0);
    }

    expect(getDictionary("en").onboardingGreetingPrefix).toBe("Hi");
    expect(getDictionary("en").onboardingGreetingFallback).toBe("there");
    expect(getDictionary("ar").onboardingGreetingPrefix).toBe("مرحباً");
  });
});
