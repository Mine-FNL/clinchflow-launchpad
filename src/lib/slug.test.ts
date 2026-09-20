import { describe, expect, it } from "vitest";

import { slugify } from "./slug";

describe("slugify", () => {
  it("lowercases the input", () => {
    expect(slugify("Hello World")).toBe("hello-world");
  });

  it("replaces non-alphanumeric runs with a single dash", () => {
    expect(slugify("hello   world")).toBe("hello-world");
    expect(slugify("hello___world")).toBe("hello-world");
    expect(slugify("hello---world")).toBe("hello-world");
    expect(slugify("a!!b??c@@d")).toBe("a-b-c-d");
  });

  it("replaces special characters with dashes", () => {
    expect(slugify("Acme & Co.")).toBe("acme-co");
    expect(slugify("Bob's Place")).toBe("bob-s-place");
    expect(slugify("100% Real")).toBe("100-real");
  });

  it("strips leading and trailing dashes", () => {
    expect(slugify("---hello---")).toBe("hello");
    expect(slugify("  hello  ")).toBe("hello");
    expect(slugify("!!!hello!!!")).toBe("hello");
  });

  it("handles unicode (non-ASCII characters become dashes)", () => {
    // The current implementation only keeps a-z 0-9. Unicode chars are
    // replaced with dashes. Document the behavior so callers know to
    // pre-normalize or transliterate if they need unicode support.
    expect(slugify("café")).toBe("caf");
    expect(slugify("naïve")).toBe("na-ve");
    expect(slugify("日本語")).toBe("");
  });

  it("returns empty string for input with no alphanumeric characters", () => {
    expect(slugify("!!!")).toBe("");
    expect(slugify("   ")).toBe("");
    expect(slugify("---")).toBe("");
  });

  it("preserves numbers in the middle of the slug", () => {
    expect(slugify("v2 launch")).toBe("v2-launch");
    expect(slugify("2026 plan")).toBe("2026-plan");
  });

  it("preserves mixed case → lowercased alphanumeric", () => {
    expect(slugify("CamelCase")).toBe("camelcase");
    expect(slugify("snake_case")).toBe("snake-case");
  });

  it("handles very long input without crashing", () => {
    const long = "a".repeat(1000) + " " + "b".repeat(1000);
    const result = slugify(long);
    // Single space → single dash, so total length is 1000 + 1 + 1000 = 2001
    expect(result.length).toBe(2001);
    expect(result.startsWith("a".repeat(1000))).toBe(true);
    expect(result.endsWith("b".repeat(1000))).toBe(true);
    expect(result.includes("-")).toBe(true);
  });

  it("produces a deterministic output (same input → same output)", () => {
    expect(slugify("Acme & Co.")).toBe(slugify("Acme & Co."));
  });
});

describe("slugify — collision-safety considerations for slug generation", () => {
  // These tests document the collision behavior. The slugify function
  // itself doesn't de-duplicate — call sites (e.g. the signup trigger
  // that creates org slugs) need to handle collisions by retrying with
  // a numeric suffix ("acme", "acme-1", "acme-2", ...).
  it("two distinct inputs that differ only in non-alphanumeric chars collide", () => {
    expect(slugify("acme-co")).toBe("acme-co");
    expect(slugify("acme co")).toBe("acme-co");
    expect(slugify("acme_co")).toBe("acme-co");
    expect(slugify("Acme Co.")).toBe("acme-co");
    // All four inputs produce the same slug — that's the collision space.
  });

  it("two distinct inputs that differ in alphanumeric chars do not collide", () => {
    expect(slugify("acme-co")).not.toBe(slugify("acme-co-2"));
    expect(slugify("acme")).not.toBe(slugify("acmeco"));
  });
});
