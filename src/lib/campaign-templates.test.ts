import { describe, expect, it } from "vitest";

import { CAMPAIGN_TEMPLATES, getCampaignTemplate } from "./campaign-templates";

const TEMPLATE_FIXTURES = [
  {
    id: "cold-intro-3-step",
    delays: [0, 72, 120],
    subjects: [
      "Quick intro for {{company}}",
      "Re: Quick intro for {{company}}",
      "Should I close the loop?",
    ],
  },
  {
    id: "founder-demo",
    delays: [0],
    subjects: ["{{first_name}} — 20 min with [your name] this week?"],
  },
  {
    id: "post-demo-followup",
    delays: [0, 96],
    subjects: ["Recap from our call · {{company}}", "Re: Recap from our call · {{company}}"],
  },
] as const;

describe("CAMPAIGN_TEMPLATES", () => {
  it("registers the three starter templates in display order", () => {
    expect(CAMPAIGN_TEMPLATES.map((template) => template.id)).toEqual([
      "cold-intro-3-step",
      "founder-demo",
      "post-demo-followup",
    ]);
  });

  it("gives every template a unique id and usable metadata", () => {
    const ids = CAMPAIGN_TEMPLATES.map((template) => template.id);
    expect(new Set(ids).size).toBe(ids.length);

    for (const template of CAMPAIGN_TEMPLATES) {
      expect(template.id).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
      expect(template.name.length).toBeGreaterThan(0);
      expect(template.name.trim()).toBe(template.name);
      expect(template.description.length).toBeGreaterThan(0);
      expect(template.description.trim()).toBe(template.description);
      expect(template.steps.length).toBeGreaterThan(0);
    }
  });

  it("schedules every template at strictly increasing delays starting at hour 0", () => {
    for (const template of CAMPAIGN_TEMPLATES) {
      const delays = template.steps.map((step) => step.delayHours);
      expect(delays[0]).toBe(0);
      for (let i = 0; i < delays.length; i += 1) {
        expect(Number.isInteger(delays[i])).toBe(true);
        expect(delays[i]).toBeGreaterThanOrEqual(0);
        if (i > 0) {
          expect(delays[i]).toBeGreaterThan(delays[i - 1]);
        }
      }
    }
  });

  it("writes every step body as a greeting + sign-off with merge tokens intact", () => {
    for (const template of CAMPAIGN_TEMPLATES) {
      for (const step of template.steps) {
        expect(step.subject.trim()).toBe(step.subject);
        expect(step.subject.length).toBeGreaterThan(0);
        expect(step.body.startsWith("Hi {{first_name}},\n")).toBe(true);
        expect(step.body.endsWith("\n[Your name]")).toBe(true);
        expect(step.body).toContain("{{first_name}}");
        expect(step.body.trim()).toBe(step.body);
      }
    }
  });

  it("keeps the cold-intro first-step body verbatim", () => {
    const template = getCampaignTemplate("cold-intro-3-step");
    expect(template?.steps[0]?.body).toBe(
      [
        "Hi {{first_name}},",
        "",
        "I'm reaching out because [one specific reason tied to {{company}}].",
        "",
        "[One sentence: what we do, in plain language.]",
        "",
        "Worth a 15-minute call to see if there's a fit?",
        "",
        "[Your name]",
      ].join("\n"),
    );
  });

  it("keeps the post-demo follow-up bodies verbatim", () => {
    const template = getCampaignTemplate("post-demo-followup");
    expect(template?.steps.map((step) => step.body)).toEqual([
      [
        "Hi {{first_name}},",
        "",
        "Quick recap of what we discussed:",
        "",
        "• [Their problem in one line]",
        "• [Where BD AI fits in their stack]",
        "• [Any open question they raised]",
        "",
        "Next step on my side: [what you said you'd do]. On your side: [what they said they'd do].",
        "",
        "Anything I missed?",
        "",
        "[Your name]",
      ].join("\n"),
      [
        "Hi {{first_name}},",
        "",
        "Following up on the recap. Where does this sit on your priorities for the next 30 days?",
        "",
        "Happy to keep moving or step back — whichever is more useful.",
        "",
        "[Your name]",
      ].join("\n"),
    ]);
  });
});

describe.each(TEMPLATE_FIXTURES)("template $id", ({ id, delays, subjects }) => {
  it("is registered exactly once and reachable via getCampaignTemplate", () => {
    expect(CAMPAIGN_TEMPLATES.filter((template) => template.id === id)).toHaveLength(1);
    expect(getCampaignTemplate(id)?.id).toBe(id);
  });

  it("has the documented step delays", () => {
    const template = getCampaignTemplate(id);
    expect(template?.steps.map((step) => step.delayHours)).toEqual([...delays]);
  });

  it("has the documented step subjects", () => {
    const template = getCampaignTemplate(id);
    expect(template?.steps.map((step) => step.subject)).toEqual([...subjects]);
  });

  it("has exactly as many subjects as delays and bodies", () => {
    const template = getCampaignTemplate(id);
    expect(template?.steps).toHaveLength(delays.length);
    for (const step of template?.steps ?? []) {
      expect(step.body.length).toBeGreaterThan(0);
    }
  });
});

describe("getCampaignTemplate", () => {
  it("returns the exact registered template instance for each id", () => {
    for (const template of CAMPAIGN_TEMPLATES) {
      expect(getCampaignTemplate(template.id)).toBe(template);
    }
  });

  it("returns null for an unknown id", () => {
    expect(getCampaignTemplate("does-not-exist")).toBeNull();
    expect(getCampaignTemplate("")).toBeNull();
  });

  it("does not trim or normalize the id before matching", () => {
    expect(getCampaignTemplate(" cold-intro-3-step")).toBeNull();
    expect(getCampaignTemplate("cold-intro-3-step ")).toBeNull();
    expect(getCampaignTemplate("cold-intro")).toBeNull();
  });

  it("matches ids case-sensitively", () => {
    expect(getCampaignTemplate("COLD-INTRO-3-STEP")).toBeNull();
    expect(getCampaignTemplate("Founder-Demo")).toBeNull();
  });

  it("does not resolve object prototype keys as templates", () => {
    expect(getCampaignTemplate("__proto__")).toBeNull();
    expect(getCampaignTemplate("constructor")).toBeNull();
    expect(getCampaignTemplate("hasOwnProperty")).toBeNull();
  });
});
