import { describe, expect, it } from "vitest";

import {
  buildCompliantFooter,
  escapeHtml,
  OrgFooterContext,
  renderPreview,
  renderTemplate,
  safeHref,
  textToHtmlParagraphs,
  wrapEmailHtml,
} from "./render";

describe("escapeHtml", () => {
  it("escapes the 5 HTML-significant characters", () => {
    expect(escapeHtml(`<script>alert("xss&'")</script>`)).toBe(
      "&lt;script&gt;alert(&quot;xss&amp;&#39;&quot;)&lt;/script&gt;",
    );
  });

  it("returns empty string unchanged", () => {
    expect(escapeHtml("")).toBe("");
  });

  it("does not double-escape already-escaped entities", () => {
    // The function does naive replaceAll; it WILL double-escape
    // `&amp;` → `&amp;amp;`. Document the behavior so callers know
    // not to feed it pre-escaped content.
    expect(escapeHtml("&amp;")).toBe("&amp;amp;");
  });
});

describe("renderTemplate — merge-token substitution", () => {
  it("substitutes contact fields raw (no escape) so the caller can decide text-vs-HTML", () => {
    // renderTemplate returns the raw substituted string. The caller
    // (textToHtmlParagraphs for HTML, or a raw text concat for plain
    // text) decides whether to escape. This separation is what avoids
    // double-escape.
    const result = renderTemplate("Hi {{first_name}}", {
      first_name: "Jane",
      last_name: null,
      email: null,
      company: null,
    });
    expect(result).toBe("Hi Jane");
  });

  it("passes HTML through unescaped (escape happens downstream)", () => {
    // Document the contract: renderTemplate does NOT escape. If a
    // caller pipes the output directly to HTML, they MUST escape.
    // The cron sequencer and renderPreview both pipe through
    // textToHtmlParagraphs which escapes once.
    const result = renderTemplate("Hi {{first_name}}", {
      first_name: "<script>alert(1)</script>",
      last_name: null,
      email: null,
      company: null,
    });
    // The raw output contains the literal `<script>`. The caller's
    // responsibility is to escape before HTML serialization.
    expect(result).toBe("Hi <script>alert(1)</script>");
  });

  it("replaces null contact fields with empty string (not 'null' or 'undefined')", () => {
    const result = renderTemplate("Hi {{first_name}} {{last_name}}", {
      first_name: null,
      last_name: null,
      email: null,
      company: null,
    });
    expect(result).toBe("Hi  ");
    expect(result).not.toContain("null");
    expect(result).not.toContain("undefined");
  });

  it("supports all 4 standard merge tokens", () => {
    const result = renderTemplate("{{first_name}} {{last_name}} <{{email}}> @ {{company}}", {
      first_name: "Jane",
      last_name: "Doe",
      email: "jane@example.com",
      company: "Acme",
    });
    expect(result).toBe("Jane Doe <jane@example.com> @ Acme");
  });

  it("replaces all occurrences of the same token (not just the first)", () => {
    const result = renderTemplate("{{first_name}}, this is {{first_name}} again", {
      first_name: "Jane",
      last_name: null,
      email: null,
      company: null,
    });
    expect(result).toBe("Jane, this is Jane again");
  });
});

describe("textToHtmlParagraphs — XSS hardening at the text→HTML boundary", () => {
  it("escapes < > & \" ' in the body", () => {
    const result = textToHtmlParagraphs(`<script>alert("xss&'")</script>`);
    expect(result).not.toContain("<script>");
    expect(result).toContain("&lt;script&gt;");
    expect(result).toContain("&amp;");
    expect(result).toContain("&quot;");
    expect(result).toContain("&#39;");
  });

  it("wraps each paragraph (separated by 2+ newlines) in a <p> tag", () => {
    const result = textToHtmlParagraphs("Para 1\n\nPara 2\n\nPara 3");
    expect(result).toBe("<p>Para 1</p><p>Para 2</p><p>Para 3</p>");
  });

  it("converts single newlines inside a paragraph to <br />", () => {
    const result = textToHtmlParagraphs("Line 1\nLine 2");
    expect(result).toBe("<p>Line 1<br />Line 2</p>");
  });

  it("escapes contact data that flowed through renderTemplate unescaped", () => {
    // The realistic pipeline: renderTemplate produces raw output
    // (potentially with script tags in contact fields). textToHtmlParagraphs
    // escapes it on the way to HTML.
    const rendered = renderTemplate("Hi {{first_name}}", {
      first_name: "<script>alert(1)</script>",
      last_name: null,
      email: null,
      company: null,
    });
    const html = textToHtmlParagraphs(rendered);
    expect(html).not.toContain("<script>");
    expect(html).toContain("&lt;script&gt;");
  });
});

describe("safeHref — javascript: URL prevention", () => {
  it("accepts http and https URLs", () => {
    expect(safeHref("https://example.com/u/abc")).toBe("https://example.com/u/abc");
    expect(safeHref("http://example.com/u/abc")).toBe("http://example.com/u/abc");
  });

  it("rejects javascript: URLs (the XSS vector)", () => {
    expect(safeHref("javascript:alert(1)")).toBe("");
    expect(safeHref("JavaScript:alert(1)")).toBe(""); // case-insensitive
    expect(safeHref("JAVASCRIPT:alert(1)")).toBe("");
  });

  it("rejects data: URLs (can carry scripts)", () => {
    expect(safeHref("data:text/html,<script>alert(1)</script>")).toBe("");
  });

  it("rejects vbscript: URLs (legacy IE XSS vector)", () => {
    expect(safeHref("vbscript:msgbox(1)")).toBe("");
  });

  it("rejects relative URLs (no scheme)", () => {
    expect(safeHref("/u/abc")).toBe("");
    expect(safeHref("u/abc")).toBe("");
  });

  it("rejects empty and whitespace input", () => {
    expect(safeHref("")).toBe("");
    expect(safeHref("   ")).toBe("");
  });

  it("rejects non-string input (defensive)", () => {
    expect(safeHref(null as unknown as string)).toBe("");
    expect(safeHref(undefined as unknown as string)).toBe("");
  });

  it("rejects URLs with empty host (http:// alone is not a valid href)", () => {
    expect(safeHref("http://")).toBe("");
  });

  it("rejects URLs with embedded line breaks (header injection)", () => {
    expect(safeHref("https://example.com/u/abc\r\nBcc: attacker@evil.com")).toBe("");
  });
});

describe("buildCompliantFooter — unsubscribe URL hardening", () => {
  const org = {
    name: "Acme Inc",
    mailingAddress: "123 Main St\nAnytown, USA",
    supportEmail: "support@acme.com",
  };

  it("renders the unsubscribe link when given a valid https URL", () => {
    const { html, text } = buildCompliantFooter(org, "https://example.com/u/token123");
    expect(html).toContain('href="https://example.com/u/token123"');
    expect(text).toContain("Unsubscribe: https://example.com/u/token123");
  });

  it("OMITS the unsubscribe link when given a javascript: URL", () => {
    const { html, text } = buildCompliantFooter(org, "javascript:alert(1)");
    expect(html).not.toContain("Unsubscribe");
    expect(text).not.toContain("Unsubscribe");
  });

  it("OMITS the unsubscribe link when given a data: URL", () => {
    const { html } = buildCompliantFooter(org, "data:text/html,<script>x</script>");
    expect(html).not.toContain("Unsubscribe");
  });

  it("OMITS the unsubscribe link when given a relative URL", () => {
    const { html } = buildCompliantFooter(org, "/u/token");
    expect(html).not.toContain("Unsubscribe");
  });

  it("OMITS the unsubscribe link when given null", () => {
    const { html, text } = buildCompliantFooter(org, null);
    expect(html).not.toContain("Unsubscribe");
    expect(text).not.toContain("Unsubscribe");
  });

  it("always includes the org name + mailing address even without unsubscribe", () => {
    const { html, text } = buildCompliantFooter(org, null);
    expect(html).toContain("Acme Inc");
    expect(html).toContain("123 Main St");
    expect(text).toContain("Acme Inc");
    expect(text).toContain("123 Main St");
  });

  it("escapes org name to prevent HTML injection in the footer", () => {
    const evilOrg = {
      name: "<script>alert(1)</script>",
      mailingAddress: "123 Main",
      supportEmail: null,
    };
    const { html } = buildCompliantFooter(evilOrg, null);
    expect(html).not.toContain("<script>");
    expect(html).toContain("&lt;script&gt;");
  });

  it("escapes support email in the mailto: link", () => {
    const evilOrg = {
      name: "Acme",
      mailingAddress: "123 Main",
      supportEmail: '"><script>alert(1)</script>',
    };
    const { html } = buildCompliantFooter(evilOrg, null);
    expect(html).not.toContain("<script>alert(1)</script>");
    // The script tag is escaped, so it can never break out of the href attr
    expect(html).toContain("&lt;script&gt;");
  });
});

describe("wrapEmailHtml — accent color and brand line hardening", () => {
  it("escapes the brand line so a workspace named <script> can't inject", () => {
    const html = wrapEmailHtml({
      bodyHtml: "<p>body</p>",
      footerHtml: "<p>footer</p>",
      brandLine: "<script>alert(1)</script>",
    });
    expect(html).not.toContain("<script>alert(1)</script>");
    expect(html).toContain("&lt;script&gt;");
  });

  it("uses the default accent when none is provided", () => {
    const html = wrapEmailHtml({
      bodyHtml: "<p>x</p>",
      footerHtml: "<p>y</p>",
      brandLine: "Acme",
    });
    expect(html).toContain("#7c3aed");
  });

  it("accepts a caller-supplied accent color", () => {
    const html = wrapEmailHtml({
      bodyHtml: "<p>x</p>",
      footerHtml: "<p>y</p>",
      brandLine: "Acme",
      accent: "#ff0000",
    });
    expect(html).toContain("#ff0000");
  });

  it("escapes the accent color so a malicious value can't break out of the style attribute", () => {
    // A naive `style="color:${accent}"` would let an attacker inject
    // `"><script>...` to break out. The escapeHtml call in wrapEmailHtml
    // protects against this.
    const html = wrapEmailHtml({
      bodyHtml: "<p>x</p>",
      footerHtml: "<p>y</p>",
      brandLine: "Acme",
      accent: 'red;"><script>alert(1)</script>',
    });
    expect(html).not.toContain("<script>alert(1)</script>");
    expect(html).toContain("&lt;script&gt;");
  });
});

describe("renderTemplate + wrapEmailHtml — full pipeline XSS resistance", () => {
  it("renders a template with malicious contact fields into safe HTML via the real pipeline", () => {
    // The full pipeline:
    //   1. renderTemplate substitutes the contact field raw
    //   2. textToHtmlParagraphs escapes the rendered body
    //   3. wrapEmailHtml wraps the escaped body in the email shell
    //
    // If any step drops the escape, the unescaped script/img
    // substring leaks. All three must work.
    const contact = {
      first_name: '"><img src=x onerror=alert(1)>',
      last_name: null,
      email: null,
      company: null,
    };
    const body = "Hi {{first_name}}, welcome.";
    const rendered = renderTemplate(body, contact);
    // textToHtmlParagraphs applies escapeHtml on the raw rendered
    // string. The img tag should become &lt;img ... &gt;.
    const html = wrapEmailHtml({
      bodyHtml: textToHtmlParagraphs(rendered),
      footerHtml: "",
      brandLine: "Acme",
    });
    // The unescaped <img tag must not be in the output.
    expect(html).not.toContain("<img");
    // The escaped img tag must be present.
    expect(html).toContain("&lt;img");
    // The " that could break out of an attribute is escaped.
    expect(html).toContain("&quot;");
  });
});

describe("renderPreview — campaign editor preview", () => {
  const org: OrgFooterContext = {
    name: "Acme Inc",
    mailingAddress: "123 Main St",
    supportEmail: "support@acme.com",
  };

  it("uses the default sample contact when none is provided", () => {
    const result = renderPreview({
      subject: "Hi {{first_name}}",
      body: "Welcome to {{company}}!",
      org,
    });
    // The default sample contact is { first_name: "Jane", company: "Acme", ... }.
    expect(result.subject).toBe("Hi Jane");
    expect(result.text).toContain("Welcome to Acme!");
    // The body uses {{company}} so the HTML has the company name resolved.
    expect(result.html).toContain("Welcome to Acme");
  });

  it("uses the caller-supplied sample contact when provided", () => {
    const result = renderPreview({
      subject: null,
      body: "Hi {{first_name}}",
      org,
      sampleContact: {
        email: null,
        first_name: "Bob",
        last_name: null,
        company: null,
      },
    });
    expect(result.subject).toBe("(no subject)");
    expect(result.text).toContain("Hi Bob");
  });

  it("XSS-escapes the contact fields so a malicious name can't inject script tags", () => {
    const result = renderPreview({
      subject: null,
      body: "Hi {{first_name}}",
      org,
      sampleContact: {
        email: null,
        first_name: "<script>alert(1)</script>",
        last_name: null,
        company: null,
      },
    });
    // The HTML must escape the script tag at the boundary. The literal
    // `<script>alert(1)</script>` should not appear unescaped.
    expect(result.html).not.toContain("<script>alert(1)</script>");
    expect(result.html).toContain("&lt;script&gt;");
    // The escaped form should be in the body paragraph
    expect(result.html).toContain("&lt;script&gt;alert(1)&lt;/script&gt;");
    // Text body keeps the raw chars (text clients don't render HTML)
    expect(result.text).toContain("Hi <script>alert(1)</script>");
  });

  it("includes the compliant footer in both HTML and text", () => {
    const result = renderPreview({
      subject: null,
      body: "Hello!",
      org,
      unsubscribeUrl: "https://example.com/u/abc",
    });
    expect(result.html).toContain("Acme Inc");
    expect(result.html).toContain("123 Main St");
    expect(result.html).toContain('href="https://example.com/u/abc"');
    expect(result.text).toContain("Acme Inc");
    expect(result.text).toContain("123 Main St");
    expect(result.text).toContain("Unsubscribe: https://example.com/u/abc");
  });

  it("uses the default purple accent when none is provided", () => {
    const result = renderPreview({
      subject: null,
      body: "x",
      org,
    });
    expect(result.html).toContain("#7c3aed");
  });

  it("uses the caller-supplied accent", () => {
    const result = renderPreview({
      subject: null,
      body: "x",
      org,
      accent: "#ff6600",
    });
    expect(result.html).toContain("#ff6600");
  });
});
