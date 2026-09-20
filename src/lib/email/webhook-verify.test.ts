import { describe, expect, it } from "vitest";

import { isWithinClockSkew, verifySvixSignature } from "./webhook-verify";

describe("verifySvixSignature — happy path", () => {
  // The standard Svix test vector: whsec_ base64-encoded secret, signed
  // payload "msg_id.timestamp.body", HMAC-SHA256, base64-encoded.
  // Reference: https://docs.svix.com/receiving/verifying-payloads/how
  it("verifies a valid Svix signature", () => {
    const secret = "whsec_" + Buffer.from("super-secret").toString("base64");
    const body = '{"email":"x@y.com"}';
    // Compute the expected signature
    const { createHmac } = require("node:crypto") as typeof import("node:crypto");
    const key = Buffer.from("super-secret", "utf8");
    const expected = createHmac("sha256", key)
      .update(`msg_123.1700000000.${body}`)
      .digest("base64");
    const ok = verifySvixSignature(body, secret, {
      id: "msg_123",
      timestamp: "1700000000",
      signature: `v1,${expected}`,
    });
    expect(ok).toBe(true);
  });

  it("verifies when signature header has multiple space-separated sigs", () => {
    const secret = "whsec_" + Buffer.from("k").toString("base64");
    const body = "{}";
    const { createHmac } = require("node:crypto") as typeof import("node:crypto");
    const key = Buffer.from("k", "utf8");
    const expected = createHmac("sha256", key).update(`msg_1.1.${body}`).digest("base64");
    const ok = verifySvixSignature(body, secret, {
      id: "msg_1",
      timestamp: "1",
      signature: `v1,oldgarbage v1,${expected} v1,moreoldgarbage`,
    });
    expect(ok).toBe(true);
  });
});

describe("verifySvixSignature — rejection cases", () => {
  it("rejects when secret does not start with whsec_", () => {
    const ok = verifySvixSignature("body", "notwhsec_abc", {
      id: "msg_1",
      timestamp: "1",
      signature: "v1,sig",
    });
    expect(ok).toBe(false);
  });

  it("rejects when secret is empty", () => {
    const ok = verifySvixSignature("body", "", {
      id: "msg_1",
      timestamp: "1",
      signature: "v1,sig",
    });
    expect(ok).toBe(false);
  });

  it("rejects when signature header is empty", () => {
    const ok = verifySvixSignature("body", "whsec_" + Buffer.from("k").toString("base64"), {
      id: "msg_1",
      timestamp: "1",
      signature: "",
    });
    expect(ok).toBe(false);
  });

  it("rejects when timestamp is wrong (signature computed against different ts)", () => {
    const secret = "whsec_" + Buffer.from("k").toString("base64");
    const body = "{}";
    const { createHmac } = require("node:crypto") as typeof import("node:crypto");
    const key = Buffer.from("k", "utf8");
    // Sign with timestamp 999 but verify with timestamp 1
    const sig = createHmac("sha256", key).update(`msg_1.999.${body}`).digest("base64");
    const ok = verifySvixSignature(body, secret, {
      id: "msg_1",
      timestamp: "1",
      signature: `v1,${sig}`,
    });
    expect(ok).toBe(false);
  });

  it("rejects when body has been tampered with", () => {
    const secret = "whsec_" + Buffer.from("k").toString("base64");
    const { createHmac } = require("node:crypto") as typeof import("node:crypto");
    const key = Buffer.from("k", "utf8");
    const sig = createHmac("sha256", key).update(`msg_1.1.{"original":"body"}`).digest("base64");
    // Try to verify against a different body
    const ok = verifySvixSignature('{"tampered":"body"}', secret, {
      id: "msg_1",
      timestamp: "1",
      signature: `v1,${sig}`,
    });
    expect(ok).toBe(false);
  });

  it("rejects when id has been changed (signature includes the id)", () => {
    const secret = "whsec_" + Buffer.from("k").toString("base64");
    const { createHmac } = require("node:crypto") as typeof import("node:crypto");
    const key = Buffer.from("k", "utf8");
    const sig = createHmac("sha256", key).update(`msg_original.1.{}`).digest("base64");
    const ok = verifySvixSignature("{}", secret, {
      id: "msg_tampered",
      timestamp: "1",
      signature: `v1,${sig}`,
    });
    expect(ok).toBe(false);
  });

  it("rejects when secret has been changed (different key produces different sig)", () => {
    const body = "{}";
    const { createHmac } = require("node:crypto") as typeof import("node:crypto");
    const sig = createHmac("sha256", Buffer.from("original-key"))
      .update(`msg_1.1.${body}`)
      .digest("base64");
    const ok = verifySvixSignature(
      body,
      "whsec_" + Buffer.from("attacker-key").toString("base64"),
      {
        id: "msg_1",
        timestamp: "1",
        signature: `v1,${sig}`,
      },
    );
    expect(ok).toBe(false);
  });

  it("rejects malformed signature header (no v1, prefix)", () => {
    const ok = verifySvixSignature("body", "whsec_" + Buffer.from("k").toString("base64"), {
      id: "msg_1",
      timestamp: "1",
      signature: "noschemeprefix",
    });
    expect(ok).toBe(false);
  });

  it("rejects when the signature candidate is a different length (no timing-safe false positive)", () => {
    // Even with the right prefix, a wrong-length sig must fail.
    const ok = verifySvixSignature("body", "whsec_" + Buffer.from("k").toString("base64"), {
      id: "msg_1",
      timestamp: "1",
      signature: "v1,tooshort",
    });
    expect(ok).toBe(false);
  });
});

describe("isWithinClockSkew — replay protection", () => {
  it("returns true for a current timestamp", () => {
    const nowSec = Math.floor(Date.now() / 1000);
    expect(isWithinClockSkew(String(nowSec), 300)).toBe(true);
  });

  it("returns true for a timestamp 4 minutes in the past", () => {
    const nowSec = Math.floor(Date.now() / 1000) - 240;
    expect(isWithinClockSkew(String(nowSec), 300)).toBe(true);
  });

  it("returns false for a timestamp 6 minutes in the past (outside window)", () => {
    const nowSec = Math.floor(Date.now() / 1000) - 360;
    expect(isWithinClockSkew(String(nowSec), 300)).toBe(false);
  });

  it("returns false for a far-future timestamp (also outside window)", () => {
    const futureSec = Math.floor(Date.now() / 1000) + 10_000_000;
    expect(isWithinClockSkew(String(futureSec), 300)).toBe(false);
  });

  it("returns false for non-numeric timestamps (rejects NaN from Date.parse)", () => {
    expect(isWithinClockSkew("not-a-number", 300)).toBe(false);
    expect(isWithinClockSkew("", 300)).toBe(false);
  });

  it("accepts a custom window (e.g. 5 sec for high-security endpoints)", () => {
    const nowSec = Math.floor(Date.now() / 1000) - 3;
    expect(isWithinClockSkew(String(nowSec), 5)).toBe(true);
    expect(isWithinClockSkew(String(nowSec), 2)).toBe(false);
  });
});
