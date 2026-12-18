// @ts-check
import { defineConfig, envField, fontProviders } from "astro/config";
import tailwindcss from "@tailwindcss/vite";
import { business } from "./src/data/business.ts";

export default defineConfig({
  // Canonical URLs and the sitemap-style absolute links come from business.ts,
  // so the domain is only written in one place.
  site: business.url,

  // Fully static HTML. The only server code is the contact form's Cloudflare Pages
  // Function in /functions, which Cloudflare runs separately from this build.
  output: "static",

  // "about.astro" builds to about.html, which Cloudflare Pages serves at /about.
  // That keeps URLs free of trailing slashes and matches the canonical links.
  build: { format: "file" },
  trailingSlash: "never",

  // Self-hosted fonts: Astro downloads these at build time and serves them from
  // this site, so visitors never connect to a font CDN. Two families at most.
  fonts: [
    {
      provider: fontProviders.fontsource(),
      name: "Bricolage Grotesque",
      cssVariable: "--font-display-face",
      weights: ["700", "800"],
      styles: ["normal"],
      subsets: ["latin"],
      display: "swap",
      fallbacks: ["sans-serif"],
    },
    {
      provider: fontProviders.fontsource(),
      name: "Atkinson Hyperlegible Next",
      cssVariable: "--font-body-face",
      weights: ["400 700"],
      styles: ["normal"],
      subsets: ["latin"],
      display: "swap",
      fallbacks: ["sans-serif"],
    },
  ],

  // Typed environment variables. Only PUBLIC ones reach the browser; the form's
  // secrets live in Cloudflare and are read by the Pages Function, never by Astro.
  env: {
    schema: {
      PUBLIC_TURNSTILE_SITE_KEY: envField.string({
        context: "client",
        access: "public",
        optional: true,
      }),
    },
  },

  vite: {
    plugins: [tailwindcss()],
  },
});
