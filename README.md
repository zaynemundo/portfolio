# Zayne Mundo — Portfolio

The source for [zaynemundo.com](https://www.zaynemundo.com): my portfolio site, plus the private admin I use to run it and my freelance work.

I'm a graphic designer and web developer in the UAE. I design brand visuals, 2D illustration, mockups, and campaigns, and I build the websites behind them. I designed and built everything here: the public site, the case study system, the admin, and the freelance tools.

## The public site

- **Folio** (`/`, `/about`, `/playground`, `/work/*`, `/insights/*`): a light/dark split-screen portfolio in `public/folio.html`, recreating the presentation language of [quynh.moe](https://quynh.moe/) with Zayne's own name, projects, copy, portrait and imagery. It has a live Dubai orbit clock, a full-bleed project reel driven by wheel/keyboard/swipe, an About page with a working CV and links, an 11-image Playground with lightbox, and case studies for Zayne's projects. The theme follows local day/night hours (manual invert lasts until the next 06:00 / 18:00 boundary). The Sound control plays *Theme of ONE PUNCH MAN ～Ballad Ver.～* on loop, starting only after a visitor clicks or taps it.
- **Legacy work views** (`/projects`, `/projects/:slug`): the original Next case-study pages, still available with their story sections, galleries and 360° vehicle viewers.
- **Insights** (`/insights`): articles on design, creative strategy, and building for the web. They sit inside the folio and read published posts from `/api/insights`, so the admin stays the source of truth. Old `/blog` links redirect here.
- **Built for speed and access:** pictures are served as small WebP copies and load only as they come near the screen; the folio and admin layouts are responsive from 320 px, keyboard operable, and respect reduced-motion settings.

## The admin

A private, signed-in area for everything behind the site:

- **Website:** the homepage, About (profile, experience, education and skills), case studies, articles, and page settings, with uploads for pictures, video, the CV and the portfolio PDF.
- **Leads:** contact-form enquiries on a board you can drag between stages, with lost leads kept in an archive.
- **Freelance:** clients, contacts, jobs with tasks, documents with share links, income and expenses, quotes and invoices (one-off, hourly or monthly repeating).
- **Analytics:** page views, visitors, sources, countries and top pages. Visits from the signed-in owner and from automated browsers aren't counted.

## Built with

- [Next.js 16](https://nextjs.org) (App Router), React 19, TypeScript
- [Tailwind CSS 4](https://tailwindcss.com)
- [Prisma 7](https://www.prisma.io) on [Neon](https://neon.tech) Postgres
- [Vercel](https://vercel.com) for hosting, Blob storage for uploads, and a daily cron for repeating invoices
- [Resend](https://resend.com) for contact-form email
- [Tiptap](https://tiptap.dev) for the article editor, and [Lucide](https://lucide.dev) for icons

## Running it locally

```bash
npm install          # also generates the Prisma client
npm run dev          # http://localhost:3000
```

It needs a `.env.local` with these settings (values not included here):

| Setting | What it's for |
|---|---|
| `DATABASE_URL` | The Postgres database |
| `BLOB_READ_WRITE_TOKEN` | Uploads to Vercel Blob |
| `RESEND_API_KEY`, `EMAIL_FROM` | Sending contact-form email |
| `NEXT_PUBLIC_SITE_URL` | The site's own address, for links and metadata |
| `ANALYTICS_SALT` | Keeps visitor counts anonymous |
| `CRON_SECRET` | Protects the repeating-invoice cron |

Database changes go through `npx prisma db push`.

## Project layout

```
app/(site)/     the public pages
app/(admin)/    the admin; each section is its own top-level path
app/actions/    server actions for every save, upload and delete
app/components/ shared parts of the public site
app/lib/        database access, caching, image and email helpers
prisma/         the database schema
```

## Deploying

Production runs on the Cloudflare Worker **portfolio** at [zaynemundo.com](https://zaynemundo.com). Build and deploy from the repository root:

```bash
npm run build:vinext
npx wrangler@4.176.0 deploy --config dist/server/wrangler.json
```

The Worker serves the Next/Vinext app and the static folio from the same deployment. The build output in `dist/` is generated; do not edit it by hand.

---

© Zayne Mundo. The code is shared to show how the site is built. Its content, pictures and case studies are not licensed for reuse.
