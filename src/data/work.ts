/**
 * Projects shown on the home page and the Work page.
 *
 * Rules (see the README):
 * - Client projects describe real work only. No screenshots until the owner says yes.
 * - Demo sites are labeled as concepts for fictional businesses, every time they appear.
 */

export interface Project {
  name: string;
  /** "client" is paid work for a real business; "concept" is a demo for a made-up one. */
  kind: "client" | "concept";
  /** What kind of business, in a few words. */
  trade: string;
  problem: string;
  built: string[];
  result: string;
  url?: string;
  /** Link text for url, saying where it goes. */
  urlLabel?: string;
  note?: string;
}

export const projects: Project[] = [
  {
    name: "Front Line Refinement",
    kind: "client",
    trade: "Firearms coaching in Orlando",
    problem:
      "The owner needed a professional website, a way for clients to book sessions and sign liability waivers, and to update it all without calling a developer.",
    built: [
      "A full business website with a private admin panel",
      "Online liability waivers, so there's no paper to chase",
      "A booking calendar that blocks double-bookings",
      "Secure logins and protection against common attacks",
      "Hosting and setup, handled end to end",
    ],
    result:
      "The owner updates the site on their own, and clients sign waivers online instead of on paper.",
    url: "https://frontlinerefinement.com/",
    urlLabel: "Visit frontlinerefinement.com",
  },
  {
    name: "Mona's 3D Prints",
    kind: "client",
    trade: "3D printing shop",
    problem:
      "The shop wanted one place where customers could browse every product by type, then buy through the Etsy store they already use.",
    built: [
      "A searchable product catalog, organized by type",
      "Each product linked straight to its Etsy listing",
      "A database behind it so new products are easy to add",
    ],
    result:
      "Customers see the whole product line in one place, and buying still happens through the shop's Etsy checkout.",
    url: "https://threed-printing-website-ej38.onrender.com/",
    urlLabel: "View the catalog",
    note: "It runs on free hosting, so the first visit can take up to a minute to load.",
  },
];
