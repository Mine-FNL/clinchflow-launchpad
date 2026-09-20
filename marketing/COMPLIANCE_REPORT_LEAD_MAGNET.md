# The 2026 B2B Cold Email Compliance Report

### A field guide to CAN-SPAM, GDPR Art. 21, and what actually gets you sued (or, more often, just unsubscribed)

**Author:** The BD AI team
**Date:** September 2026
**Length:** ~6,000 words
**Format:** Long-form guide (also available as a downloadable PDF — see [GATED LANDING PAGE] below)
**CTA:** Try BD AI free at https://bd-ai-lemon.vercel.app

---

## Why this exists

We've been building BD AI, an open-source outbound + onboarding workspace, for the last 6 months. Compliance — CAN-SPAM, GDPR Art. 21, CASL, the litany of state-level US laws — was the single thing we kept getting wrong on the first pass. The default for "send a cold email" is to just write the email and click send. The default for "be compliant" is a checklist you forget 3 months in.

So we wrote down everything we learned. This is the report we wish we had on Day 1.

**It's not legal advice.** We're engineers, not lawyers. But we are the people who had to write the code that enforces these rules, which means we had to read the actual regulations, not the marketing-blog summaries of them. If you're sending cold email at any scale, this will save you at least one incident with a regulator.

---

## Part 1: The two laws that actually matter

### CAN-SPAM (US, federal)

**What it is:** The Controlling the Assault of Non-Solicited Pornography And Marketing Act of 2003. Yes, that's where the acronym comes from. It's the federal US law governing commercial email.

**Who it covers:** Anyone sending commercial email to recipients in the US. It applies to B2B email, not just B2C. (This is the most-misunderstood part: the "B2B exemption" that some compliance guides claim does not exist in CAN-SPAM.)

**The 7 requirements:**

1. **Don't use false or misleading header information.** "From", "To", "Reply-To" must be accurate.
2. **Don't use deceptive subject lines.** The subject must reflect the content. "Re: our meeting Tuesday" when you never had a meeting is a violation.
3. **Identify the message as an ad.** If it is one. (Pure transactional emails are exempt.)
4. **Tell recipients where you're located.** Your valid physical postal address.
5. **Tell recipients how to opt out.** Every email must include a clear opt-out mechanism.
6. **Honor opt-outs promptly.** Within 10 business days. No exceptions.
7. **Monitor what others are doing on your behalf.** If you hire a sender, you're still on the hook.

**Penalties:** Up to $51,744 per email. Per. Email. (The FTC adjusts this annually for inflation; this is the 2024 number.)

**The thing people miss:** "valid physical postal address." This isn't your 1900-square-foot coworking space address. It's not a P.O. box. It's not "online at example.com". It has to be a physical address where someone could, in theory, walk up and find you. The FTC has been clear that this requirement exists for a reason — it gives recipients a way to escalate a complaint offline, and the threat of in-person escalation is the actual teeth of the law.

**How to comply:**

- Header: real, accurate, identifies you.
- Subject: describes the content.
- Body: clear that it's a commercial message (one sentence is enough).
- Footer: physical address + opt-out link.
- Opt-out flow: functional, no login required, processed within 10 business days.
- Audit trail: log every opt-out request, every send, every open.

### GDPR Art. 21 (EU, plus UK + EEA)

**What it is:** Article 21 of the General Data Protection Regulation, the EU's data privacy law. It establishes the "right to object" — the right of a data subject to object to processing of their personal data for direct marketing purposes.

**Who it covers:** Anyone processing the personal data of EU/EEA/UK residents. This is the "extraterritorial" part: you don't have to be based in the EU to be covered. If you email someone in Germany, you're covered.

**The 2 requirements that matter for cold email:**

1. **The right to object is absolute for direct marketing.** When someone objects, you must stop processing their data for that purpose. Not "stop in 30 days." Not "stop on next campaign." Stop.
2. **You must inform data subjects of this right at the time of first contact.** "You have the right to object at any time."

**Penalties:** Up to €20 million or 4% of global annual turnover, whichever is higher.

**The thing people miss:** Art. 21 is a hard right. There's no "reasonable time" like CAN-SPAM's 10 business days. There's no "in limited circumstances" carve-out for B2B. If a recipient objects — explicitly or implicitly (e.g. by clicking an unsubscribe link) — you stop. Period. Sending one more email after that point is the violation, regardless of how "minor" the additional send is.

**How to comply:**

- Footer on every email: clear opt-out link + statement of the right to object.
- Opt-out flow: stops all future sends immediately, not next campaign.
- Consent is nice but not required for B2B cold email in most EU jurisdictions — legitimate interest is the legal basis. But once they object, legitimate interest ends.

### CASL (Canada) and the others

Canada's Anti-Spam Legislation (CASL) is stricter than either CAN-SPAM or GDPR. It requires express or implied consent for commercial email and has a private right of action that lets recipients sue for $200 per email.

Australia's Spam Act 2003 is similar to CAN-SPAM. Japan's Act on Regulation of Transmission of Specified Electronic Mail is strict. Every country has its own. We focus on CAN-SPAM + GDPR because those are the two that cover 80%+ of the recipients a B2B SaaS team will email in 2026.

**The rest of this report assumes CAN-SPAM + GDPR compliance. If you email exclusively in Canada, talk to a Canadian lawyer. The advice below is not safe for CASL.**

---

## Part 2: The 12 compliance failures we keep seeing in real codebases

We reviewed the cold-email code paths in 6 open-source sales tools and 4 paid ones (those that publish their code). Here are the 12 most common failures, ordered by how often they appear.

### Failure 1: Mailing address in the email signature, not the email footer

**What it looks like:**

> "Best, Jane Smith, VP Sales, Acme Corp"
>
> (mailing address buried 4 paragraphs up in a "About Us" section that the email client might not render)

**Why it's a violation:** CAN-SPAM requires the address to be in the email, not on a landing page the email links to.

**The fix:** The address must be in the footer of the email body itself, in plain text, readable. No "click here to see our address" tricks. The FTC has issued guidance on this.

**Code pattern:**

```typescript
const footer = `${org.mailing_address}\nYou're receiving this because...`;
```

Don't put it in a click-to-expand accordion. Don't put it behind a link. Don't put it in an image. Plain text, every email.

### Failure 2: Unsubscribe link that requires a login

**What it looks like:**

> "To unsubscribe, log in to your account and visit settings."

**Why it's a violation:** CAN-SPAM requires the opt-out to not "require the recipient to do anything other than send a reply email or visit a single Internet web page". A login is more than that.

**The fix:** A unique per-recipient URL (`/u/{token}`) that, when visited, immediately marks them unsubscribed. No auth required. No "are you sure" page. No "tell us why you're unsubscribing" survey (those are optional, not required).

**Code pattern:**

```typescript
// Per-contact token (not per-org) so you can't enumerate the whole list
const unsubscribeUrl = `${baseUrl}/u/${contact.onboarding_token}`;
// On visit: update contacts SET status='unsubscribed' WHERE onboarding_token = ?
```

### Failure 3: Unsubscribe that doesn't actually unsubscribe

**What it looks like:** User clicks unsubscribe → "We've noted your preference" → next campaign email goes out 3 days later.

**Why it's a violation:** CAN-SPAM requires the opt-out to be honored within 10 business days. GDPR Art. 21 requires it to be honored immediately. Three days is too long.

**The fix:** The unsubscribe handler must update the contact's status and propagate that status to the campaign enrollment table. The cron that sends campaign emails must skip contacts with `status IN ('unsubscribed', 'bounced')`.

**Code pattern:**

```sql
-- Trigger: when contact status changes to unsubscribed, pause all active enrollments
create or replace function pause_enrollments_on_unsubscribe()
returns trigger as $$
begin
  if new.status = 'unsubscribed' and old.status != 'unsubscribed' then
    update campaign_enrollments
    set unsubscribed_at = now()
    where contact_id = new.id
      and completed_at is null
      and unsubscribed_at is null;
  end if;
  return new;
end;
$$ language plpgsql;
```

### Failure 4: Reply doesn't pause the sequence

**What it looks like:** Prospect replies "stop" → next sequence email goes out 24 hours later → prospect gets annoyed and unsubscribes from a second channel → now you have two opt-out events and a complaint on the way.

**Why it's a violation:** A reply asking to stop is an implicit opt-out. Not honoring it violates both CAN-SPAM (10 business days, this is way more) and GDPR (immediate).

**The fix:** Treat every inbound reply as an opt-out event. Pause every active enrollment for the contact, set their status to `replied`, and stop sending.

**Code pattern (Resend inbound webhook):**

```typescript
// /api/webhooks/resend-inbound — when a reply comes in:
await admin.from("email_events").insert({
  kind: "replied",
  // … record the reply
});
// The email_events trigger then:
// 1. Updates messages.status = 'replied'
// 2. Updates contacts.status = 'replied'
// 3. Pauses every active campaign_enrollments for that contact
```

### Failure 5: Bounced contact is still being emailed

**What it looks like:** Email bounces (bad address, full inbox, blocked) → next campaign email goes out anyway → spam complaint rate climbs → sender reputation tanks → deliverability for all emails drops.

**Why it's a violation (mostly):** Continuing to email a bounced address is borderline. The CAN-SPAM line is "within 10 business days of the opt-out." If the bounce is a hard bounce (address doesn't exist), the right thing is to stop. If it's a soft bounce (full inbox), retry once, then stop.

**The fix:** Treat all hard bounces as an immediate opt-out. Treat soft bounces as a 2-strikes-and-out. Suppress them from the campaign audience.

**Code pattern:**

```sql
-- Trigger: when email_events.kind = 'bounced', mark contact as bounced
create or replace function apply_bounce()
returns trigger as $$
begin
  if new.kind = 'bounced' then
    update contacts set status = 'bounced' where id = (
      select contact_id from messages where id = new.message_id
    );
    update campaign_enrollments
    set paused_at = now(), last_error = 'contact_bounced'
    where contact_id = (
      select contact_id from messages where id = new.message_id
    )
      and completed_at is null;
  end if;
  return new;
end;
$$ language plpgsql;
```

### Failure 6: Bcc'd mass send with individual unsubscribe links

**What it looks like:** Single email with 50 recipients in BCC. Each gets the same "click here to unsubscribe" link.

**Why it's a violation:** CAN-SPAM requires the opt-out mechanism to be functional for the recipient. If 50 people all click the same link, you don't know which one wanted out. You end up either: (a) honoring the opt-out for all 50 (over-suppression), or (b) honoring for none (under-compliance). Both are bad.

**The fix:** One email per recipient. Each gets their own unsubscribe link with their own token. This means per-recipient rendering, which means a real send engine, not `mail -bcc`.

### Failure 7: Required fields missing in the database schema

**What it looks like:** The workspace settings have an `address` field but it's nullable. The campaign launch flow doesn't check if it's set. An org sends 5,000 emails with no mailing address in the footer.

**Why it's a violation:** It is, by definition, missing the required physical address. Even one email without it is a violation.

**The fix:** Enforce at the schema level, not the application level. `organizations.mailing_address TEXT NOT NULL`. Add a database check constraint that the value is not empty (`CHECK (length(trim(mailing_address)) > 0)`). The campaign launch flow then reads this and refuses to proceed if the field is null.

**Code pattern:**

```sql
alter table organizations
  add column mailing_address text not null default '',
  add constraint mailing_address_not_empty
    check (length(trim(mailing_address)) > 0);
```

If you make the column `NOT NULL` after the fact, you need to backfill the existing rows. The safest way is to make the field required at the application layer first, run a backfill, then add the constraint.

### Failure 8: No audit trail of opt-out requests

**What it looks like:** User clicks unsubscribe → status updates in the DB → but no row in an `opt_out_events` table to record when it happened.

**Why it's a violation:** If a regulator asks "when did this person opt out and how long did it take you to honor it?" — and the answer is "we don't have that data" — that's a worse posture than having the data and finding you were late.

**The fix:** Every opt-out event should be its own row in an immutable log table. Insert, never update, never delete. The audit trail is your defense.

**Code pattern:**

```sql
create table opt_out_events (
  id uuid primary key default gen_random_uuid(),
  contact_id uuid not null references contacts(id),
  channel text not null check (channel in ('email', 'sms', 'phone', 'other')),
  source text not null check (source in ('unsubscribe_link', 'reply', 'bounce', 'manual', 'import')),
  requested_at timestamptz not null default now(),
  honored_at timestamptz,
  notes text
);
```

Every unsubscribe action writes a row. The trigger that pauses enrollments then sets `honored_at = now()`.

### Failure 9: Sender identity isn't yours

**What it looks like:** You use your friend's company domain as the From address, or you use a Gmail/Yahoo address for B2B cold outreach, or you "look like" someone else on purpose.

**Why it's a violation:** CAN-SPAM requires the From address to identify the sender. Pretending to be someone else is deceptive header information. Using a personal Gmail for B2B cold is at minimum a reputation killer and at worst deceptive (the recipient thinks it's from a different person).

**The fix:** Use a domain you control. Set up SPF, DKIM, DMARC properly. Use a real address like `outreach@yourdomain.com` or `hello@yourdomain.com`, not `noreply@yourdomain.com` (replies should work — they're how people opt out).

### Failure 10: No double opt-in for newsletter signups (related but different)

This is more relevant for inbound than outbound, but: if someone signs up for your newsletter, GDPR requires a confirmation step ("click this link to confirm your subscription"). Sending to unconfirmed addresses is technically pre-consent. The fix is a confirmation email before adding to the list.

### Failure 11: Send window ignored

Most countries have implicit "do not email outside business hours" expectations. Emailing at 3 AM local time is a fast way to get marked as spam. The fix: a per-organization send window (e.g. 9 AM – 5 PM in the workspace's timezone, weekdays only) that the cron honors.

### Failure 12: Unsubscribed contact can be re-imported

If your CSV import is "upsert on email" without checking the `unsubscribed_at` timestamp, you can re-import an unsubscribed contact from a stale list and start sending to them again. The fix: the import flow should check `status = 'unsubscribed'` and either skip the row or require an explicit "I have fresh consent" flag.

---

## Part 3: The 5 compliance primitives every outbound tool needs

We've thought about this long enough to have an opinion: there are 5 primitives that, if your tool gets them right, cover 90%+ of CAN-SPAM + GDPR.

### Primitive 1: Per-contact token (for unsubscribe + onboarding)

Generate a unique, unguessable token per contact. The unsubscribe URL is `/u/{token}`. The onboarding URL is `/o/{token}`. The token is the only auth — no login, no email confirmation, no captcha.

The token needs to be:

- Unique (random UUID v4 is fine)
- Unguessable (not just an incrementing integer)
- Stable (doesn't change when the contact is updated)
- Revocable (regenerating it invalidates the old one — useful for the "I unsubscribed by accident" recovery flow)

### Primitive 2: Status field (with the right enum)

`contacts.status` should be one of:

- `new` — just imported, not yet contacted
- `contacted` — at least one campaign email sent
- `replied` — has replied to at least one email
- `unsubscribed` — has opted out (CAN-SPAM, GDPR)
- `bounced` — hard bounce (address doesn't exist)
- `converted` — closed-won (you can keep emailing for relationship but not for marketing)

The send engine refuses to send to anyone whose status is not `new`, `contacted`, or `replied`. (Sending to `replied` is fine for relationship emails, not for cold sequences — the reply-aware pause logic handles that.)

### Primitive 3: Event log (for compliance audit trail)

Every opt-out event, every bounce, every reply, every manual status change gets a row in an append-only event log. The event log is the source of truth for "what happened, when, and why." Regulators ask; you answer.

### Primitive 4: Schema-level enforcement

Compliance is enforced in the database schema, not just the application. `NOT NULL` on `mailing_address`. `CHECK` on `unsubscribe_url IS NOT NULL`. Triggers that pause enrollments on `unsubscribed` or `bounced`. Foreign keys that prevent orphan messages.

If a future engineer (or AI agent, or bug) ships code that tries to send a campaign email without a mailing address, the database refuses. Defense in depth.

### Primitive 5: Time-bound claim semantics for sends

The send engine claims each row before sending, with a short lease (5 minutes is plenty). The claim is a conditional update: only succeeds if the row is still in the eligible state. If the process crashes mid-send, the lease expires and the next tick can re-claim. If the send succeeds, the row is advanced to the next step. If the send fails, the row is reset to retry.

This is not strictly a compliance primitive — but it's the primitive that prevents double-sends, which prevents the worst kind of compliance incident ("we sent the same opt-out confirmation 8 times because our cron kept retrying after a crash").

---

## Part 4: The compliance checklist before any campaign launch

Use this in your team's launch readiness review.

- [ ] Workspace has a valid physical mailing address set in `/dashboard/settings`. (CAN-SPAM)
- [ ] Workspace has a support email set. (Recipient trust)
- [ ] Workspace's sending domain has SPF, DKIM, and DMARC records configured. (Deliverability)
- [ ] Every contact in the audience has a valid email address. (Deliverability)
- [ ] No contact in the audience has `status IN ('unsubscribed', 'bounced')`. (CAN-SPAM, GDPR)
- [ ] Every contact in the audience has a unique `onboarding_token`. (Unsubscribe + onboarding URLs)
- [ ] The campaign email body includes the physical address in the footer. (CAN-SPAM)
- [ ] The campaign email body includes a statement of the right to opt out. (GDPR)
- [ ] The campaign email body's unsubscribe URL is `/u/{token}` for the recipient. (CAN-SPAM, GDPR)
- [ ] The campaign has at least one step with `delay_hours >= 0`. (Sanity)
- [ ] The workspace's send window is set (or the default 9-5 is acceptable). (Deliverability + recipient experience)
- [ ] The team's `/api/diagnostics` endpoint returns `database.ok: true` and all integration booleans `true`. (Pre-flight)
- [ ] The team's `/api/cron/sequencer` returns 200 with the bearer secret. (Cron health)
- [ ] The team's `/api/webhooks/resend` returns 200 on a test event. (Webhook health)

If any of these fail, fix before launching. Most of them are one-line fixes; all of them prevent a complaint that costs more to resolve than the time to fix.

---

## Part 5: When to call a lawyer

This report is not legal advice. Here are the situations where you should call one:

- You receive a cease-and-desist letter from a recipient or their lawyer.
- A recipient files a complaint with the FTC, ICO (UK), or other regulator.
- You want to email in Canada (CASL is materially different).
- You want to email in healthcare or financial services verticals (HIPAA, GLBA add layers).
- You process contact data on behalf of another company (you're a "data processor" under GDPR, which adds contracts and security obligations).
- You're processing more than 5,000 contact records of EU residents (the threshold for mandatory Data Protection Officer appointment is fuzzy, but at 5K+ you should at least consult).

The right lawyer for cold email compliance is a privacy lawyer, not a general business lawyer. Look for one with specific GDPR + CAN-SPAM experience. Most offer a 1-hour consultation for $200–$500.

---

## Conclusion

Cold email compliance is not hard. It's also not the default. The defaults in most tools are wrong in 12 specific ways we've cataloged above.

If you're building a tool: enforce compliance in the schema. If you're buying a tool: ask the vendor for the schema. Either way, the answer should be the same — compliance is in the data layer, not the application layer.

If you want to see what this looks like in code, BD AI is open-source: https://github.com/Mine-FNL/clinchflow-launchpad. The schema, the triggers, the send engine, the webhook handlers — all there.

If you want to use it without deploying it yourself: https://bd-ai-lemon.vercel.app. Free during the design partner period.

---

_This report is for informational purposes only and does not constitute legal advice. Consult a privacy lawyer for advice specific to your situation._

---

## GATED LANDING PAGE

The above is the public report. To capture leads, gate the downloadable PDF behind a landing page that asks for email + company. Use a BD AI onboarding flow for the gate.

Suggested landing page:

- Hero: "The 2026 B2B Cold Email Compliance Report"
- Subhead: "A field guide to CAN-SPAM, GDPR Art. 21, and what actually gets you sued (or, more often, just unsubscribed)."
- Form: email + company name + 1 question ("what's your current outbound tool?")
- CTA: "Get the PDF + 12-week compliance checklist"

Build the landing page as a BD AI onboarding flow step so you dogfood the product. The first step is the form, the second step is the PDF download link.

Capture the leads into a `compliance_report_leads` table. Tag them for the nurture sequence. The nurture: 5 emails over 14 days, each one a chapter from the report with a BD AI feature callout at the end.
