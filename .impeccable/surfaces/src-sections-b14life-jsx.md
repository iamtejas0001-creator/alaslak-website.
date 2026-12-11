---
version: 1
slug: "src-sections-b14life-jsx"
primary_target: "src/sections/B14Life.jsx"
related_targets: []
---

## Scope

New route `#life-in-dubai`: one long scroll story page inside the existing Al Aslak site. Mode: Persuade. Visual world: the site's established "Workshop Ledger" world (DESIGN.md), extended, not replaced.

## Brief

- Audience: Dubai villa and apartment residents, mostly on phones, who live with heat, sand, small flats and yearly moves.
- Job: recognise their own furniture problems, believe this workshop fixes them honestly, then send a photo on WhatsApp.
- Action: WhatsApp (green, primary) or call 050 788 6019.
- Proof: only owner-confirmed facts (free written WhatsApp quote, AED 200 minimum, same-day, about two hours to most of Dubai, Hettich/Blum/Häfele fittings, workmanship warranty, own Al Twar workshop, Master Carpenter 30+ years) and real job photos from img/jobs/.
- Imagery: the user asked for AI-generated realistic photos. They show residents' problems (situations), never the shop's finished work; every "what we built" image is a real job photo captioned as such.
- Constraints: English and Arabic equal (RTL mirrors, horizontal strip reverses), reduced motion shows everything static, light on mobile data (two image sizes), WhatsApp green only for WhatsApp, no kickers, no stat bands.
- Requested: "something like Apple has in its website".

## Direction contract

THESIS: The page is a guided walk through a Dubai flat's year, told in big type over scroll-pinned photographs; each problem is felt full-screen before the fix is stated in one plain sentence. It refuses the category default of a services grid with icon cards.

OWN-WORLD: Walnut-black ground (#17110D/#1d1510) for the problem chapters so photographs glow, plaster (#F7F3EE) for the honest-facts and close chapters. Zilla Slab 700 display up to 6rem, Public Sans body 18–20px, Cairo for Arabic. Oak (#E9C08C on dark, #8A5F35 on light) for small emphasis; green only on WhatsApp pills. Photos cropped to rectangles, 18px radius when inset, 0 when full-bleed.

STORY: The visitor sees "Dubai is hard on furniture", recognises heat-swollen doors, sand in tracks, the yearly move and move-out deposit, missing storage, sun-cracked outdoor wood and the carpenter who never came; then reads the workshop's confirmed promises lighting up one by one, and taps WhatsApp to send a photo.

FIRST VIEWPORT: Full viewport under the sticky header, walnut ground. Centre: an inset photo (sunlit Dubai living room, 76% wide, 18px radius). Over it, centred, the headline "Dubai is hard on furniture." at display size in plaster white. No buttons in the first viewport; a small "Scroll" cue with a drawn chevron at the bottom. As the visitor scrolls, the photo opens to full-bleed and the sub-line plus WhatsApp and Call pills appear.

FORM: Apple-style product-story scroll: pinned stages with scroll-linked clip-path, scale and opacity; a sideways film strip for the move; a zoom reveal from the problem photo to a real job; a paragraph whose lines light up as you scroll. Signature interaction: the room opening from an inset frame to full-bleed. Motion grammar: everything tied to scroll position, eased by the scroll itself, visible by default. seed: none (pinned) "i want somthing like apple has in it website".

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
