---
version: 1
slug: "app-page-tsx"
primary_target: "app/page.tsx"
related_targets: ["app/rooms/page.tsx","app/book/page.tsx"]
---

# Surface brief: site redesign (homepage first)

Scope: replacement visual world for the whole site; homepage is the primary surface, then rooms, booking flow and content pages inherit it.
Mode: Persuade (homepage, rooms); Operate (booking flow).
Audience: guests planning a Karachi stay (mostly on phones) and hotel owners judging a direct-booking demo (see PRODUCT.md).
Job: check dates and book direct; trust the hotel enough to do it.
Proof: real rooms and nightly rates from Django; owner-supplied photos (sample Unsplash) and copy. No invented reviews, awards or statistics.
Constraints: booking logic, routes, copy and Django data unchanged; availability, rates and confirmation stay honest "coming soon".
Open decisions: hotel distinctive story (PRODUCT.md); real photography.

## Direction contract

THESIS: The site is a modern hotel-chain website played straight: the booking search is the hero's working part and the rooms sell themselves through photography and plain prices. It refuses the cream-serif-brass "boutique luxury" default the previous build fell into.

OWN-WORLD: Pure white ground, blue-tinted ink (#0e1b2c, also the footer field), sea-tinted gray surfaces (#f1f4f8) and one owned Arabian Sea blue (#0b5cad) reserved for actions, links and selection. One grotesk (Schibsted Grotesk) for everything, set bold and tightly tracked for headlines, regular for body. Pill-shaped buttons, softly rounded cards and inputs, photography edge to edge, no ornament, no small tracked caps.

STORY: A guest sees a full-bleed hotel photo with the tagline and a white search bar, picks dates and guests, presses the blue button, and lands in the booking flow; scrolling instead, they compare four rooms by photo, bed, size and "from" price, read a short welcome, and reach contact details in the footer.

FIRST VIEWPORT: Sticky white header (wordmark left, nav centre, blue pill Book now right). Below it a full-bleed photograph about 70% of the viewport tall with a dark gradient at the bottom-left; the bold white tagline sits over it, and a white rounded search bar with Dates, Guests and a blue Check availability pill rests on the photo's lower edge, the primary action.

FORM: seed:f1f72206e0d5082e, canon "The usual" chosen from the dealt hand; craft bar citizenM, Moxy.

FINISH: "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"
