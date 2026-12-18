# lampandgrid.com

The website for Lamp and Grid, Michael Cogan's web design business in Orlando. It's built
from the [Lamp and Grid starter](https://github.com/mothman01/lampandgrid-starter) (Astro,
Tailwind CSS, Cloudflare Pages), so it works the same way as every client site.

## What's where

| Path                            | What it is                                                                     |
| ------------------------------- | ------------------------------------------------------------------------------ |
| `src/data/business.ts`          | **Start here.** Name, phone, email, booking link, hours, cities, menu, scores. |
| `src/data/pricing.ts`           | Every published price: build tiers, care plans, founding offer, terms.         |
| `src/data/work.ts`              | Client projects (and, later, concept sites) for the home and Work pages.       |
| `src/data/faq.ts`               | Questions and answers; prices in answers come from `pricing.ts`.               |
| `src/styles/global.css`         | Design tokens: charcoal, bone and amber, the grid background, fonts.           |
| `src/components/HeroGrid.astro` | The home page's Orlando-area grid with the lit square.                         |
| `src/pages/`                    | Home, services, work, about, contact, accessibility, privacy, thanks, 404.     |
| `functions/api/contact.ts`      | The contact form handler (a Cloudflare Pages Function).                        |

## Before launch

These are placeholders or need accounts only Michael can create:

1. **Phone number** in `business.ts` is a fictional 555 number. Use a real business line.
2. **Booking link** (`bookingUrl` in `business.ts`): a Cal.com event for the 20-minute
   checkup. Once set, the contact page shows the scheduler, and the privacy and
   accessibility pages mention it automatically.
3. **Photo** on the About page: a photo of Michael alone (see the TODO in `about.astro`).
4. **Cloudflare Pages, Turnstile and Resend**: see "Deploy to Cloudflare Pages" below.
5. **Scores**: after the first deploy, run PageSpeed Insights (mobile) and Lighthouse and
   type the numbers into `siteScores` in `business.ts`. Until then the site doesn't show any.

## Content rules

- Prices live only in `pricing.ts`. When they change, update
  `~/repos/Resume/freelance_profile.md` too.
- Testimonials stay hidden until a real client writes one. Never placeholder reviews here.
- Founding-client testimonials must say the client got the founding discount.
- Never offer anything in exchange for a Google review (Google's rules and the FTC's both
  forbid it).
- Client screenshots only with the owner's permission. Concept sites are always labeled
  "Concept site for a fictional business".

## Run it on your computer

Needs Node 22.23 or newer (`nvm use` picks the version in `.nvmrc`).

```bash
npm install
cp .env.example .env
npm run dev
```

Then open http://localhost:4321. The dev server shows the pages; the contact form's server
code only runs on Cloudflare (see "Test the form" below).

| Command          | What it does                               |
| ---------------- | ------------------------------------------ |
| `npm run dev`    | Local preview that reloads as you edit     |
| `npm run build`  | Builds the finished site into `dist/`      |
| `npm run check`  | Type-checks the pages and the form handler |
| `npm run lint`   | Finds likely bugs (ESLint)                 |
| `npm test`       | Runs the form handler tests                |
| `npm run format` | Formats every file (Prettier)              |

GitHub runs lint, format check, type checks, tests and the build on every push
(`.github/workflows/ci.yml`).

## Environment variables

| Name                        | Where it's set                                  | What it's for                                                             |
| --------------------------- | ----------------------------------------------- | ------------------------------------------------------------------------- |
| `PUBLIC_TURNSTILE_SITE_KEY` | `.env` locally; Cloudflare Pages build variable | The spam-check widget. Public on purpose.                                 |
| `TURNSTILE_SECRET_KEY`      | Cloudflare Pages **secret**                     | Lets the server verify the spam check.                                    |
| `RESEND_API_KEY`            | Cloudflare Pages **secret**                     | Sends the form's notification email through [Resend](https://resend.com). |
| `CONTACT_TO_EMAIL`          | Cloudflare Pages variable                       | Where form messages go.                                                   |
| `CONTACT_FROM_EMAIL`        | Cloudflare Pages variable                       | Sender, on a domain verified in Resend.                                   |

Only variables starting with `PUBLIC_` ever reach the browser, so a secret must never start
with `PUBLIC_`. Never commit `.env`; it's in `.gitignore`.

## Deploy to Cloudflare Pages

1. In the Cloudflare dashboard: **Workers & Pages → Create → Pages → Connect to Git**, and
   pick this site's repository.
2. Build command `npm run build`, output directory `dist`.
3. Under **Settings → Variables and Secrets**, add the variables above.
4. Create a Turnstile widget (**Turnstile → Add widget**) for the site's domain to get its two keys.
5. In Resend, verify the sending domain (it gives you DNS records to add in Cloudflare).
6. Under **Custom domains**, add the client's domain. Cloudflare creates the DNS record.

Every push to `main` deploys; other branches get preview URLs.

## Test the form

`npm test` checks the handler's rules without the network. To try the real thing, deploy a
preview branch and send a message: try an empty form, a bad email and a long message, and
confirm each is refused with a clear message.

Without JavaScript the form still posts and redirects to `/thanks`, but Turnstile's spam
check needs JavaScript, so those visitors see the email address and phone number instead.

## Change the business info

Edit `src/data/business.ts`. The header, footer, contact details and the structured data
Google reads all update from it. Then check the structured data with Google's
[Rich Results Test](https://search.google.com/test/rich-results).

## Phase 2: client editing

Letting clients edit their own content (Keystatic or Decap CMS) is planned but not built yet.
