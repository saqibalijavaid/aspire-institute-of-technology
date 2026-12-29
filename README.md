# Aspire Institute of Technology (AiT) — Website

**Live:** https://aspireit.vercel.app

The bilingual (English / اردو) website for **[Aspire Institute of Technology (AiT)](https://www.aspireit.edu.pk)**,
an online AI and technology skills institute in Pakistan and a project of
**Aspire Group Pakistan**. It presents the institute's programmes, teaching method,
mentors, student outcomes and admissions in one page.

Designed and developed by **[Maltoki Dev](https://maltoki.dev)**.

Built as a zero-dependency static site: no framework, no build step, no runtime
dependencies. Open `website/index.html` in a browser and it runs.

### Search visibility

The institute's established site is [aspireit.edu.pk](https://www.aspireit.edu.pk).
Until this website is approved to launch, it is kept out of search engines so it never
competes with the official site for the institute's own name. Three switches do this:
`website/robots.txt`, the `noindex` meta tag in `index.html`, and the `X-Robots-Tag`
header in `vercel.json`. Remove all three at launch.

---

## Contents

```
.
├── website/                  Deployable site (this is the web root)
│   ├── index.html            Markup + inline SVG icon sprite
│   ├── styles.css            Design system and all styling
│   ├── script.js             Interactions (reveals, filters, i18n, countdown)
│   ├── translations.js       Full Urdu (اردو) copy
│   └── assets/logo.png       Logo used on the page
├── brand/                    Brand source assets (4K master logo)
├── docs/                     Content plan and copy source
└── vercel.json               Deployment and security-header configuration
```

---

## Running locally

No install step. Either open the file directly:

```bash
open website/index.html
```

Or serve it over HTTP (recommended — matches production behaviour):

```bash
cd website && python3 -m http.server 8899
# → http://localhost:8899
```

---

## Design system

Institutional and plain-spoken: it should read like a serious national institute,
not a tech startup.

| Role | Choice |
| --- | --- |
| Headings | Source Serif 4, weight 600 |
| Text, labels, figures | Source Sans 3 |
| Urdu type | Noto Nastaliq Urdu |
| Navy | `#13294B` (sections), `#1C355D` (logo navy, accents) |
| Paper | `#FFFFFF` and `#F3F5F8` |
| Accent | `#C80F2E` crimson, only for actions and small marks (section rules, tags) |
| Depth | Hairline rules. No shadows, glows, grain or background grids |
| Motion | Short fades on scroll. Nothing moves on its own |

Iconography is a hand-built monoline SVG sprite (1.5px stroke on a 24px grid)
defined once at the top of `index.html` and referenced via `<use>`. There are no
emoji or icon-font dependencies.

Deliberately avoided, because they make a page look template-made: italic accent
phrases in headlines, monospace micro-labels, numbered list indices, scrolling logo
strips, cursor-following buttons and decorative glows.

--- | --- |
| Structure type | Inter Tight — tight grotesk, −0.045em display tracking |
| Emphasis type | Instrument Serif italic — the accent phrase in each headline |
| Technical type | JetBrains Mono — labels, section indices, tabular figures |
| Urdu type | Noto Nastaliq Urdu |
| Ink | `#0A1220` |
| Paper | `#F6F4F0` (warm, deliberately not a cool grey) |
| Accent | `#C80F2E` crimson, used sparingly |
| Depth | Hairline rules — no drop shadows |
| Easing | `cubic-bezier(.16, 1, .3, 1)` |

Iconography is a hand-built monoline SVG sprite (1.5px stroke on a 24px grid)
defined once at the top of `index.html` and referenced via `<use>`. There are no
emoji or icon-font dependencies.

The circuit detail in the AiT logo is used as a recurring graphic motif — the
hero traces, the journey timeline, and the node markers all derive from it.

---

## Bilingual support

The page ships fully bilingual: **English** and **اردو**.

- Translatable nodes carry `data-i18n` (text) or `data-i18n-html` (markup).
- Urdu strings live in `translations.js`, keyed to those attributes.
- Switching sets `dir="rtl"` and `body.ur`, which swaps to Nastaliq, mirrors the
  layout, and disables letter-spacing (it breaks Nastaliq's cursive joining).
- The choice persists in `localStorage` under `ait-lang`.

Technology, brand and platform names (AI, n8n, Zapier, Python, Fiverr, Upwork,
course titles, people's names) intentionally remain in Latin script — this
matches how Pakistani ed-tech writes them and keeps them readable.

### Adding a translated string

```html
<p data-i18n="section.key">English copy here</p>
```

```js
// translations.js
"section.key": "اردو متن یہاں",
```

Use `data-i18n-html` instead when the string contains markup (for example an
`<em>` accent or an inline `<svg>` icon).

---

## Accessibility and resilience

- Content is never gated behind an animation completing. The reveal sweep runs
  synchronously on scroll, everything already on screen is revealed on the first
  pass, and a periodic rescue snaps any element left mid-transition — so a
  backgrounded tab or a throttled device can never leave the page blank.
- `prefers-reduced-motion: reduce` collapses all animation and disables smooth
  scrolling.
- Layout is responsive from 360px upward, with no horizontal overflow.

---

## Deployment

Deployed on Vercel as a static site. `vercel.json` sets `website/` as the output
directory, enables clean URLs, and applies baseline security headers.

```bash
vercel --prod
```

The only public address is **aspireit.vercel.app** (Vercel project `ait-landing-page`).

---

## Before going live

The following are placeholders and need real figures and links:

- [ ] Hero statistics — enrolled students, total student earnings, placement rate
- [ ] Mentor names, photographs and specialisations
- [ ] Student success stories and earnings figures
- [ ] Next intake date — the CTA shows "Dates announced soon" until the client gives one
- [ ] Enrolment, counseling, WhatsApp, social and portal links
- [ ] Confirm the certifying body named in the certification claims

---

© Aspire Institute of Technology — a project of Aspire Group Pakistan.
All rights reserved.
