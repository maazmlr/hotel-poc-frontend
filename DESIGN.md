---
name: The Cove House Karachi
description: A clean international hotel-chain site where the booking search is the hero's working part.
colors:
  arabian-sea: "#0b5cad"
  arabian-sea-deep: "#064584"
  arabian-sea-wash: "#e7f0f9"
  ink: "#0e1b2c"
  paper: "#ffffff"
  sea-mist: "#f1f4f8"
  slate-text: "#4a5768"
  hairline: "#e1e6ed"
  field-edge: "#cbd4df"
  error-red: "#b91c1c"
  confirm-green: "#15803d"
typography:
  display:
    fontFamily: "Schibsted Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "4.5rem"
    fontWeight: 700
    lineHeight: 1.02
    letterSpacing: "-0.025em"
  page-title:
    fontFamily: "Schibsted Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "3.75rem"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "Schibsted Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 700
    lineHeight: 1.11
    letterSpacing: "-0.025em"
  subhead:
    fontFamily: "Schibsted Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1.33
    letterSpacing: "-0.025em"
  title:
    fontFamily: "Schibsted Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 700
    lineHeight: 1.4
    letterSpacing: "-0.025em"
  body:
    fontFamily: "Schibsted Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.75
  body-small:
    fontFamily: "Schibsted Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Schibsted Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 500
    lineHeight: 1.43
  price:
    fontFamily: "Schibsted Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 700
    lineHeight: 1.56
rounded:
  md: "9.6px"
  lg: "12px"
  xl: "16.8px"
  2xl: "21.6px"
  full: "9999px"
spacing:
  gutter-sm: "16px"
  gutter-md: "24px"
  gutter-lg: "32px"
  card: "24px"
  section: "64px"
  section-lg: "96px"
  container: "1280px"
components:
  button-primary:
    backgroundColor: "{colors.arabian-sea}"
    textColor: "{colors.paper}"
    rounded: "{rounded.full}"
    padding: "0 24px"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.arabian-sea-deep}"
  button-primary-header:
    backgroundColor: "{colors.arabian-sea}"
    textColor: "{colors.paper}"
    rounded: "{rounded.full}"
    padding: "0 20px"
    height: "40px"
  button-primary-search:
    backgroundColor: "{colors.arabian-sea}"
    textColor: "{colors.paper}"
    rounded: "{rounded.full}"
    padding: "0 28px"
    height: "48px"
  button-outline:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.full}"
    padding: "0 24px"
    height: "44px"
  button-outline-hover:
    backgroundColor: "{colors.sea-mist}"
  button-icon:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.full}"
    size: "36px"
  search-bar:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.2xl}"
    padding: "20px"
  search-field:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.xl}"
    padding: "0 14px"
    height: "48px"
  input:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
  panel:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.xl}"
    padding: "{spacing.card}"
  room-card-image:
    backgroundColor: "{colors.sea-mist}"
    rounded: "{rounded.2xl}"
  step-marker-current:
    backgroundColor: "{colors.arabian-sea}"
    textColor: "{colors.paper}"
    rounded: "{rounded.full}"
    size: "28px"
  footer:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
---

# Design System: The Cove House Karachi

## Overview

**Creative North Star: "The Front Desk, Played Straight"**

The site is a modern hotel-chain website with no costume on. A guest arrives on a full-bleed photograph, finds a white search bar resting on its lower edge, picks dates and guests, and presses the one blue button. Everything else (rooms, facilities, welcome, policies, contact) is there to be scanned and compared, the way a well-run front desk answers questions plainly and then hands over the key.

The world is white paper, blue-tinted ink and one owned colour, Arabian Sea blue. A single grotesk, Schibsted Grotesk, does all the talking: heavy and tightly tracked in headlines, regular and roomy in body copy. Photography carries the mood edge to edge under a navy scrim; the interface itself stays quiet, with pill buttons, softly rounded panels and hairline dividers. The craft bar is citizenM and Moxy: generous photos, tight bold type, nothing decorative that the guest has to read past.

This world explicitly replaces an earlier cream, serif and brass "boutique luxury" look, which the owner rejected as generic. Karachi-themed visual worlds (painted signboards, ajrak, Irani café, boarding pass) were also declined.

**Key Characteristics:**
- Pure white ground, blue-tinted ink, sea-mist gray bands, one owned blue for action only.
- One grotesk (Schibsted Grotesk), bold with negative tracking for headings, regular for body.
- Full-bleed photography under a navy scrim; photos sell the rooms.
- Pill-shaped buttons; softly rounded cards, images and fields.
- Flat surfaces with hairline borders; one deep shadow, reserved for the hero search bar.
- No ornament, no small tracked capitals, no serif.

## Colors

A cool daylight palette with exactly one chromatic voice, the Arabian Sea blue; every neutral leans faintly toward it.

### Primary
- **Arabian Sea** (#0b5cad): primary buttons (Book now, Check availability, step CTAs), the "View room" label on room cards, the current booking step and filled progress segments, the active nav underline, focus rings, selection tint and link hover. Never a background band or decorative fill.
- **Arabian Sea Deep** (#064584; canonical `color-mix(in oklch, var(--primary), black 18%)`): primary button hover only.
- **Arabian Sea Wash** (#e7f0f9): the `accent` surface behind selected or highlighted options, with Arabian Sea text.

### Neutral
- **Paper** (#ffffff): page ground, header, cards, the search bar.
- **Ink** (#0e1b2c): all headings and body text on light ground, and the footer field (also the hero's underlay behind the photograph).
- **Slate Text** (#4a5768): secondary copy, descriptions, "/ night", captions, icon tints, inactive nav.
- **Sea Mist** (#f1f4f8): muted section bands, image placeholders, secondary button fill and hover.
- **Hairline** (#e1e6ed): every border and divider, including list rows, the room card price rule, empty progress segments and the header's bottom edge.
- **Field Edge** (#cbd4df): input borders.

### Status
- **Error Red** (#b91c1c): form errors and destructive states.
- **Confirm Green** (#15803d): confirmation and success states.

### Named Rules
**The One Blue Rule.** Arabian Sea marks what the guest can do next, where they are, and what they selected, and nothing else. If a blue element on screen is neither interactive nor a state marker, it is wrong.

**The Daylight Rule.** Light surfaces are white or Sea Mist only. No cream, beige, warm off-white or tinted paper.

## Typography

**Display, Body and Label Font:** Schibsted Grotesk (`--font-brand`, loaded through `next/font`, with `ui-sans-serif, system-ui, sans-serif` fallback), wired to both `--font-sans` and `--font-heading`. One family for everything; hierarchy comes from weight, size and tracking. Geist Mono is loaded only as the mono variable and is not used on public surfaces.

All `h1`, `h2` and `h3` elements are set globally at weight 700, tracking -0.025em, with `text-wrap: balance`.

### Hierarchy
- **Display** (700, 44px mobile as an intended step, 60px at sm, 72px at md, line-height 1.02, -0.025em): the hero tagline only, white over the photograph with a soft text shadow.
- **Page Title** (700, 36px mobile, 60px at md): `PageHero` titles on inner pages.
- **Headline** (700, 30px mobile, 36px at md): section titles such as "Choose your room".
- **Subhead** (700, 24px): group headings inside a section, such as the facilities groups.
- **Title** (700, 20px): room card names and panel headings.
- **Body** (400, 16px, line-height 28px, max-width about 65ch): descriptive paragraphs, in Slate Text. The hero subtitle is 18px medium solid white.
- **Body Small** (400, 14px, line-height 20 to 24px): card descriptions, room facts, captions, footer links.
- **Label** (500, 14px): form labels, nav links, step labels. Sentence case, never uppercase. Action labels such as "View room" go to 600 in Arabian Sea.
- **Price** (700, 18px, proportional figures): the "From PKR 5,000" figure; the surrounding "From" and "/ night" drop to 14px Slate Text.

### Named Rules
**The Sentence-Case Rule.** Labels, nav, buttons and section titles are sentence case at normal tracking. No small tracked capitals, no eyebrows above headings.

**The Proportional Price Rule.** Prices use Schibsted's default proportional figures; its tabular comma is too wide. Reserve `tabular-nums` for counters that change in place (such as the occupancy stepper).

## Layout

- **Container:** centred, max width 1280px, side gutters 16px, 24px at sm, 32px at lg.
- **Section rhythm:** 64px vertical padding, 96px at md. A section's header block sits in a max 672px column with 32px (40px at md) below it.
- **Hero:** full-bleed photo, at least 34rem tall on mobile and `70svh - 4rem` on desktop, content bottom-aligned. On md and up the search bar is translated half its height below the photo, so the following section uses 112px top padding at md to clear it.
- **Room grid:** four columns at desktop, two at sm, one on mobile; 4:3 images.
- **Split blocks:** two columns at lg with 64px gap, text beside a photo. On Facilities the text is a grouped checklist and the photo (4:5, captioned) is sticky at top 96px.
- **Header:** sticky, 64px tall, white with a hairline bottom edge; wordmark left, nav centre, Book now right; nav collapses into a menu below md.
- **Booking flow:** step indicator across the top, content column plus a sticky summary panel (top 96px) at lg.

## Elevation & Depth

Flat by default. Depth comes from white panels with a Hairline border on white or Sea Mist ground, plus at most a whisper shadow on panels.

**Shadow Vocabulary**
- **Search lift** (`0 18px 50px -12px rgb(0 0 0 / 0.45)`): the hero search bar only, so it reads as an object resting on the photograph.
- **Panel whisper** (Tailwind `shadow-sm`, `0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)`): bordered panels in the booking flow, room detail and policies.
- **Navy scrim** (`linear-gradient(to top, rgb(8 18 32/0.85), rgb(8 18 32/0.35) 55%, rgb(8 18 32/0.15)), linear-gradient(to right, rgb(8 18 32/0.7), rgb(8 18 32/0.25) 55%, transparent 80%)`): darkens the hero photo's bottom-left with an ink-toned navy, not neutral black.
- **Hero text shadow** (`0 2px 24px rgb(0 0 0/0.35)` on the tagline, `0 1px 12px rgb(0 0 0/0.5)` on the subtitle): legibility only, on the photo.

### Named Rules
**The One Lift Rule.** The deep shadow belongs to the hero search bar. Other surfaces separate with borders and tone, not with lift.

## Shapes

- **Pills** (fully rounded): every button, nav link hover area, step markers, progress segments, badges.
- **Soft panels** (16.8px): bordered panels, booking step cards, search fields.
- **Large soft** (21.6px): the search bar, room card images, the facilities photo.
- **Inputs** (12px): standard text inputs and selects.
- Photographs are clipped to their container's radius; the hero photo alone runs edge to edge with square corners.
- Borders are 1px Hairline; lists divide with 1px rows inside a top and bottom rule. No heavy rules, no offset outlines.

## Components

### Buttons
Confident pills that carry the only colour on the page. All variants are fully rounded, 14px semibold text (16px on full-width form CTAs).
- **Height ramp (set at the use site):** 48px for the search submit (28px side padding); 44px for page and step CTAs, outline actions and full-width mobile CTAs (24px side padding); 40px for the header Book now (20px padding) and the mobile menu toggle; 36px for icon steppers in the occupancy field. The base component's own sizes (24, 28, 32 and 36px) are the shadcn library defaults and are not part of the ramp; a public button must pass one of the heights above.
- **Primary:** Arabian Sea fill, white text. Hover darkens to Arabian Sea Deep; active nudges down 1px; focus shows a 3px ring at 50% Arabian Sea; disabled drops to 50% opacity.
- **Outline:** white fill, Hairline border, Ink text; hover fills Sea Mist.
- **Secondary:** Sea Mist fill, Ink text.
- **Ghost:** no fill; Sea Mist on hover.
- **Link:** Arabian Sea text with underline on hover. Inline prose links are Ink, underlined at 4px offset, turning Arabian Sea on hover.

### Search Bar (signature)
The working part of the hero. A white 21.6px-rounded panel, 20px padding, with Dates and Guests-and-rooms fields and a primary pill, laid out as a three-column row at md (1.4fr, 1.2fr, auto) and stacked on mobile. On the hero it carries the Search lift shadow and no border; elsewhere (booking step A) it is a bordered panel. Fields are 48px tall, 16.8px rounded, with a leading Slate icon and 16px text. Validation errors appear below in Error Red with `role="alert"`.

### Room Card
Photo first, facts second, price and action last. A borderless card: a 4:3 photo with 21.6px corners (gentle 1.03 zoom on hover, disabled under reduced motion), the room name as a Title that turns Arabian Sea on hover, a two-line Slate description, a row of icon-led facts (bed, sleeps, size) with Lucide icons in Slate, then a Hairline rule and a row with the from-price on the left and a "View room →" label (14px semibold Arabian Sea, arrow nudging 2px right on hover) on the right. The whole card is one link, with a focus outline offset 4px.

### Facilities Checklist
Grouped lists, not an icon-card grid. Each group (In every room, Deluxe and Family extras, Service) has a Subhead, then rows divided by Hairline rules: a 20px Lucide line icon, a semibold item name and a 14px Slate description. It sits beside a captioned sticky photo.

### Panels
Bordered white containers (16.8px radius, 24px padding, Panel whisper shadow) for booking steps, rate options, review sections, policies and the sticky stay summary.

### Inputs
40 to 48px fields in practice, Field Edge border, 12px radius (16.8px for the search fields), Slate placeholder. Focus swaps the border to Arabian Sea with a 3px 50% ring; invalid uses an Error Red border and 20% ring.

### Navigation
Sticky white header. Links are 14px medium Slate, Ink on hover; the current page is Ink with a 2px Arabian Sea underline that sits on the header's bottom edge (22px offset). Mobile collapses to a menu with 16px links and a full-width 44px Book now.

### Step Indicator
From sm up: numbered 28px circles joined by 24px hairlines. Current step has an Arabian Sea fill and a white numeral; reachable steps have an Arabian Sea outline and numeral and can be clicked; future steps have a Hairline outline and a Slate numeral. On mobile: the current step label (14px semibold) with "Step n of 5" in Slate on the right, above a segmented progress bar (4px pill segments, 6px gaps, Arabian Sea through the current step, Hairline after). The full list stays available to screen readers.

### Footer
Ink ground, white wordmark (20px bold), three columns at md (brand, Explore, Contact), links at 80% white turning full white on hover, a bottom bar at 60% white noting sample content.

## Do's and Don'ts

### Do:
- **Do** reserve Arabian Sea (#0b5cad) for buttons, links, focus, selection and booking progress.
- **Do** set every heading in Schibsted Grotesk 700 with -0.025em tracking and balanced wrapping.
- **Do** lead with photography: full-bleed under the navy scrim in the hero, 4:3 with 21.6px corners in cards.
- **Do** make every button a pill at 48, 44 or 40px tall (36px only for icon steppers).
- **Do** separate surfaces with 1px Hairline (#e1e6ed) borders and Sea Mist (#f1f4f8) bands.
- **Do** show prices as bold proportional PKR figures with "From" and "/ night" in Slate Text.
- **Do** keep the hero search bar as the first-viewport primary action.

### Don't:
- **Don't** use cream, beige, brass, gold or any warm tinted paper; the ground is white.
- **Don't** introduce a serif or a second display family.
- **Don't** use small uppercase tracked labels or eyebrows above headings.
- **Don't** use Arabian Sea as decoration, a section background or a non-interactive highlight.
- **Don't** give anything but the hero search bar a deep shadow.
- **Don't** add ornament or icon-card grids; Lucide line icons only, in lists and fact rows.
- **Don't** ship buttons at the base component's library-default heights (24 to 36px) on public surfaces.
