/**
 * Questions answered on the home and pricing pages. Prices are read from pricing.ts,
 * so an answer can never quote an old price.
 */
import { buildTiers, carePlans } from "./pricing.ts";

const lowest = buildTiers[0]?.price ?? "";
const cheapestCare = Math.min(...carePlans.map((plan) => plan.monthly));

export const faq: { question: string; answer: string }[] = [
  {
    question: "How much does a website cost?",
    answer: `A simple site starts at ${lowest}, and a larger one with booking and reviews runs up to $4,500. Every price is on the pricing page, and you get a written quote before any work starts.`,
  },
  {
    question: "How long does it take?",
    answer:
      "A small site usually takes two to four weeks from the first call to launch. Most of that time is waiting on photos, text and feedback, so having those ready makes it faster.",
  },
  {
    question: "Do I own my website?",
    answer:
      "Yes. Your domain is registered in your name and the site is yours. If you ever leave, you take everything with you.",
  },
  {
    question: "Do I have to pay every month?",
    answer: `No. Care plans start at $${cheapestCare} a month and cover hosting, updates and backups, but they're optional. You can host the site yourself and pay by the hour for changes instead.`,
  },
  {
    question: "Will my business show up on Google Maps?",
    answer:
      "Your map listing comes from your Google Business Profile, not your website. Every build includes setting that profile up or cleaning it up and linking it to your site, which is what Google looks at for local results. Nobody can honestly promise a ranking, and I won't.",
  },
  {
    question: "Do you use AI?",
    answer:
      "AI-assisted tools may help with first drafts. I review, edit and test everything myself, and you're always talking to me.",
  },
];
