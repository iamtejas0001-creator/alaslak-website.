---
name: Al Aslak Al Fidiyah
description: Bilingual website for a family carpentry workshop in Al Twar, Dubai
colors:
  walnut: "#2B1E16"
  oak: "#B8895A"
  oak-ink: "#8A5F35"
  workshop-ink: "#241B15"
  sawdust-muted: "#6E6052"
  plaster: "#F7F3EE"
  surface: "#FFFFFF"
  shaving-line: "#E2D7C9"
  veneer-chip: "#EFE7DC"
  band: "#EFE6DA"
  whatsapp-green: "#177A47"
  amber-on-dark: "#E9C08C"
  dark-bg: "#17110D"
  dark-surface: "#211913"
  dark-ink: "#F1E7DB"
typography:
  display:
    fontFamily: "Zilla Slab, Rockwell, Georgia, serif"
    fontSize: "clamp(40px, 5.2vw, 64px)"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "Zilla Slab, Rockwell, Georgia, serif"
    fontSize: "clamp(32px, 4.4vw, 56px)"
    fontWeight: 700
    lineHeight: 1.08
  title:
    fontFamily: "Zilla Slab, Rockwell, Georgia, serif"
    fontSize: "19px"
    fontWeight: 700
    lineHeight: 1.3
  body:
    fontFamily: "Public Sans, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "Public Sans, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 600
    lineHeight: 1.3
  arabic:
    fontFamily: "Cairo, Public Sans, Segoe UI, Tahoma, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.7
rounded:
  sm: "6px"
  md: "10px"
  lg: "18px"
  pill: "999px"
spacing:
  xs: "8px"
  sm: "14px"
  md: "24px"
  lg: "48px"
  section: "clamp(84px, 10vw, 148px)"
components:
  button-whatsapp:
    backgroundColor: "{colors.whatsapp-green}"
    textColor: "{colors.surface}"
    rounded: "{rounded.pill}"
    padding: "13px 22px"
  button-dark:
    backgroundColor: "{colors.walnut}"
    textColor: "{colors.surface}"
    rounded: "{rounded.pill}"
    padding: "13px 22px"
  button-line:
    backgroundColor: "transparent"
    textColor: "{colors.workshop-ink}"
    rounded: "{rounded.pill}"
    padding: "13px 22px"
  chip:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.workshop-ink}"
    rounded: "{rounded.pill}"
    padding: "8px 14px"
  service-row:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.workshop-ink}"
    rounded: "{rounded.md}"
    padding: "12px 16px"
  input:
    backgroundColor: "{colors.plaster}"
    textColor: "{colors.workshop-ink}"
    rounded: "{rounded.md}"
    padding: "12px 14px"
---

# Design System: Al Aslak Al Fidiyah

## Overview

**Creative North Star: "The Workshop Ledger"**

The site reads like a trusted carpenter's own record of work: plain plaster walls, walnut and oak tones from the timber itself, and real photographs of jobs his team has fitted in Dubai homes. Nothing is styled to look like a tech product. Pride shows in the photos and the plain facts (30+ years, same-day visits, AED 200 minimum), not in decoration.

Density is generous on the hero and tight in the lists: services, areas and FAQs are compact rows a customer can scan on a phone in seconds. Every screen ends in a WhatsApp or call action. English and Arabic are equal citizens; the Arabic layout mirrors fully (logical properties, right-to-left).

**Key Characteristics:**
- Real job photographs, never stock interiors, as the main imagery.
- Slab-serif headings that echo the logo's lettering; a quiet sans for everything else.
- Walnut, oak and plaster: one warm material palette, with WhatsApp green as the only bright colour.
- Rows and lists, not grids of identical icon cards.
- A thumb-reach Call / WhatsApp bar on phones.

## Colors

A timber palette: dark walnut, honey oak, and pale plaster, with green reserved for WhatsApp.

### Primary
- **Walnut** (#2B1E16): dark buttons, the price panel, the phone action bar's Call button, footer and top bar. Carries authority.
- **Honey Oak** (#B8895A): small accents only — diamond bullets, focus outlines, hover borders, selection highlight.
- **Oak Ink** (#8A5F35): oak at text strength (5:1 on plaster) for links and small labels.

### Secondary
- **WhatsApp Green** (#177A47): every WhatsApp action and nothing else. Darkened from the stock green so white text passes AA (5.4:1).

### Neutral
- **Workshop Ink** (#241B15): headings and body text.
- **Sawdust Muted** (#6E6052): secondary text (5.5:1 on plaster).
- **Plaster** (#F7F3EE): page background.
- **Surface White** (#FFFFFF): cards, chips, rows, form panel.
- **Shaving Line** (#E2D7C9): 1px borders and dividers.
- **Veneer Chip** (#EFE7DC) and **Band** (#EFE6DA): icon discs and alternating section bands.
- Dark mode swaps to **Dark Bg** (#17110D), **Dark Surface** (#211913) and **Dark Ink** (#F1E7DB); oak lightens to #C99A68.

### Named Rules
**The One Green Rule.** Green means WhatsApp. No other element uses it, so the eye always finds the way to message the shop.

**The Timber-Only Rule.** No blues, purples or gradients for decoration. Colour comes from wood, plaster and the photos.

## Typography

**Display Font:** Zilla Slab (with Rockwell, Georgia)
**Body Font:** Public Sans (with system-ui)
**Arabic Font:** Cairo (with Public Sans for Latin inside Arabic text)

**Character:** A sturdy slab with workshop character, the same family feel as the logo's lettering, over a plain, highly legible sans. All three are self-hosted in `fonts/` as subset woff2.

### Hierarchy
- **Display** (700, clamp(42px,5.4vw,74px), 1.0): the hero headline only.
- **Headline** (700, clamp(32px,4.4vw,56px), 1.04): one per section. Arabic: Cairo, clamp(28px,3.6vw,44px), 1.3.
- **Title** (700, 17–21px, 1.3): card and sub-section titles.
- **Body** (400, 16–20px, 1.6): paragraphs, max ~65ch.
- **Label** (600, 13–15px): service rows, chips, captions, buttons. Body face, never the slab.

### Named Rules
**The No-Kicker Rule.** No small uppercase label above a heading. The heading says it.

**The Slab-Is-For-Headings Rule.** Zilla Slab only at 17px and up; small text is always Public Sans or Cairo.

## Layout

A single 1280px centred column (`.wrap`, 24px side padding, 18px on phones, safe-area aware). Sections stack with a clamp(84px,10vw,148px) vertical rhythm and alternate between plaster, white and inset walnut bands. The hero is a full-width photo backdrop (four photos cross-fading every 7s, with a Pause button; no rotation for reduced motion) under one fixed, offer-led headline, the AED 200 line and the two calls to action. Home order: hero, welcome and price, real jobs, quick jobs, design grid (4 columns from 900px), how to order, catalog, about with "Why choose us?" facts, areas, FAQ, contact, enquiry form beside a WhatsApp alternative. Service lists use auto-fill rows (min 230–250px) and become one column under 640px. The areas list is collapsed on phones behind "Show all 124 areas". Under 860px the nav opens from a labelled Menu button; on phones a fixed Call / WhatsApp bar sits at the bottom, the header WhatsApp button is hidden, and the page reserves space for the bar.

**Motion.** One authored moment: the hero photos drift and its text fades as you scroll past. Card groups slide up once as they arrive and stay visible until then; headings and text are never animated. No marquees, progress bars, glows or parallax headings. Everything is off for reduced motion.

## Elevation & Depth

Mostly flat with tonal layering: white surfaces on plaster, separated by 1px Shaving Line borders. Shadows are rare and soft, used for things that float.

### Shadow Vocabulary
- **Price panel** (`0 18px 40px rgba(43,30,22,.18)`): the walnut minimum-charge card.
- **Phone bar** (`0 -8px 24px rgba(20,14,10,.10)`): lifts the mobile action bar off the content.
- **Catalog cover** (`0 10px 24px rgba(43,30,22,.25)`): the printed-catalog thumbnails.

## Shapes

Pills (999px) for buttons, chips and area tags; gently rounded corners for content: 10px on photos, service rows and the phone bar buttons, 18px on large panels (form, price card). Photos are always cropped rectangles; no masks or blobs.

## Components

### Buttons
- **Shape:** full pill (999px), 13px × 22px padding, 600 weight.
- **WhatsApp:** green with a WhatsApp glyph; the primary action on every screen.
- **Dark:** walnut, for secondary routes (gallery, services, downloads).
- **Line:** transparent with an ink border; fills with ink on hover.
- **Focus:** 2px Oak Ink outline, 3px offset.

### Chips
- White pill, 1px Shaving Line border, 14px text; hover turns the border oak. Used for popular jobs, gallery filters and Dubai areas (the shop's own area is walnut with a gold "Our workshop" badge).

### Service rows
- White, 1px border, 10px radius; a 40–42px veneer-coloured icon disc sits beside the label (never stacked above it). Hover: oak border.

### Photo figures
- Hero mosaic and the Recent Jobs strip: real job photos, 3:4 crops in a horizontal scroll-snap row; captions in 13px Public Sans (dark overlay chip in the hero, muted text under the strip).

### Inputs
- Plaster fill, 1px border, 10px radius; focus is a 2px oak outline. Success and error messages are tinted panels announced to screen readers.

### Mobile action bar
- Fixed to the bottom under 760px: Call (walnut) and WhatsApp (green), each 50px tall, full-width halves, safe-area padding.

## Do's and Don'ts

### Do:
- **Do** use the shop's own job photos (img/jobs/, numbered catalog designs) for every new image.
- **Do** write every piece of copy in English and Arabic, and check the Arabic layout mirrors.
- **Do** keep WhatsApp green (#177A47) for WhatsApp only, with white text.
- **Do** keep headings in Zilla Slab and small text in Public Sans/Cairo.
- **Do** keep the Call / WhatsApp bar reachable on every phone screen.

### Don't:
- **Don't** add uppercase kicker labels above headings.
- **Don't** stack an icon tile above a heading; put the icon beside the label.
- **Don't** use stock interior photos or present them as the shop's work.
- **Don't** add big-number stat bands; state facts in sentences or the hero list.
- **Don't** load fonts from a third-party CDN; add woff2 files to `fonts/`.
