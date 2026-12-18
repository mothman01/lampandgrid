// @ts-check
import { defineConfig, globalIgnores } from "eslint/config";
import js from "@eslint/js";
import tseslint from "typescript-eslint";
import astro from "eslint-plugin-astro";

export default defineConfig(
  globalIgnores(["dist/", ".astro/", "node_modules/", ".wrangler/"]),

  js.configs.recommended,

  // "strict" rather than "recommended": these sites take form input, so we'd rather
  // the linter complain about loose types than let an unchecked value slip through.
  tseslint.configs.strict,

  // Parses .astro files, including their <script> tags.
  astro.configs.recommended,
);
