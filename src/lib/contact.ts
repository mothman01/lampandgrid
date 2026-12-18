/**
 * The contact form's rules, shared by the form (for maxlength and hints) and the server
 * handler in functions/api/contact.ts (which enforces them). Writing them once means the
 * browser and the server can never disagree about what's allowed.
 *
 * The browser's own validation is only a convenience for visitors: anyone can skip it,
 * so the server always re-checks everything with this schema.
 */
import { z } from "zod";

export const limits = {
  name: 100,
  email: 254, // the longest address the email standard allows
  phone: 30,
  messageMin: 10,
  message: 2000,
} as const;

/** Hidden "trap" field. People never see it; simple spam bots fill in every field. */
export const HONEYPOT_FIELD = "company_website";

/** The field Cloudflare Turnstile adds to the form with its proof-of-human token. */
export const TURNSTILE_FIELD = "cf-turnstile-response";

// Messages tell the visitor what to fix, in plain words, and never mention internals.
export const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Enter your name.")
    .max(limits.name, `Keep your name under ${limits.name} characters.`),
  email: z
    .string()
    .trim()
    .max(limits.email, "That email address is too long.")
    // Trim first, then check the format: a stray space from copy-paste shouldn't fail.
    .pipe(z.email("Enter a valid email address, like name@example.com.")),
  phone: z
    .string()
    .trim()
    .max(limits.phone, "That phone number is too long.")
    .regex(/^[0-9+().\-\s]*$/, "Use only numbers, spaces, and + ( ) - in the phone number.")
    .optional(),
  message: z
    .string()
    .trim()
    .min(
      limits.messageMin,
      `Tell us a little more about what you need (at least ${limits.messageMin} characters).`,
    )
    .max(limits.message, `Keep your message under ${limits.message} characters.`),
  [TURNSTILE_FIELD]: z.string().min(1, "Please complete the spam check above the Send button."),
});

export type ContactMessage = z.infer<typeof contactSchema>;

/** Field name -> first error message, the shape the form's script expects. */
export type FieldErrors = Partial<Record<keyof ContactMessage | "form", string>>;

export function toFieldErrors(error: z.ZodError): FieldErrors {
  const errors: FieldErrors = {};
  for (const issue of error.issues) {
    const field = String(issue.path[0] ?? "form") as keyof FieldErrors;
    // Keep only the first problem per field; one clear instruction beats a list.
    errors[field] ??= issue.message;
  }
  return errors;
}
