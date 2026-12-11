# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Two audiences, both confirmed by the owner:

1. **Hotel decision-makers (the audience the POC is built to convince).** Hotel owners and managers evaluating whether a direct booking engine on their own website is worth adopting. Their job: see, on a realistic hotel site, how direct booking turns their website into a sales channel instead of a brochure that sends guests to OTAs.
2. **Prospective hotel guests (the audience the demo is built for).** People planning a stay in Karachi: business travellers, families, couples, tourists and short-stay guests. Their job: understand the hotel and rooms, check dates, choose a room and rate, and book with confidence, mostly unassisted.

The demo only convinces audience 1 if it genuinely works for audience 2.

## Product Purpose

A proof of concept for a hotel direct booking engine, shown through a realistic sample property, The Cove House Karachi.

It exists to demonstrate how a hotel's own website, with a clear and trustworthy booking flow, captures reservations directly: no OTA commission, the hotel owns the guest relationship, and rates and availability come straight from the hotel's system.

Success means a hotel decision-maker, walking through the site as a guest would, comes away convinced that direct booking makes their site convert better and is practical to adopt.

Phases:
- Phase 1 (built): hotel website plus a traditional form-based booking engine.
- Later phase: a chatbot-led booking experience that combines natural language with structured booking controls. It is not part of Phase 1.

## Positioning

The engine is not a widget bolted onto a brochure site. The booking flow is part of the hotel's own site, uses the hotel's real inventory and rates from its own backend (Django), and leads guests from interest to confirmed booking without handing them to a third party.

Open decision (inferred, not confirmed): what sets the sample hotel apart from other Clifton hotels. The content stresses comfort, convenience and personalised boutique service; treat that as the working story until the owner confirms one.

## Operating Context

- Shown to hotel stakeholders as a live demo, likely in a meeting or walkthrough, and browsed by guests on desktop and phone (inferred).
- Django REST Framework with PostgreSQL is the source of truth for room types, rooms, rates, availability and bookings.
- Hotel staff manage bookings in Django Admin. There is no separate staff dashboard and none is planned.
- `req-api.md` tracks every backend dependency the frontend needs; proposed endpoints are never presented as implemented.

## Capabilities and Constraints

- Phase 1 pages: Home, About (with policies), Rooms, Room details, Facilities, Gallery, Contact, and the booking flow (`/book`, `/book/confirmation`).
- Booking flow: dates and occupancy → available room types → rate plans → guest details → review → confirm → booking reference. Customers can change earlier choices without starting over.
- The frontend never calculates authoritative availability or prices, and never hardcodes rooms, rates or availability.
- No payment processing. Payment arrangements are confirmed by the hotel.
- Currently blocked by the backend: availability search, rate-plan pricing, server-side pricing on booking creation, and booking lookup by reference (`req-api.md` API-004 to API-007). The flow shows an honest "coming soon" state at those steps.
- Currency: Pakistani Rupee (PKR). Languages: English and Urdu (the site is English-only today).
- Stack: Next.js App Router, React, TypeScript, Tailwind CSS, shadcn/ui (base-ui), Lucide icons.

## Brand Commitments

- Hotel name: The Cove House Karachi. Tagline: "A Comfortable Stay in the Heart of Karachi."
- Boutique hotel with 20 rooms in Clifton, Karachi. Room types: Standard, Twin, Deluxe and Family.
- The "3-star" label is a sample classification, not an official rating, and must never be presented as official.
- Visual direction (owner's choice, 2026-12-11): the category standard, a clean international hotel-chain site (white, big photography, one blue action colour), executed at the craft level of citizenM and Moxy. The owner rejected the previous cream, serif and brass look as AI-generated, and declined Karachi-themed worlds (painted signboards, ajrak, Irani café, boarding pass).
- Voice (from the owner's copy): warm, plain and reassuring. The copy promises comfort, attentive service and a hassle-free booking experience.

## Evidence on Hand

- Hotel description, room descriptions, policies and contact details supplied by the owner, held in `content/site.ts`.
- Room types, bed configurations, amenities, capacities and nightly rates come from the live Django API.
- Sample photos from Unsplash in `public/images/` (credits in `public/images/CREDITS.md`). They are not photos of a real hotel.
- Address, phone, email, website, reception hours and policies are placeholder or sample values, and policies must be approved by hotel management before publication.
- None on hand: guest reviews, testimonials, awards, booking statistics, or conversion and OTA-commission figures. Do not fabricate any of these, including to make the direct-booking case.

## Product Principles

1. **The booking flow is the product.** Every page should lead naturally toward checking dates and booking; marketing pages support that, not the other way round.
2. **The backend is the truth.** Prices, availability and booking state come from Django. When something is not available yet, say so honestly instead of faking it.
3. **Earn guest trust at the moment of commitment.** Clear prices in PKR, visible cancellation terms and an explicit confirmation step matter more than decoration.
4. **Realistic, not invented.** It is a demo, but nothing presented as fact should be made up. Sample content stays labelled as sample.
5. **Simple and maintainable.** It is a POC: avoid unnecessary libraries, abstraction and features (no staff dashboard).

## Accessibility & Inclusion

No formal standard has been set by the owner. Working baseline (inferred): WCAG 2.2 AA contrast, full keyboard use of the booking flow, labelled form fields and screen-reader-announced selections, and mobile layouts that work well on phones.
