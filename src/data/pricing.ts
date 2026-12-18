/**
 * Lamp and Grid's published prices. The pricing page, the home page's care-plan teaser
 * and the FAQ all read from here, so a price only ever changes in one place.
 * Keep ~/repos/Resume/freelance_profile.md in step with this file.
 */

export interface BuildTier {
  name: string;
  /** Who it's for, in one short line. */
  bestFor: string;
  includes: string[];
  price: string;
}

export const buildTiers: BuildTier[] = [
  {
    name: "Spark",
    bestFor: "Getting a new or solo business online",
    includes: [
      "1 to 3 pages, built for phones first",
      "Contact form",
      "Google Business Profile setup",
      "Basic search setup and analytics",
    ],
    price: "$900 to $1,200",
  },
  {
    name: "Lamp",
    bestFor: "An established business that needs a proper site",
    includes: [
      "5 pages with a custom design",
      "Local search setup for your service area",
      "Accessibility and speed pass",
      "2 rounds of revisions",
    ],
    price: "$1,800 to $2,500",
  },
  {
    name: "Grid",
    bestFor: "Businesses that book, quote and review online",
    includes: [
      "8 to 10 pages",
      "Online booking and customer reviews",
      "Blog",
      "Tracking for calls and form requests",
      "3 rounds of revisions",
    ],
    price: "$3,000 to $4,500",
  },
  {
    name: "Storefront",
    bestFor: "Selling products online",
    includes: ["Shopify, on your own account", "Up to 25 products", "Payments and shipping setup"],
    price: "$2,500 to $4,000",
  },
  {
    name: "Custom app",
    bestFor: "Admin panels, waivers, portals and other custom tools",
    includes: ["Paid discovery ($400, credited to the project)", "Then a fixed bid for each phase"],
    price: "From $5,000",
  },
  {
    name: "Hourly",
    bestFor: "Fixes, small features and moving an existing site",
    includes: ["Billed by the hour", "1-hour minimum"],
    price: "$45 an hour",
  },
];

export interface CarePlan {
  name: string;
  includes: string[];
  /** Whole dollars per month. */
  monthly: number;
}

export const carePlans: CarePlan[] = [
  {
    name: "Keep the Lights On",
    includes: [
      "Hosting and SSL certificate",
      "Uptime monitoring and backups",
      "Software updates",
      "Domain renewal tracking",
    ],
    monthly: 49,
  },
  {
    name: "Standard",
    includes: [
      "Everything in Keep the Lights On",
      "30 minutes of edits a month",
      "A monthly Google Business Profile post",
      "Quarterly report",
    ],
    monthly: 99,
  },
  {
    name: "Growth",
    includes: [
      "Everything in Standard",
      "2 hours of edits a month",
      "Automatic review requests to your customers",
      "Monthly report",
    ],
    monthly: 179,
  },
];

/**
 * Founding Client offer, for the first 3 clients.
 *
 * Deliberately NOT "in exchange for a Google review": Google's rules forbid offering
 * discounts for reviews, and the FTC treats paid-for reviews as deceptive. A testimonial
 * is fine as long as the site says the client got a founding discount (see work.astro).
 */
export const foundingOffer = {
  spotsTotal: 3,
  discountPercent: 30,
  terms: [
    "A testimonial in your own words, shown with a note that you were a founding client",
    "Permission to feature your project as a case study",
    "A 12-month care plan",
  ],
};

/** The "How we work" terms, shown on the pricing page. */
export const workingTerms: { title: string; detail: string }[] = [
  { title: "50% to book, 50% before launch", detail: "No surprise invoices in between." },
  {
    title: "You own it",
    detail: "Your domain and your site are yours, registered and kept in your name.",
  },
  {
    title: "Revisions included",
    detail: "Two rounds of changes come with the build; anything extra is quoted in writing first.",
  },
  {
    title: "Honest about tools",
    detail: "AI-assisted tools may be used for drafts. A person reviews and tests everything.",
  },
];
