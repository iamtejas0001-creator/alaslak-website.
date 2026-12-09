# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Primary:** households in Dubai (villa and apartment owners and tenants) who need a carpenter. Two situations dominate:
  - planning a **custom fit-out** (wardrobes, walk-in closets, kitchens, TV walls) and comparing workshops before asking for a quote;
  - needing a **quick repair or assembly** (door, lock, drawer, bed, IKEA/flat-pack), often the same day, usually searching on a phone from Google Maps or Google Search.
- **Secondary (confirmed by site content, not yet by business data):** landlords, offices and shops needing maintenance; property managers handling move-in/move-out repairs.
- Visitors read English or Arabic; the shop owner prefers to receive enquiries in Hindi.

## Product Purpose

The website for **Al Aslak Al Fidiyah**, a licensed carpentry workshop in Al Twar 1, Dubai. It exists to turn a search visit into a WhatsApp message or call to the shop with enough detail to quote (design number, photo, location). Success = more WhatsApp/call enquiries and quote-form submissions from Dubai, not page views.

## Positioning

A family-run workshop led by a Master Carpenter with 30+ years at the bench, with its own workshop in Al Twar: it measures on site, builds in-house and installs with its own team, and also takes small same-day repair jobs. Customers can pick a numbered design from a catalog of the shop's own completed work and send the number on WhatsApp.

## Operating Context

- Enquiries arrive by WhatsApp and phone on **050 788 6019** (second line 055 584 6573), and by the site's enquiry form (Netlify Forms → alaslak.carpentry@gmail.com).
- WhatsApp links pre-fill a message in English or Arabic plus Hindi so the owner can read it.
- Customers usually arrive from Google Maps/Search on mobile. Google Business Profile, Bing Places and Dubizzle point to the site.
- Hosting: static site on Netlify, deployed from GitHub `main` (every push deploys; build credits are limited, so changes are batched).

## Capabilities and Constraints

- Single static `index.html` (HTML/CSS/vanilla JS, no build step), images in `img/`, catalog PDFs in `catalog/`, `contact.vcf`, `sitemap.xml`, `netlify.toml`, `_headers`.
- Bilingual English/Arabic with a language toggle (Arabic is right-to-left) and a light/dark mode toggle.
- Services: 30 carpentry services (repairs, assembly, custom joinery, flooring, pergolas, fencing, curtains, insect nets, maintenance). Main revenue: **custom fit-outs** and **quick repairs & assembly**.
- Commercial facts: minimum charge **AED 200 per visit**; free written quotation on WhatsApp before work; workmanship warranty; branded fittings (Hettich, Blum, Häfele); same-day visits, 24/7 availability; most Dubai addresses reached in about two hours; 124+ Dubai areas served.
- Address: 6, 15A Street, Al Twar 1 (Al Twar First), Dubai. Trade licence active (Dubai DET, mainland, incorporated 1988).
- Google Analytics 4 (G-KBXC5FNY5F) tracks call, WhatsApp, map, catalog-download and save-contact clicks; these event names must be kept.

## Brand Commitments

- Name: **Al Aslak Al Fidiyah** / **الاسلاك الفضية**; legal trade name "Al Aslak Al Fidiyah Sanitary & Electrical Fittings".
- Logo with hammer, saw and house in navy/gold-wood (light and dark variants in `img/`). Visiting card tagline: "Your local carpenter in Dubai", "Carpentry & Interior Works · 30+ years experience · Same-day visit".
- Voice: plain, practical, trustworthy; short sentences; no hype.

## Evidence on Hand

- 60 numbered catalog designs (codes WR 24, TV 10, CF 8, KT 6, VD 6, WP 6) in `img/` — confirmed by the owner as **mostly the shop's own completed work**. The `hero-*`, `col-*`, `svc-*` and `why-bg` images are not confirmed as the shop's own jobs.
- About 75 real on-site job photos (finished wardrobes, walk-in closets, kitchens, TV walls, vanities, a 20-seat dining table, a food cart; some with the team at work) in the owner's PAPA folder — **approved for use on the site**.
- Two catalog PDFs (English; English & Arabic), 34 pages each.
- Google Business Profile: verified, 1 genuine review so far. No testimonials, client names, project counts or awards exist — do not invent any.

## Product Principles

1. **Every screen leads to WhatsApp or a call.** The contact path is never more than one tap away on mobile.
2. **Show real work.** Real jobs and real numbers over stock imagery and generic claims.
3. **Fast on a phone in Dubai.** The site is used on mobile data from a Maps listing; weight and speed matter more than effects.
4. **Equal in English and Arabic.** Every piece of content exists in both, and the Arabic layout is a first-class right-to-left design.
5. **Honest commercial facts.** Prices, response times and guarantees only as the owner has confirmed them.

## Accessibility & Inclusion

- WCAG 2.2 AA contrast and tap targets; works for older customers on small phones; full right-to-left support for Arabic; respects reduced-motion.
