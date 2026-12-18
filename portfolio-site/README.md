# Zayne Mundo — zaynemundo.com

Static source for the dark split-screen portfolio live at **https://zaynemundo.com/**.

This is a Zayne Mundo-branded recreation of the portfolio language at <https://quynh.moe/>, using Zayne's own projects, copy, portrait and imagery. It does not use Quynh Cao's name, copy, artwork or project assets.

## Features

- **Home:** two-panel dark cover with a live Dubai clock, a true circular seconds orbit, seven-project vertical reel, autoplay, dots, wheel and keyboard navigation, and a mobile cover-flow with bottom dock.
- **Timer:** one radius on both axes keeps the orbit round. Every tick owns a fixed `6°` slot (`Math.PI * 2 / 60`), so numbers `00–59` span at most `354°`; the final slot completes a full turn at `60` instead of bunching the circle early.
- **About:** curved “Beyond the pixels.” artwork, portrait, experience, impact, education, toolkit and links.
- **Playground:** 17-image masonry gallery with a keyboard-accessible lightbox.
- **Work:** seven case studies at `/work/:slug`, with SPA navigation and direct deep-link reloads.
- **Controls:** persisted invert-color mode and opt-in synthesized ambient sound (Web Audio, no audio files).
- **Accessibility and polish:** semantic landmarks, skip link, visible focus styles, reduced-motion handling, custom cursor accent, responsive layouts from 320 px, self-hosted fonts, `robots.txt`, `sitemap.xml` and an Open Graph image.

## Structure

```text
portfolio-site/
├── index.html                 document shell, metadata, loader, lightbox
├── favicon.svg                ZM mark
├── robots.txt                 points to sitemap.xml
├── sitemap.xml                zaynemundo.com routes
├── assets/
│   ├── app.js                 router, timer, carousel, controls, lightbox
│   ├── data.js                projects, gallery, profile data
│   ├── styles.css             responsive visual system
│   ├── fonts/                 self-hosted Inter Tight, JetBrains Mono, Instrument Serif
│   ├── media/                 project hero crops and portrait
│   ├── gallery/               case-study and studio imagery
│   ├── noise.png              film grain texture
│   └── og.jpg                 social share image
├── docs/                      desktop and mobile preview captures
├── deploy/wrangler.jsonc      Cloudflare Worker Assets configuration
├── scripts/build-dist.mjs     creates the clean public deployment folder
├── server.mjs                 optional zero-dependency local preview server
└── dist/                      generated, ignored by git
```

Project copy is sourced from Zayne's portfolio material; media was prepared from Zayne's portfolio images. Fonts are open-source self-hosted files.

## Build and deploy

Production **zaynemundo.com** is the custom domain of Cloudflare Worker **`portfolio`**. The Worker is assets-only and needs no server code, D1 or other bindings.

Run these commands from the repository root, where Wrangler is installed:

```powershell
node portfolio-site/scripts/build-dist.mjs
npx wrangler deploy --config portfolio-site/deploy/wrangler.jsonc
```

The build copies only `index.html`, `favicon.svg`, `robots.txt`, `sitemap.xml` and `assets/` into `dist/`. `deploy/wrangler.jsonc` uploads that directory under the existing Worker name, so its `zaynemundo.com` custom domain remains attached. `not_found_handling: "single-page-application"` handles `/about`, `/playground` and `/work/*` reloads.

Validate a deployment without publishing:

```powershell
npx wrangler deploy --config portfolio-site/deploy/wrangler.jsonc --dry-run
```

### Local preview

```powershell
$env:PORT = 43119
node portfolio-site/server.mjs
# http://127.0.0.1:43119
```

The local helper serves the source folder directly, adds security headers, returns 404 for missing assets and falls back to `index.html` for client routes. It is not used in production.

## Rollback of the previous site

Cloudflare retains the pre-replacement full-stack Worker deployment:

- deployment: `bb8a12f5-1f96-4712-9c78-b1ccb2a10c1c` (2026-12-17T15:42:58Z)
- Worker version: `164c59e1-5e1c-4bfb-9ccf-7092d0b56106`

```powershell
npx wrangler rollback 164c59e1-5e1c-4bfb-9ccf-7092d0b56106 --name portfolio --yes
```

The previous site's source remains elsewhere in the Zayne Portfolio repository/history; this static implementation does not modify the existing Next/Vinext app files.

## Verification

Live checks on 2026-12-18:

- Home, SPA navigation, deep reloads, About, Playground, lightbox, invert mode and mobile dock pass in headless Chrome with no console errors.
- Desktop 1440×1000 and mobile 390×844 have no horizontal overflow; self-hosted fonts load.
- Timer at second 47: 48 labels (`00–47`) span `282°` with exact `6.000°` spacing. Timer at second 59: 60 labels (`00–59`) span `354°`, leaving the last `6°` slot open for 60. Radius spread is `0.042 px`, from label-centre rounding only.
- Canonical, Open Graph URL, sitemap and robots metadata all reference `https://zaynemundo.com/`.

Preview captures: [desktop](docs/preview-desktop.png) and [mobile](docs/preview-mobile.png).
