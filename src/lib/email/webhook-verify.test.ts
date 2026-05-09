import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";

import { isWithinClockSkew, verifySvixSignature } from "./webhook-verify";

const SECRET = "whsec_" + Buffer.from("super-secret-key").toString("base64");

function signedHeaders(rawBody: string, id = "msg_1", timestamp = "1700000000") {
  const key = Buffer.from(SECRET.slice("whsec_".length), "base64");
  const sig = createHmac("sha256", key).update(`${id}.${timestamp}.${rawBody}`).digest("base64");
  return { id, timestamp, signature: `v1,${sig}` };
}

describe("verifySvixSignature", () => {
  const body = '{"type":"email.delivered"}';

  it("accepts a correctly signed body", () => {
    const headers = signedHeaders(body);
    expect(verifySvixSignature(body, SECRET, headers)).toBe(true);
  });

  it("rejects a tampered body", () => {
    const headers = signedHeaders(body);
    expect(verifySvixSignature(body + "x", SECRET, headers)).toBe(false);
  });

  it("rejects a different timestamp than the one signed", () => {
    const headers = signedHeaders(body);
    expect(verifySvixSignature(body, SECRET, { ...headers, timestamp: "9999999999" })).toBe(false);
  });

  it("rejects when the signature header is missing the v1, prefix", () => {
    const headers = signedHeaders(body);
    expect(
      verifySvixSignature(body, SECRET, {
        ...headers,
        signature: headers.signature.replace("v1,", ""),
      }),
    ).toBe(false);
  });

  it("rejects when the secret does not start with whsec_", () => {
    const headers = signedHeaders(body);
    expect(verifySvixSignature(body, "not-a-svix-secret", headers)).toBe(false);
  });

  it("accepts when one of multiple space-separated signatures matches", () => {
    const headers = signedHeaders(body);
    const garbageSig = "v1,deadbeef";
    expect(
      verifySvixSignature(body, SECRET, {
        ...headers,
        signature: `${garbageSig} ${headers.signature}`,
      }),
    ).toBe(true);
  });
});

describe("isWithinClockSkew", () => {
  it("accepts a timestamp within the default 5 minute window", () => {
    const ts = Math.floor(Date.now() / 1000).toString();
    expect(isWithinClockSkew(ts)).toBe(true);
  });

  it("rejects a timestamp older than the window", () => {
    const ts = (Math.floor(Date.now() / 1000) - 6 * 60).toString();
    expect(isWithinClockSkew(ts)).toBe(false);
  });

  it("rejects non-numeric input", () => {
    expect(isWithinClockSkew("not-a-number")).toBe(false);
  });
});
