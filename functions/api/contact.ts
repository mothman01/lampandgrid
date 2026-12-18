/**
 * Contact form handler: a Cloudflare Pages Function, served at POST /api/contact.
 *
 * Every visitor-supplied value is untrusted until the schema has checked it. The order:
 *   1. reject oversized or cross-site posts
 *   2. honeypot filled in? a bot: pretend it worked, send nothing
 *   3. validate every field on the server (zod)
 *   4. verify the Turnstile token with Cloudflare (proves a human sent it)
 *   5. email the message to the business (Resend), as plain text
 *   6. answer: JSON for the enhanced form, a redirect or an error page without JavaScript
 *
 * Secrets (API keys) come from `env`, set in the Cloudflare dashboard. They never
 * appear in the site's HTML or JavaScript.
 */
import { business } from "../../src/data/business.ts";
import {
  contactSchema,
  HONEYPOT_FIELD,
  toFieldErrors,
  type ContactMessage,
  type FieldErrors,
} from "../../src/lib/contact.ts";

interface Env {
  TURNSTILE_SECRET_KEY?: string;
  RESEND_API_KEY?: string;
  CONTACT_TO_EMAIL?: string;
  CONTACT_FROM_EMAIL?: string;
}

// Far more than a real message needs (2,000 characters plus a few short fields).
const MAX_BODY_BYTES = 32 * 1024;

// Shown when something breaks on our side. It never says what broke: that goes to the logs.
const GENERIC_FAILURE = `Sorry, your message couldn't be sent right now. Please email ${business.email} or call ${business.phone.display}.`;

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const reply: Reply = {
    wantsJson: request.headers.get("Accept")?.includes("application/json") ?? false,
    backUrl: sameSiteReferer(request),
  };

  // 1. Only accept posts from this site's own pages, and only reasonably sized ones.
  const origin = request.headers.get("Origin");
  if (origin && origin !== new URL(request.url).origin) {
    return failure({ form: "This form can only be sent from our website." }, 403, reply);
  }
  if (Number(request.headers.get("Content-Length") ?? 0) > MAX_BODY_BYTES) {
    return failure({ form: "That message is too long to send." }, 413, reply);
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return failure({ form: "We couldn't read that form. Please try again." }, 400, reply);
  }

  // 2. Honeypot. Answering "success" gives a bot no reason to try again differently.
  if (String(form.get(HONEYPOT_FIELD) ?? "") !== "") {
    return success(request, reply);
  }

  // 3. Validate. Only string fields are kept, so a file upload can't sneak through.
  const fields: Record<string, string> = {};
  for (const [key, value] of form.entries()) {
    if (typeof value === "string") fields[key] = value;
  }
  const parsed = contactSchema.safeParse(fields);
  if (!parsed.success) {
    return failure(toFieldErrors(parsed.error), 400, reply);
  }

  // A missing secret is our mistake, not the visitor's: log it, show the generic message.
  const { TURNSTILE_SECRET_KEY, RESEND_API_KEY, CONTACT_TO_EMAIL, CONTACT_FROM_EMAIL } = env;
  if (!TURNSTILE_SECRET_KEY || !RESEND_API_KEY || !CONTACT_TO_EMAIL || !CONTACT_FROM_EMAIL) {
    console.error("Contact form is missing one or more environment variables.");
    return failure({ form: GENERIC_FAILURE }, 500, reply);
  }

  // 4. Turnstile.
  const ip = request.headers.get("CF-Connecting-IP");
  const human = await verifyTurnstile(
    parsed.data["cf-turnstile-response"],
    TURNSTILE_SECRET_KEY,
    ip,
  );
  if (!human) {
    return failure(
      { "cf-turnstile-response": "The spam check didn't go through. Please try it again." },
      400,
      reply,
    );
  }

  // 5. Send.
  const sent = await sendEmail(parsed.data, {
    apiKey: RESEND_API_KEY,
    to: CONTACT_TO_EMAIL,
    from: CONTACT_FROM_EMAIL,
  });
  if (!sent) {
    return failure({ form: GENERIC_FAILURE }, 502, reply);
  }

  // 6. Done.
  return success(request, reply);
};

async function verifyTurnstile(token: string, secret: string, ip: string | null): Promise<boolean> {
  const body = new FormData();
  body.append("secret", secret);
  body.append("response", token);
  if (ip) body.append("remoteip", ip);

  try {
    const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body,
    });
    const result = (await response.json()) as { success?: boolean };
    return result.success === true;
  } catch (error) {
    console.error("Turnstile verification failed:", error);
    return false;
  }
}

async function sendEmail(
  message: ContactMessage,
  config: { apiKey: string; to: string; from: string },
): Promise<boolean> {
  // Line breaks in a subject line can be abused to add email headers; flatten them.
  const subject = `Website message from ${message.name}`.replace(/[\r\n]+/g, " ");
  // Plain text only: nothing the visitor typed is ever treated as HTML.
  const text = [
    `Name: ${message.name}`,
    `Email: ${message.email}`,
    `Phone: ${message.phone || "(not given)"}`,
    "",
    message.message,
  ].join("\n");

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${config.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: config.from,
        to: [config.to],
        // Replying to the notification email goes straight to the visitor.
        reply_to: message.email,
        subject,
        text,
      }),
    });
    if (!response.ok) {
      console.error("Resend returned an error status:", response.status, await response.text());
      return false;
    }
    return true;
  } catch (error) {
    console.error("Sending email failed:", error);
    return false;
  }
}

/** How to answer: JSON for the enhanced form, HTML for a plain form post. */
interface Reply {
  wantsJson: boolean;
  /** The page the form was on, for the "go back" link. Only ever one of our own URLs. */
  backUrl: string;
}

function sameSiteReferer(request: Request): string {
  const referer = request.headers.get("Referer");
  const site = new URL(request.url).origin;
  try {
    if (referer && new URL(referer).origin === site) return referer;
  } catch {
    // Not a valid URL: fall through to the home page.
  }
  return `${site}/`;
}

function success(request: Request, reply: Reply): Response {
  if (reply.wantsJson) return Response.json({ ok: true });
  // 303 tells the browser to load /thanks with GET, so a refresh won't resend the form.
  return Response.redirect(new URL("/thanks", request.url).href, 303);
}

function failure(errors: FieldErrors, status: number, reply: Reply): Response {
  if (reply.wantsJson) return Response.json({ ok: false, errors }, { status });

  // Without JavaScript, explain what to fix on a small page. The browser's Back button
  // returns to the form with what the visitor typed still filled in.
  const items = Object.values(errors)
    .map((message) => `<li>${escapeHtml(message)}</li>`)
    .join("");
  const html = `<!doctype html>
<html lang="en-US">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Please check the form | ${escapeHtml(business.name)}</title>
<style>body{font:1.125rem/1.6 system-ui,sans-serif;max-width:40rem;margin:3rem auto;padding:0 1.25rem;color:#15171c}a{color:#1d5bb8}</style>
</head>
<body>
<main>
<h1>Please check the form</h1>
<ul>${items}</ul>
<p>Use your browser's Back button to return to the form with what you typed still filled in, or <a href="${escapeHtml(reply.backUrl)}">go back to the page you were on</a>.</p>
<p>You can also email <a href="mailto:${escapeHtml(business.email)}">${escapeHtml(business.email)}</a>.</p>
</main>
</body>
</html>`;
  return new Response(html, { status, headers: { "Content-Type": "text/html; charset=utf-8" } });
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
