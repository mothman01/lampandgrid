/**
 * Tests for the contact form handler, run with Node's built-in test runner
 * (npm test). No extra packages: Node 22 runs TypeScript files directly.
 *
 * The handler talks to two outside services (Turnstile and Resend). Here `fetch` is
 * replaced with a fake, so the tests never touch the network and can make those
 * services succeed or fail on demand.
 */
import { afterEach, beforeEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import { onRequestPost } from "../functions/api/contact.ts";

const SITE = "https://example.com";

const goodEnv = {
  TURNSTILE_SECRET_KEY: "test-secret",
  RESEND_API_KEY: "test-key",
  CONTACT_TO_EMAIL: "owner@example.com",
  CONTACT_FROM_EMAIL: "Website form <form@example.com>",
};

const validFields = {
  name: "Jane Doe",
  email: "jane@example.com",
  phone: "(407) 555-0123",
  message: "I need a quote for a new website.",
  "cf-turnstile-response": "token-from-widget",
};

type Call = { url: string; body: unknown };
let calls: Call[] = [];
let turnstilePasses = true;
let resendStatus = 200;
const realFetch = globalThis.fetch;

beforeEach(() => {
  calls = [];
  turnstilePasses = true;
  resendStatus = 200;
  globalThis.fetch = (async (input: string | URL | Request, init?: RequestInit) => {
    const url = String(input);
    const body =
      init?.body instanceof FormData
        ? Object.fromEntries(init.body)
        : JSON.parse(String(init?.body ?? "null"));
    calls.push({ url, body });
    if (url.includes("turnstile")) return Response.json({ success: turnstilePasses });
    if (url.includes("resend")) return new Response("{}", { status: resendStatus });
    throw new Error(`Unexpected fetch to ${url}`);
  }) as typeof fetch;
});

afterEach(() => {
  globalThis.fetch = realFetch;
});

function post(fields: Record<string, string>, options: { json?: boolean; origin?: string } = {}) {
  const body = new FormData();
  for (const [key, value] of Object.entries(fields)) body.append(key, value);
  const headers: Record<string, string> = {
    Origin: options.origin ?? SITE,
    Referer: `${SITE}/contact`,
  };
  if (options.json) headers.Accept = "application/json";
  return new Request(`${SITE}/api/contact`, { method: "POST", body, headers });
}

// The handler only reads `request` and `env`; the rest of Cloudflare's context isn't needed.
async function run(request: Request, env: Record<string, string> = goodEnv) {
  const context = { request, env } as unknown as Parameters<typeof onRequestPost>[0];
  return onRequestPost(context);
}

describe("contact form handler", () => {
  it("sends a valid message and answers ok", async () => {
    const response = await run(post(validFields, { json: true }));
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { ok: true });

    const email = calls.find((call) => call.url.includes("resend"))?.body as Record<
      string,
      unknown
    >;
    assert.equal(email.reply_to, "jane@example.com");
    assert.deepEqual(email.to, ["owner@example.com"]);
    assert.match(String(email.text), /I need a quote/);
    assert.equal(email.html, undefined, "the email must be plain text only");
  });

  it("redirects to /thanks without JavaScript", async () => {
    const response = await run(post(validFields));
    assert.equal(response.status, 303);
    assert.equal(response.headers.get("Location"), `${SITE}/thanks`);
  });

  it("rejects an empty form with a message for each field", async () => {
    const response = await run(post({}, { json: true }));
    assert.equal(response.status, 400);
    const result = (await response.json()) as { errors: Record<string, string> };
    assert.ok(result.errors.name && result.errors.email && result.errors.message);
    assert.equal(calls.length, 0, "nothing is sent when validation fails");
  });

  it("rejects a bad email address", async () => {
    const response = await run(post({ ...validFields, email: "not-an-email" }, { json: true }));
    const result = (await response.json()) as { errors: Record<string, string> };
    assert.match(result.errors.email ?? "", /valid email/);
  });

  it("rejects a message over the length limit", async () => {
    const response = await run(post({ ...validFields, message: "x".repeat(2001) }, { json: true }));
    assert.equal(response.status, 400);
  });

  it("quietly drops a bot that fills in the honeypot", async () => {
    const response = await run(
      post({ ...validFields, company_website: "spam.example" }, { json: true }),
    );
    assert.deepEqual(await response.json(), { ok: true });
    assert.equal(calls.length, 0, "a bot's message is never sent");
  });

  it("refuses posts from another website", async () => {
    const response = await run(post(validFields, { json: true, origin: "https://evil.example" }));
    assert.equal(response.status, 403);
    assert.equal(calls.length, 0);
  });

  it("refuses when the spam check fails", async () => {
    turnstilePasses = false;
    const response = await run(post(validFields, { json: true }));
    assert.equal(response.status, 400);
    assert.ok(
      !calls.some((call) => call.url.includes("resend")),
      "no email without a passed check",
    );
  });

  it("shows a generic message, not details, when sending fails", async () => {
    resendStatus = 500;
    const response = await run(post(validFields, { json: true }));
    assert.equal(response.status, 502);
    const result = (await response.json()) as { errors: Record<string, string> };
    assert.match(result.errors.form ?? "", /couldn't be sent/);
    assert.doesNotMatch(result.errors.form ?? "", /resend|500|api/i);
  });

  it("fails safely when the server isn't configured", async () => {
    const response = await run(post(validFields, { json: true }), {});
    assert.equal(response.status, 500);
    assert.equal(calls.length, 0);
  });

  it("escapes HTML on the no-JavaScript error page", async () => {
    const response = await run(post({ ...validFields, email: "<script>alert(1)</script>" }));
    assert.equal(response.status, 400);
    const html = await response.text();
    assert.doesNotMatch(html, /<script>alert/);
    assert.match(html, /Please check the form/);
  });
});
