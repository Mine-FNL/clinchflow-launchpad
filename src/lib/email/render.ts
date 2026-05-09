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

export function renderTemplate(template: string, contact: ContactForRender): string {
  return template
    .replaceAll("{{first_name}}", contact.first_name ?? "")
    .replaceAll("{{last_name}}", contact.last_name ?? "")
    .replaceAll("{{email}}", contact.email ?? "")
    .replaceAll("{{company}}", contact.company ?? "");
}

export function escapeHtml(text: string): string {
  return text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

export function textToHtmlParagraphs(text: string): string {
  return escapeHtml(text)
    .split(/\n{2,}/)
    .map((paragraph) => `<p>${paragraph.replaceAll("\n", "<br />")}</p>`)
    .join("");
}

export function buildCompliantFooter(
  org: OrgFooterContext,
  unsubscribeUrl: string,
): { text: string; html: string } {
  const supportLine = org.supportEmail ? `Reply or email ${org.supportEmail}.` : "";
  const text = [
    "",
    "—",
    org.name,
    org.mailingAddress,
    supportLine,
    `Unsubscribe: ${unsubscribeUrl}`,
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
    <p style="color:#6b7280;font-size:12px;line-height:1.5">
      Don't want these emails?
      <a href="${escapeHtml(unsubscribeUrl)}">Unsubscribe</a>.
    </p>
  `.trim();

  return { text, html };
}
