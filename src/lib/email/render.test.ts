import { describe, expect, it } from "vitest";

import { buildCompliantFooter, escapeHtml, renderTemplate, textToHtmlParagraphs } from "./render";

const contact = {
  email: "jane@example.com",
  first_name: "Jane",
  last_name: "Doe",
  company: "Acme Inc.",
};

describe("renderTemplate", () => {
  it("substitutes the four supported tokens", () => {
    const out = renderTemplate(
      "Hi {{first_name}} {{last_name}} at {{company}} ({{email}})",
      contact,
    );
    expect(out).toBe("Hi Jane Doe at Acme Inc. (jane@example.com)");
  });

  it("replaces missing fields with an empty string", () => {
    const out = renderTemplate("Hi {{first_name}} from {{company}}", {
      ...contact,
      first_name: null,
      company: null,
    });
    expect(out).toBe("Hi  from ");
  });

  it("replaces every occurrence of a token", () => {
    const out = renderTemplate("{{first_name}} / {{first_name}}", contact);
    expect(out).toBe("Jane / Jane");
  });

  it("leaves unknown tokens alone", () => {
    expect(renderTemplate("Hi {{nickname}}", contact)).toBe("Hi {{nickname}}");
  });
});

describe("escapeHtml", () => {
  it("escapes the canonical three", () => {
    expect(escapeHtml('<script>&"</script>')).toBe('&lt;script&gt;&amp;"&lt;/script&gt;');
  });
});

describe("textToHtmlParagraphs", () => {
  it("wraps paragraphs and keeps single newlines as <br />", () => {
    const html = textToHtmlParagraphs("Hello there\nWelcome\n\nNext paragraph");
    expect(html).toBe("<p>Hello there<br />Welcome</p><p>Next paragraph</p>");
  });

  it("escapes HTML inside the body so user input can't inject markup", () => {
    const html = textToHtmlParagraphs("<b>bold</b>");
    expect(html).toBe("<p>&lt;b&gt;bold&lt;/b&gt;</p>");
  });
});

describe("buildCompliantFooter", () => {
  const org = {
    name: "Acme",
    mailingAddress: "123 Market St\nSF, CA",
    supportEmail: "hello@acme.com",
  };
  const url = "https://example.com/u/abc";

  it("includes the workspace name, address, support email, and unsubscribe URL in the text", () => {
    const { text } = buildCompliantFooter(org, url);
    expect(text).toContain("Acme");
    expect(text).toContain("123 Market St");
    expect(text).toContain("SF, CA");
    expect(text).toContain("hello@acme.com");
    expect(text).toContain(url);
    expect(text).toContain("Unsubscribe:");
  });

  it("renders the unsubscribe URL as an HTML link", () => {
    const { html } = buildCompliantFooter(org, url);
    expect(html).toContain(`<a href="${url}">Unsubscribe</a>`);
    expect(html).toContain("Acme");
  });

  it("omits the support email line when not configured", () => {
    const { text, html } = buildCompliantFooter({ ...org, supportEmail: null }, url);
    expect(text).not.toContain("Reply or email");
    expect(html).not.toContain("Reply or email");
  });

  it("escapes hostile workspace names in the html footer", () => {
    const { html } = buildCompliantFooter({ ...org, name: "<script>alert(1)</script>" }, url);
    expect(html).toContain("&lt;script&gt;alert(1)&lt;/script&gt;");
    expect(html).not.toContain("<script>alert(1)</script>");
  });
});
