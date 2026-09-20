// Shared rendering helpers for outbound campaign + transactional email.
// Both the manual send action and the cron sequencer go through these so the
// compliance footer is consistent across every send.

export interface ContactForRender {
  email: string | null;
  first_name: string | null;
  last_name: string | null;
  company: string | null;
}

export interface OrgFooterContext {
  name: string;
  mailingAddress: string;
  supportEmail: string | null;
}

/**
 * Renders a campaign template with the contact's merge-token values.
 *
 * SECURITY: tokens are NOT HTML-escaped here. The caller decides whether
 * the output goes into a plain-text body (no escape needed) or an HTML body
 * (call `escapeHtml` on each token, or use `textToHtmlParagraphs` which
 * escapes the whole rendered body).
 *
 * This separation matters because escaping twice turns `&lt;` into
 * `&amp;lt;` — which displays as the literal string `&lt;` in the email
 * rather than the original `<`. The right place to escape is the
 * text-vs-HTML boundary, not the data-substitution boundary.
 */
export function renderTemplate(template: string, contact: ContactForRender): string {
  return template
    .replaceAll("{{first_name}}", contact.first_name ?? "")
    .replaceAll("{{last_name}}", contact.last_name ?? "")
    .replaceAll("{{email}}", contact.email ?? "")
    .replaceAll("{{company}}", contact.company ?? "");
}

export function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

/**
 * Validates that a URL is safe to use in an `href` attribute. Rejects
 * `javascript:`, `data:`, `vbscript:`, and other non-http(s) schemes that
 * could be used for XSS via a malicious unsubscribe URL.
 *
 * Returns the URL unchanged if it parses as `http://` or `https://` with a
 * non-empty host. Returns an empty string otherwise (the caller should treat
 * empty as "no URL" and skip the link).
 *
 * Note: the URL constructor will silently strip CR/LF from a URL string,
 * which would let an attacker bypass this check by inserting header bytes
 * (`https://example.com/u/abc\r\nBcc: attacker@evil.com`). The CR/LF check
 * runs first so the strip can never happen.
 */
export function safeHref(url: string): string {
  if (typeof url !== "string") return "";
  const trimmed = url.trim();
  if (trimmed === "") return "";
  // Reject any control characters or whitespace that could enable header
  // injection or hidden XSS payloads.
  if (/[\r\n\t\0\v\f]/.test(trimmed)) return "";
  // Match http(s) URLs only. Reject everything else (javascript:, data:,
  // vbscript:, file:, etc.).
  if (!/^https?:\/\//i.test(trimmed)) return "";
  try {
    const parsed = new URL(trimmed);
    if (parsed.host === "") return "";
    return parsed.toString();
  } catch {
    return "";
  }
}

export function textToHtmlParagraphs(text: string): string {
  return escapeHtml(text)
    .split(/\n{2,}/)
    .map((paragraph) => `<p>${paragraph.replaceAll("\n", "<br />")}</p>`)
    .join("");
}

/**
 * Renders the same HTML the cron sequencer would send, but with sample
 * merge-token values, so the campaign editor can show an "as recipients
 * will see it" preview before launch.
 *
 * SECURITY: each merge-token field is HTML-escaped before substitution, so
 * a contact whose name is `<script>alert(1)</script>` cannot inject
 * markup into the rendered email. The plain-text path doesn't need
 * escaping (text clients don't render HTML), so the text body is the raw
 * rendered template.
 */
export function renderPreview(args: {
  subject: string | null;
  body: string;
  org: OrgFooterContext;
  accent?: string;
  sampleContact?: ContactForRender;
  unsubscribeUrl?: string;
}): { subject: string; html: string; text: string } {
  const sampleContact: ContactForRender = args.sampleContact ?? {
    email: "jane@example.com",
    first_name: "Jane",
    last_name: "Doe",
    company: "Acme",
  };
  const safeContact: ContactForRender = {
    email: escapeHtml(sampleContact.email ?? ""),
    first_name: escapeHtml(sampleContact.first_name ?? ""),
    last_name: escapeHtml(sampleContact.last_name ?? ""),
    company: escapeHtml(sampleContact.company ?? ""),
  };
  const renderedSubject = args.subject ? renderTemplate(args.subject, safeContact) : "(no subject)";
  const renderedBody = renderTemplate(args.body, safeContact);
  const footer = buildCompliantFooter(args.org, args.unsubscribeUrl ?? null);
  const html = wrapEmailHtml({
    bodyHtml: textToHtmlParagraphs(renderedBody),
    footerHtml: footer.html,
    brandLine: args.org.name,
    accent: args.accent,
  });
  const text = `${renderedBody}\n${footer.text}`;
  return { subject: renderedSubject, html, text };
}

/**
 * Wraps a body of HTML in a branded email shell so outbound emails read as
 * something a human composed inside a tool, not a raw `<p>` dump from a
 * server. Plain-text version stays as-is — text-only clients aren't trying
 * to look pretty.
 *
 * The shell is deliberately minimal: a workspace-name header, a soft border
 * around the body, the supplied footer below an `<hr>`. No external assets,
 * no remote fonts, all inline styles so it survives Gmail's sanitizer.
 */
export function wrapEmailHtml(args: {
  bodyHtml: string;
  footerHtml: string;
  brandLine: string;
  accent?: string;
}): string {
  const { bodyHtml, footerHtml, brandLine, accent = "#7c3aed" } = args;
  const escapedBrand = escapeHtml(brandLine);
  return `
<!doctype html>
<html lang="en">
  <body style="margin:0;padding:24px;background:#f6f5fb;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#0f172a">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto">
      <tr>
        <td style="padding:0 4px 12px 4px;font-size:12px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:${escapeHtml(accent)}">
          ${escapedBrand}
        </td>
      </tr>
      <tr>
        <td style="background:#ffffff;border:1px solid #e5e7eb;border-radius:10px;padding:24px;font-size:15px;line-height:1.55;color:#0f172a">
          ${bodyHtml}
          ${footerHtml}
        </td>
      </tr>
      <tr>
        <td style="padding:12px 4px 0 4px;font-size:11px;color:#94a3b8">
          Sent with BD AI.
        </td>
      </tr>
    </table>
  </body>
</html>`.trim();
}

/**
 * Compliance footer attached to every outbound email.
 *
 * For commercial campaign sends pass `unsubscribeUrl` so we satisfy CAN-SPAM
 * §316.5 / GDPR Art. 21. For transactional notices (invites, password
 * resets) pass `null` — the address block + support line still ship, the
 * unsubscribe link is omitted because the recipient isn't a marketing
 * contact.
 */
export function buildCompliantFooter(
  org: OrgFooterContext,
  unsubscribeUrl: string | null,
): { text: string; html: string } {
  // Validate the unsubscribe URL is http(s) before inlining it. Without
  // this check, a contact could be socially engineered into an unsubscribe
  // URL that runs JavaScript when the recipient clicks it.
  const safeUnsubscribeUrl = safeHref(unsubscribeUrl ?? "");

  const supportLine = org.supportEmail ? `Reply or email ${org.supportEmail}.` : "";
  const text = [
    "",
    "—",
    org.name,
    org.mailingAddress,
    supportLine,
    safeUnsubscribeUrl ? `Unsubscribe: ${safeUnsubscribeUrl}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  const html = `
    <hr style="border:none;border-top:1px solid #e5e7eb;margin:24px 0" />
    <p style="color:#6b7280;font-size:12px;line-height:1.5">
      <strong>${escapeHtml(org.name)}</strong><br />
      ${escapeHtml(org.mailingAddress).replaceAll("\n", "<br />")}
      ${
        org.supportEmail
          ? `<br />Reply or email <a href="mailto:${escapeHtml(org.supportEmail)}">${escapeHtml(org.supportEmail)}</a>.`
          : ""
      }
    </p>
    ${
      safeUnsubscribeUrl
        ? `<p style="color:#6b7280;font-size:12px;line-height:1.5">Don't want these emails? <a href="${escapeHtml(safeUnsubscribeUrl)}">Unsubscribe</a>.</p>`
        : ""
    }
  `.trim();

  return { text, html };
}
