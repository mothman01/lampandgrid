/**
 * The single source of truth for this business. The header, footer, contact page,
 * structured data (JSON-LD) and every page read from here, so a phone number or an
 * opening hour is only ever typed once. To set up a new client site, start in this file.
 */

/** Schema.org types this template supports. Pick the most specific one that fits. */
export type SchemaType =
  "LocalBusiness" | "ProfessionalService" | "AutoRepair" | "HVACBusiness" | "BarberShop";

/** Two-letter day codes, as schema.org's openingHours uses them. */
export type Day = "Mo" | "Tu" | "We" | "Th" | "Fr" | "Sa" | "Su";

export interface OpeningHours {
  days: Day[];
  /** 24-hour "HH:MM", in the business's own time zone. */
  opens: string;
  closes: string;
}

export interface Business {
  name: string;
  schemaType: SchemaType;
  /** Canonical origin with no trailing slash. Also used as `site` in astro.config.mjs. */
  url: string;
  /** One sentence for meta descriptions and the JSON-LD description. */
  description: string;
  phone: {
    /** How people read it: "(407) 555-0100". */
    display: string;
    /** For tel: links and JSON-LD: "+14075550100". */
    e164: string;
  };
  email: string;
  /** Online booking page (Cal.com, Calendly, Square), or null if there isn't one. */
  bookingUrl: string | null;
  hours: OpeningHours[];
  /** IANA time zone the hours are in, used for the "open now" badge. */
  timeZone: string;
  /** Cities served. Service-area businesses show these instead of a street address. */
  serviceAreas: string[];
  /** Null for a service-area business that doesn't show a street address. */
  address: {
    street: string;
    city: string;
    region: string;
    postalCode: string;
  } | null;
  social: { label: string; url: string }[];
}

// TODO before launch: the phone number is a placeholder (555-01xx is reserved for
// fiction). Get a business line (Google Voice is free) and put it here; the header's
// tap-to-call button, the footer and the structured data all update from this one place.
export const business: Business = {
  name: "Lamp and Grid",
  schemaType: "ProfessionalService",
  url: "https://lampandgrid.com",
  description:
    "Fast, accessible websites for Orlando small businesses, with published prices. Veteran-owned.",
  phone: { display: "(407) 555-0100", e164: "+14075550100" },
  email: "michaelcogan497@gmail.com",
  // TODO: a Cal.com link for the free 20-minute checkup, e.g. "https://cal.com/lampandgrid/checkup".
  bookingUrl: null,
  // TODO: confirm the hours you want to publish.
  hours: [{ days: ["Mo", "Tu", "We", "Th", "Fr"], opens: "09:00", closes: "17:00" }],
  timeZone: "America/New_York",
  // A service-area business: the cities, never a home address.
  serviceAreas: ["Orlando", "Winter Park", "Kissimmee", "Sanford", "Apopka", "Oviedo"],
  address: null,
  social: [],
};

/**
 * Scores shown in the trust row and footer. They must be real measurements: run
 * PageSpeed Insights (mobile) and Lighthouse after each deploy and type the numbers here.
 * While a value is null, the site simply doesn't mention it.
 */
export const siteScores: { pageSpeedMobile: number | null; lighthouse: number | null } = {
  pageSpeedMobile: null,
  lighthouse: null,
};

/**
 * Header navigation. It lives here rather than in Header.astro so a new site changes
 * its menu without touching component code.
 */
export const navigation: { label: string; href: string }[] = [
  { label: "Services & pricing", href: "/services" },
  { label: "Work", href: "/work" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];
