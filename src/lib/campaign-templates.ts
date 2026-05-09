// Starter templates for the campaign editor. Each template defines an
// ordered sequence of steps with delays. Applying a template creates these
// steps verbatim against an empty draft campaign — the user is expected to
// edit the copy before launching.

export interface CampaignTemplateStep {
  delayHours: number;
  subject: string;
  body: string;
}

export interface CampaignTemplate {
  id: string;
  name: string;
  description: string;
  steps: CampaignTemplateStep[];
}

const COLD_INTRO_3_STEP: CampaignTemplate = {
  id: "cold-intro-3-step",
  name: "Cold intro · 3-step",
  description: "Intro, 72-hour bump with proof, 120-hour breakup. Edit the copy before launch.",
  steps: [
    {
      delayHours: 0,
      subject: "Quick intro for {{company}}",
      body: [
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
    },
    {
      delayHours: 72,
      subject: "Re: Quick intro for {{company}}",
      body: [
        "Hi {{first_name}},",
        "",
        "Bumping this in case it got buried.",
        "",
        "Quick proof point: [one sentence with a number — customer name, % uplift, dollar saved].",
        "",
        "Still a 15-minute call?",
        "",
        "[Your name]",
      ].join("\n"),
    },
    {
      delayHours: 120,
      subject: "Should I close the loop?",
      body: [
        "Hi {{first_name}},",
        "",
        "Last note from me on this — happy to step back if it's not the right time.",
        "",
        "If it's not you, who would be the better person at {{company}} to send this to?",
        "",
        "[Your name]",
      ].join("\n"),
    },
  ],
};

const FOUNDER_DEMO: CampaignTemplate = {
  id: "founder-demo",
  name: "Founder-led demo invite",
  description: "Single send for high-fit prospects. You reply by hand to schedule.",
  steps: [
    {
      delayHours: 0,
      subject: "{{first_name}} — 20 min with [your name] this week?",
      body: [
        "Hi {{first_name}},",
        "",
        "I'm the founder of [Your Company]. I noticed [specific thing about {{company}}] and thought a short conversation might be useful for both of us.",
        "",
        "I'm not pitching — happy to talk through what I'm seeing in the market and learn how you're thinking about [their problem].",
        "",
        "Tuesday or Wednesday afternoon work?",
        "",
        "[Your name]",
      ].join("\n"),
    },
  ],
};

const POST_DEMO_FOLLOWUP: CampaignTemplate = {
  id: "post-demo-followup",
  name: "Post-demo follow-up · 2-step",
  description: "Send after a demo. Recap + ask for the decision.",
  steps: [
    {
      delayHours: 0,
      subject: "Recap from our call · {{company}}",
      body: [
        "Hi {{first_name}},",
        "",
        "Quick recap of what we discussed:",
        "",
        "• [Their problem in one line]",
        "• [Where Clinchflow fits in their stack]",
        "• [Any open question they raised]",
        "",
        "Next step on my side: [what you said you'd do]. On your side: [what they said they'd do].",
        "",
        "Anything I missed?",
        "",
        "[Your name]",
      ].join("\n"),
    },
    {
      delayHours: 96,
      subject: "Re: Recap from our call · {{company}}",
      body: [
        "Hi {{first_name}},",
        "",
        "Following up on the recap. Where does this sit on your priorities for the next 30 days?",
        "",
        "Happy to keep moving or step back — whichever is more useful.",
        "",
        "[Your name]",
      ].join("\n"),
    },
  ],
};

export const CAMPAIGN_TEMPLATES: ReadonlyArray<CampaignTemplate> = [
  COLD_INTRO_3_STEP,
  FOUNDER_DEMO,
  POST_DEMO_FOLLOWUP,
];

export function getCampaignTemplate(id: string): CampaignTemplate | null {
  return CAMPAIGN_TEMPLATES.find((t) => t.id === id) ?? null;
}
