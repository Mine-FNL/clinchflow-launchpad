import { describe, expect, it } from "vitest";

import { slugify } from "./slug";

describe("slugify", () => {
  it("lowercases and replaces spaces with hyphens", () => {
    expect(slugify("Acme Inc.")).toBe("acme-inc");
  });

  it("collapses repeated non-alphanumeric runs", () => {
    expect(slugify("foo  ___  bar!!!")).toBe("foo-bar");
  });

  it("strips leading and trailing separators", () => {
    expect(slugify("---hello world---")).toBe("hello-world");
  });

  it("returns empty string for input with no alphanumerics", () => {
    expect(slugify("!!! ___ ###")).toBe("");
  });

  it("preserves digits", () => {
    expect(slugify("v2 Launch")).toBe("v2-launch");
  });
});
