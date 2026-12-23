# Frontend API Requirements

Purpose: Track backend API dependencies identified during frontend development.

## Status

- PENDING: Requirement identified.
- IN_PROGRESS: Backend implementation started.
- READY_FOR_INTEGRATION: Backend contract and endpoint verified.
- INTEGRATED: Frontend integration completed and tested.
- BLOCKED: Requires clarification or another dependency.

## Rules

1. Check existing Django endpoints before requesting new ones.
2. Do not duplicate existing API requirements.
3. Never present proposed endpoints as implemented endpoints.
4. Mark unknown details as TO BE CONFIRMED.
5. Backend contracts must be verified before integration.
6. Update existing entries when requirements change.

---

## API-001: Room types list

Status: INTEGRATED (verified against live backend, 2026-12-11)

Feature: Rooms page, room preview on the home page, room detail page.
Purpose: Show the room types the hotel sells, with Django as the source of truth for name, description, bed, capacity and amenities.

Method: GET

Endpoint: `/api/room-types/`

Authentication: None (AllowAny, no auth configured).

Path parameters:
- None.

Query parameters:
- None used. Standard DRF `?page=` pagination applies (PAGE_SIZE 10); 4 room types currently fit on one page, and the client follows `next` regardless.

Request body: None.

Expected response (verified):
`{count, next, previous, results: RoomType[]}` where RoomType is
`{id: number, name: string, name_display: string, description: string, bed_configuration: string, has_private_bathroom: boolean, amenities: string (comma-separated), min_capacity: number, max_capacity: number, capacity: string (e.g. "1-2")}`.
Live data: id 1 Standard, id 2 Deluxe, id 3 Twin, id 4 Family.

Validation: None (read-only).

Error handling: Frontend shows a "Rooms are temporarily unavailable" state on any network or non-2xx failure.

Frontend usage: `lib/api/rooms.ts` (`getRoomTypes`, `getRoomCatalog`), server-side only via `lib/api/django.ts`. Types in `types/api.ts`.

Backend verification:
- Serializer fields checked in `rooms/serializers.py`; response checked with curl against http://127.0.0.1:8000.

Notes:
- Data mismatch with hotel content: Django Standard bed is "1 Double Bed", hotel content says "1 Queen Bed". Frontend shows Django's value. Backend/hotel owner to reconcile.
- Amenities are one comma-separated string, not a list; frontend splits on commas. A structured list would be more robust (nice to have, not blocking).
- Room size and images are not in Django; they live in `content/site.ts` keyed by lower-cased `name`. A new room type added in Django will render without image or size until content is added.

---

## API-002: Room type detail

Status: INTEGRATED (verified against live backend, 2026-12-11)

Feature: `/rooms/[id]` page.
Purpose: Show one room type.

Method: GET

Endpoint: `/api/room-types/{id}/`

Authentication: None.

Path parameters:
- `id`: room type id (integer).

Query parameters: None.

Request body: None.

Expected response (verified): a single RoomType object, same fields as API-001.

Validation: Unknown id returns 404 (DRF default `{"detail": "..."}`). Frontend only calls this for numeric ids and maps 404 to `notFound()`.

Error handling: 404 shows the site not-found page; other failures show "Rooms are temporarily unavailable".

Frontend usage: `lib/api/rooms.ts` (`getRoomType`, `getRoomCatalogItem`).

Backend verification:
- Verified with curl for ids 1-4. 404 behaviour for an unknown id is the DRF default; Django returns 404 for id 999 (curl).

Notes: None.

---

## API-003: Rooms list (physical rooms and nightly rates)

Status: INTEGRATED (verified against live backend, 2026-12-11)

Feature: "From PKR X / night" label on room cards and room detail.
Purpose: Display-only lowest nightly rate per room type. Never used for booking totals or availability.

Method: GET

Endpoint: `/api/rooms/`

Authentication: None.

Path parameters: None.

Query parameters:
- `?page=N`. Pagination PAGE_SIZE 10; 20 rooms span 2 pages. The client follows `next` until exhausted. No server-side filter by room type or status was found, so all rooms are fetched and reduced in the frontend.

Request body: None.

Expected response (verified):
`{count, next, previous, results: Room[]}`; Room is
`{id: number, room_number: string, room_type: number (room type id), room_type_name: string, room_type_label: string, floor: number, price_per_night: string (decimal, e.g. "5000.00"), status: string (e.g. "available")}`.

Validation: None (read-only).

Error handling: If this call fails, room types still render with "Rate on request".

Frontend usage: `lib/api/rooms.ts` (`getRooms`, `lowestRateByType`).

Backend verification:
- Serializer checked; first page checked with curl (count 20).

Notes:
- `status` here is room housekeeping/inventory status, not date availability. The frontend does not infer availability from it.
- The frontend's "from" rate includes every room regardless of `status` (it does not filter out out-of-service rooms). A per-type `min_price` computed by Django (respecting room status) is preferred and would remove the need to fetch every room.
- Pagination assumption: the frontend follows `next` but rebuilds each request on its configured `DJANGO_API_URL` origin using only the `/api/...` path and query from `next` (Django builds `next` from the request Host header, which may differ from the configured URL). A `next` link whose path is not under `/api/`, or more than 50 pages, is treated as an error rather than returning partial data.
- Prices are per room, not per rate plan or per date. A real rate model (API-005) is needed for booking.
- Rooms of the same type may have different prices; the frontend shows the lowest as "from". A dedicated `min_price` on the room-type endpoint would avoid fetching every room (optional).

---

## API-004: Availability search

Status: INTEGRATED (verified against live backend, 2026-12-11)

Feature: Booking steps "Room", "Rate", "Guest details" and "Review" (all read the same result).
Purpose: Django decides which room types can be booked for a stay; the frontend never computes availability.

Method: GET

Endpoint: `/api/availability/`

Authentication: None. Rate limited to 120 requests/minute, keyed by client IP (all site traffic shares it, see API-008).

Query parameters: `check_in`, `check_out` (YYYY-MM-DD), `adults` (1-8), `children` (0-6, default 0), `rooms` (1-5, default 1). Booking creation names the last one `rooms_count`.

Response 200 (verified, not paginated):
`{check_in, check_out, nights, currency, results: [{room_type, room_type_name, available_rooms, rate_plans: [...]}]}`. `results: []` means nothing is bookable (shown as "No rooms available for these dates").

Errors: 400 `{field: [messages]}` (shown as "We could not search with those details" plus the first message); 429 (shown as "Too many searches right now"); network failure, timeout or 5xx (shown as "We could not load availability" with the reservations contact lines and a Try again link). Never retried automatically.

Frontend usage: `lib/api/availability.ts` (`searchAvailability`, server-only, 8 s timeout via `lib/api/django.ts`) is called from `app/book/page.tsx` for every step except "stay" (the stay step needs no availability, which saves rate-limit budget). The result is passed to `BookingFlow` and read by `room-step.tsx`, `rate-step.tsx`, `review-step.tsx` and `stay-summary.tsx`. Types: `AvailabilityResponse`, `AvailabilityResult` in `types/booking.ts`. The "online availability is coming soon" state has been removed.

Backend verification (live, 2027-01-10 to 2027-01-12, 2 adults, 1 room, through the rendered Next.js pages):
- 200 with Deluxe (4 rooms), Standard (6), Twin (6), Family (4), each with Flexible and Non-refundable plans.
- 8 adults + 6 children, 1 room: 200 with `results: []`, rendered as the empty state.
- Past check-in: Django 400 with a `check_in` field error (seen through the booking endpoint, same validators).
- With Django unreachable the page renders the error state with contact lines.

Notes:
- The frontend validates stay input locally (adults 1-8, children 0-6, rooms 1-5, max 30 nights, no past check-in in Asia/Karachi) before navigating; Django stays the authority and any 400 is displayed.
- Rooms in `maintenance` are excluded by Django; `occupied` and `reserved` do not block future dates.

---

## API-005: Rate plans with pricing

Status: INTEGRATED (verified against live backend, 2026-12-11)

Feature: Booking step "Rate".
Purpose: Show rate plans with Django-calculated prices.

Method / Endpoint: No separate endpoint. Rate plans are nested in each API-004 result as `rate_plans`.

Rate plan fields (verified): `{id, name, board_basis, cancellation_type ("flexible" | "non_refundable"), cancellation_terms, nightly_rate, total_price, currency}`. `nightly_rate` is per room; `total_price` covers all nights and all requested rooms. Amounts are decimal strings.

Frontend usage: `components/booking/steps/rate-step.tsx` lists the plans of the chosen room type; `board_basis` is mapped to a label (`room_only` is "Room only"; unknown values display raw). `cancellation_terms` is shown on the Rate and Review steps and on the confirmation page. Amounts are only formatted with `formatPkr`, never calculated. The selected plan is found by `lib/booking/selection.ts` (`findSelection`) from the URL `roomType` and `ratePlan` ids against the live result, so a stale or edited URL cannot show a price Django did not return.

Backend verification (live): Deluxe Flexible 7500.00/night, 15000.00 for 2 nights; Deluxe Non-refundable 6750.00/night, 13500.00; Standard from 4500.00.

Notes:
- Seeded prices and terms are sample values for the hotel owner to confirm (per backend). Taxes and fees are not modelled; TO BE CONFIRMED.
- The "From PKR X" on room cards (API-003) comes from `price_per_night` and differs from rate-plan prices (Non-refundable is 10% lower). Booking pages only use API-004/005 prices.

---

## API-006: Create booking

Status: INTEGRATED (verified against live backend, 2026-12-11)

Feature: Booking review and confirm.
Purpose: Django prices the stay, re-checks availability and creates the guest and booking in one transaction.

Method: POST

Endpoint: Django `/api/bookings/`. The browser calls our route handler `POST /api/bookings` (`app/api/bookings/route.ts`), which validates with zod (`lib/api/bookings.ts`, `createBookingSchema`), whitelists fields and forwards `{guest:{full_name,email,phone?}, room_type, rate_plan, check_in, check_out, adults, children, rooms_count, special_requests?}`. Prices and status are never sent. Empty phone and special requests are omitted.

Authentication: None. Django rate limit 30 requests/minute.

Response 201 (verified): `{booking_reference, status: "confirmed", guest, room_type, room_type_name, rate_plan, rate_plan_name, check_in, check_out, adults, children, rooms_count, nightly_rate, total_nights, total_price, currency, cancellation_type, cancellation_terms, special_requests}`. Type: `ConfirmedBooking`.

Error handling (route handler maps Django to `BookingApiResult` in `types/booking.ts`):
- 400: `guest.*` errors flattened to `full_name` / `email` / `phone`; date, occupancy, room and rate errors grouped as `stay`. Listed on the Review step with links back to Guest details or Stay.
- 409 with `code: "not_available"` only: the user is sent to the Room step with "Sorry, those rooms were just taken..." (`notice=not_available`).
- 429: "Your booking was not made. Please wait a minute..."; Confirm is usable again.
- Other 4xx (including a 409 without that code) and Django not configured: "We could not complete your booking" (not made) with contact lines.
- 5xx (including 502/504), timeout, dropped connection or an unreadable 2xx: the booking may have been created, so this is the "unknown outcome" state: "We could not confirm whether your booking was made". It asks the guest not to submit again, links to lookup and contact lines, and keeps Confirm disabled. The lock is saved in sessionStorage (keyed by room, rate, dates, occupancy and email) so a reload or navigation keeps it; "Start a new booking" clears it. A refused connection is reported the same way (the frontend cannot tell it from a timeout).
- Only 4xx and 429 are treated as "not made". In-flight double submit is blocked by a ref guard plus the disabled button.
- Route handler limits: 5 creates/minute per visitor IP and a 10 KB body cap (see API-008). `phone` and `special_requests` are optional in the route schema.
- No idempotency key: never auto-retried; Confirm is disabled while submitting.

Frontend usage: `components/booking/steps/review-step.tsx` (explicit Confirm click), `lib/booking/client.ts`, then redirect to `/book/confirmation?ref=<booking_reference>`. On success the tab keeps only `{booking_reference, email}` and the guest details are cleared before navigating. The email is not put in the URL.

Backend verification (live):
- 201 for Deluxe/Flexible 2027-01-10 to 2027-01-12, 2 adults: total 15000.00, status confirmed.
- 409 `{"detail": "The requested rooms are no longer available for these dates.", "code": "not_available"}` for 5 rooms of a type with 4 available (no booking created).
- 400 shapes: `{"guest": {"full_name": ["This field may not be blank."], "email": ["Enter a valid email address."]}}` and `{"adults": ["Ensure this value is less than or equal to 8."]}`; past check-in comes back through the route handler as `fieldErrors.stay`.
- Malformed bodies get 400 from the route handler before Django is contacted.
- 429 path implemented from the contract; not triggered live.
- Two real test bookings were created (Test Guest, test@example.com); see the task report for the references to clean up.

Known limitation: amounts are formatted as whole rupees (PKR has no minor unit in use here); if Django ever returns fractional amounts or another currency the display would round or mislabel them.

Notes: No payment is taken (none exists in the backend); the confirmation copy says so.

The backend sends no confirmation email (confirmed by the user on 2026-12-23), so the on-screen booking reference is the guest's only record. Frontend copy must not say or imply that an email is sent.

---

## API-007: Booking lookup by reference

Status: INTEGRATED (verified against live backend, 2026-12-11)

Feature: Booking confirmation page and "find my booking".
Purpose: Re-fetch a booking by reference plus email so a refresh or direct visit does not rely on client state.

Method: POST

Endpoint: Django `/api/bookings/lookup/`. The browser calls our route handler `POST /api/bookings/lookup` (`app/api/bookings/lookup/route.ts`) with `{booking_reference, email}` (zod-validated, forwarded unchanged).

Authentication: Reference plus guest email. Django rate limit 30 requests/minute.

Response 200: same shape as API-006. `status` may be `pending`, `confirmed`, `cancelled`, `checked_in`, `checked_out` or `expired`; all are labelled. Email match is case-insensitive.

Errors: 404 `{"detail": "Booking not found."}` for any mismatch, shown as "We could not find a booking with that reference and email"; 400, 429 and Django-down are mapped to messages (with contact lines when Django is down).

Frontend usage: `/book/confirmation` (`app/book/confirmation/page.tsx`, `components/booking/booking-confirmation.tsx`). The tab stores only `{booking_reference, email}` of the last created booking (sessionStorage, no other PII). The page looks up automatically only when the stored reference equals `?ref=`, then renders Django's response; otherwise it shows a form (reference + email). Nothing from storage is displayed unverified. "Clear my saved details" removes guest details, this record and any unknown-outcome lock.

Backend verification (live, through the route handler): lookup of a test booking with an upper-case email returned 200 with the full booking; a wrong email returned 404. The confirmation page fetches client-side, so the rendered result was not checked in a real browser session.

Notes: The customer-facing reference is still a long UUID (see Backend Decisions). No cancel or modify endpoint exists.

---

## API-008: Frontend access to Django (CORS and server-to-server)

Status: PENDING (BLOCKED on backend for the shared per-IP throttle, see Notes)

Feature: Frontend to Django transport.
Purpose: Record how the frontend talks to Django so hardening decisions are explicit.

Method: n/a

Endpoint: n/a

Authentication: None today.

Path parameters: None.

Query parameters: None.

Request body: None.

Expected response: n/a

Validation: n/a

Error handling: n/a

Frontend usage: All Django calls are made server-side from Next.js (`lib/api/django.ts`, `DJANGO_API_URL`, no `NEXT_PUBLIC` variable). The browser never calls Django, so CORS is not needed for the current pages.

Backend verification:
- No `django-cors-headers` or CORS settings in `config/settings.py` (checked). Not needed unless the browser calls Django directly.

Notes:
- Timeouts: every Next.js to Django request has an 8 second timeout and is not retried. Timeout, network failure, non-2xx or non-JSON responses all surface as "Rooms are temporarily unavailable" on the room pages.
- Pagination `next` links are re-based on the configured origin (see API-003).
- Booking APIs are proxied through Next.js route handlers (`app/api/bookings`, whitelisted fields, zod-validated, 10 KB body cap).
- **Shared throttle (OPEN, needs backend):** Django throttles by client IP and every request comes from the Next.js server, so Django's limits (availability 120/min, create 30/min, lookup 30/min) are shared by the whole site; one busy or abusive visitor can lock everyone out. Frontend mitigation, best-effort only: `lib/server/rate-limit.ts` is an in-memory fixed-window limiter per visitor IP (first `x-forwarded-for` value, else `x-real-ip`, else "unknown"): 5 creates/minute and 10 lookups/minute, answering with the same 429 shape. It is per process, resets on restart and is not shared across instances. The availability search is not limited by it. The route handlers also forward the visitor IP to Django as `X-Forwarded-For`, which has no effect today.
- **Backend request:** key DRF throttles on a trusted forwarded IP (e.g. configure the number of trusted proxies so `X-Forwarded-For` from the Next.js server is honoured), or accept a service token/header from the Next.js server that exempts or separately buckets it. Until then the shared limit remains. Status: BLOCKED on backend. Backend should still plan: restrict `ALLOWED_HOSTS`, add a shared secret or service token between Next.js and Django for write endpoints, and throttling (DRF throttle classes) on public endpoints. TO BE CONFIRMED.

---

## API-009: Unauthenticated CRUD on guests and bookings

Status: Fixed by backend 2026-12-11 per its doc (staff-only except create and lookup); no frontend work; not re-verified by the frontend

Feature: Data protection for guest and booking records.
Purpose: Prevent public read, edit or delete of guest PII and bookings.

Method: n/a

Endpoint: existing `/api/guests/` and `/api/bookings/` (and their `{id}` routes).

Authentication: Currently none (AllowAny, full CRUD, including list).

Path parameters: n/a

Query parameters: n/a

Request body: n/a

Expected response: n/a

Validation: n/a

Error handling: n/a

Frontend usage: None. The frontend deliberately does not use these endpoints.

Backend verification:
- Viewsets are full-CRUD with AllowAny in the checked source.

Notes: Suggested direction (TO BE CONFIRMED by the backend owner): restrict list/update/delete to staff or a service credential; expose only the create and lookup flows from API-006 and API-007 to the public path.

---

## API-010: Site content

Status: READY_FOR_INTEGRATION. The contract comes from the backend doc (`hotels-docs-rag/docs/frontend-api-requirements.md`, API-010) and was checked against the backend source (`content/serializers.py`, `content/views.py`, `content/urls.py`, `content/models.py`) on 2026-12-23. The frontend has not called this endpoint live.

Feature: Hotel details, contact, page text, facilities, policies, FAQs and photos.
Purpose: Replace the static content in `content/site.ts` and the hardcoded page text. Content is editable in Django admin.

Method: GET

Endpoint: `/api/content/` (Django, per the backend doc).

Authentication: None (`AllowAny`).

Path parameters:
- None.

Query parameters:
- None. The response is not paginated.

Request body: None.

Expected response (200, from `SiteContentSerializer` in the backend source):
```
{
  hotel: {name, short_name, tagline, type, category, location, address,
          short_description, long_description: string[], languages: string[], target_guests: string[],
          phone, email, website, reception_hours, enquiry_hours, instagram, facebook,
          sample_notice, policies_notice, total_rooms: number} | null,
  pages: {[slug]: {slug, title, description, body: string[], notice}},
  facilities: [{title, description, icon, group}],
  policies: [{title, items: string[]}],
  faqs: [{question, answer}],
  photos: [{placement: "hero"|"about"|"facilities"|"gallery", image: string, alt, caption}]
}
```

Code behaviour that differs from or extends the backend doc:
- `faqs` is in the code response but is missing from the doc's response shape. The frontend should expect it.
- `hotel` is `null` when there is no HotelInfo row. It never includes `id`.
- `hotel.total_rooms` is the count of physical `Room` rows, not room types.
- `long_description` is split on blank lines. `languages`, `target_guests` and `policies[].items` are split one item per line. `pages[].body` is split on blank lines.
- `pages` is an object keyed by slug. The backend doc lists `home`, `about`, `rooms`, `facilities`, `gallery` and `contact`. The code does not enforce that list, so which page rows exist is TO BE CONFIRMED.
- Ordering: `facilities`, `policies` and `faqs` are ordered by `order`, then id. `photos` are ordered by placement name alphabetically (`about`, `facilities`, `gallery`, `hero`), then `order`, then id. The doc's "lists are already in display order" holds within each group, not across all photos.
- `photos[].image` is an absolute URL, built from the request.

Validation: None (read-only).

Error handling: The backend defines no error body for this endpoint. Non-2xx responses, network failures, timeouts and non-JSON bodies are treated as "unavailable" by the frontend once integrated. Fallback copy is needed.

Frontend usage: Not integrated; `content/site.ts` is still the static source. `tel:` links and navigation stay in the frontend. Image URLs point at Django, so the Django host must be allowed for `next/image` before integration. `next.config.ts` was not checked against this yet.

Backend verification:
- Source checked on 2026-12-23 (files listed in the Status line). The shape matches the backend doc except for the `faqs` key above.
- The backend doc says `content/tests.py` covers the endpoint and that a response and an image URL were checked with curl. These are backend-reported. They were not re-run for this entry.

Notes:
- Address, phone, email, website, hours, policies and photos are placeholder or sample values. `sample_notice` and `policies_notice` carry the notice text.
- Media files are served by Django only when `DEBUG` is on (`config/urls.py`). Production needs a media server, or image URLs will fail.
- API-011 reads `HotelInfo` (phone, email, location) for its system prompt, so changes here also change chat answers.

---

## API-011: Chatbot

Status: INTEGRATED (verified against live Django and Gemini, 2026-12-23). The contract comes from the backend doc (`hotels-docs-rag/docs/frontend-api-requirements.md`, API-011) and was checked against the backend source (`llms/urls.py`, `llms/views.py`, `llms/serializers.py`, `llms/chat.py`, `llms/tools.py`, `llms/gemini.py`, `llms/models.py`, `bookings/serializers.py`, `config/settings.py`) on 2026-12-23. The backend doc reports a live run against Gemini on the same date; the frontend has not called this endpoint live.

Feature: Chat widget on the site.
Purpose: Let guests ask about the hotel, check availability and rates, and book, look up or cancel a booking in conversation. Django owns the conversation, the hotel knowledge and all prices; the frontend only shows messages.

Method: POST for sending a message (`/api/chat/`). GET for restoring a conversation (`/api/chat/{session_id}/`, see below).

Endpoint:
- `POST /api/chat/`
- `GET /api/chat/{session_id}/`

Authentication: None (`AllowAny`). The session id is the only secret (see Notes).
- POST is throttled by `ScopedRateThrottle` with scope `chat`: 20 requests/minute per client IP.
- GET is not throttled. `ChatHistoryView` sets no throttle class and the settings define no default throttle classes.

Path parameters:
- POST: none.
- GET: `session_id`, a UUID. A value that is not a UUID does not match the route (see Error handling).

Query parameters:
- None.

Request body (POST, JSON):
- `message`: string, required, 1 to 1000 characters after DRF trims surrounding whitespace. Whitespace-only input is rejected.
- `session_id`: UUID string, optional. Omit the key to start a new conversation. `null` is rejected with 400. A valid UUID that the server does not know starts a new conversation with a new id, which is returned in the response.
- Other fields are ignored by the backend. The frontend should still send only these two fields.

Example: `{"message": "Do you have a double room for 2 adults on 10 Jan?", "session_id": "<uuid>"}`

Expected response (POST, 200): `{session_id: uuid, reply: string, booking: Booking | null}`

- `booking` uses the same serializer as the API-006 201 response (`PublicBookingSerializer`). Fields: `booking_reference, status, guest: {full_name, email, phone}, room_type, room_type_name, rate_plan, rate_plan_name, check_in, check_out, adults, children, rooms_count, nightly_rate, total_nights, total_price, currency, cancellation_type, cancellation_terms, special_requests`. The guest `id` is removed. `currency` is the configured currency (PKR).
- `booking` is set only when a tool in that turn touched a booking: `confirm_booking` (status `confirmed`), `lookup_booking` (current status) or `confirm_cancellation` (status `cancelled`). If several ran in one turn, the last one wins.
- `booking` is `null` for every other message, including the summary shown before a booking or cancellation is confirmed.
- `status` alone does not say which action ran. A lookup of a booking that is already cancelled also returns `cancelled`.

Expected response (GET, 200): `{session_id, messages: [{role: "user" | "model", text, created_at}]}`, ordered by `created_at` then id. Only the guest's text and the model's final replies are stored. Tool calls, tool results and `booking` objects are not returned. `created_at` is an ISO 8601 datetime.

Session handling:
- Store `session_id` and send it with every message (the frontend uses sessionStorage, see Frontend usage). A missing or unknown id starts a new conversation.
- A session is created before the reply is generated. If that first request fails, the session row is deleted. Keep the same id for retries once a reply has been received.
- Messages are stored only after a reply is returned. A failed request stores nothing.
- The model sees the last 10 stored messages (guest and model text together, so about 5 exchanges) plus up to 4 knowledge passages for the current message.
- A pending booking or cancellation is stored on the session. It expires 15 minutes after it was prepared. It can be confirmed only in a message after the one that showed the summary.

Validation:
- `message`: required, 1 to 1000 characters after trimming.
- `session_id`: optional UUID, not `null`.
- Validation errors use DRF's `{field: [messages]}` shape.

Error handling (POST):
- 400 `{field: [messages]}`: `message` missing, blank or over 1000 characters; `session_id` not a UUID or `null`.
- 429: throttled (20/min per client IP). The body is DRF's default throttle response and a `Retry-After` header. The body shape is not part of the backend contract, so it is TO BE CONFIRMED.
- 503 `{"detail": "The assistant is busy right now. Please try again in a minute."}`: Gemini returned 429, 503 or 504 for every model tried, or a Gemini call timed out (20 s per call). Show `detail` and let the guest retry.
- 503 `{"detail": "The assistant is unavailable right now. Please try again later."}`: `GEMINI_API_KEY` is not set.
- 502 `{"detail": "The assistant is unavailable right now. Please try again later."}`: any other Gemini API error. Show `detail`.
- Other statuses (for example 500 from an uncaught server error) are not in the contract. Treat them as a generic failure.

Error handling (GET):
- 404 `{"detail": "Not found."}`: unknown session id (DRF's default for `get_object_or_404`).
- A path that is not a UUID does not match the route. Django's default 404 response is returned, which is probably not JSON. TO BE CONFIRMED.

Reply format: Plain text with line breaks and simple `- ` lists; render newlines. The model may occasionally use `**bold**`; use a minimal markdown renderer or strip it. No headings or HTML. The backend prompt asks for plain text, and the code does not post-process replies.

Booking flow as the guest sees it:
1. The guest gives dates and adults. The bot shows options and prices (from Django, in PKR).
2. The guest picks a room type and rate plan, and gives a full name and email (phone optional).
3. The bot shows a summary and asks to confirm. It books only after the guest says yes in a later message. The pending summary expires after 15 minutes.
4. The reply gives the booking reference, and `booking` is set. A booking card can be shown from it. The reference is `booking.booking_reference`. Payment is at the hotel.
5. Lookup needs the reference and the booking email. Cancellation needs the same, and asks for confirmation first. The outcome (free, one-night charge or no refund) comes from `bookings/cancellation.py`.

Latency:
- The backend doc says replies typically take 3 to 15 s, because the model may call several tools. This figure is the backend's report, not something the code enforces.
- Code limits: each Gemini call has a 20 s timeout (`REQUEST_TIMEOUT_MS`). A message may use up to 5 model rounds (`MAX_ROUNDS`). When a model is busy or times out, up to 3 models are tried in the first round.
- The frontend needs a timeout of at least 60 s and a typing indicator. The worst case in the code is about 160 s (20 s embedding, 3 models x 20 s in the first round, then 4 rounds x 20 s).
- Do not retry automatically. A retry can repeat a booking step.

Frontend usage (built 2026-12-23):
- UI: `components/chat/` (widget mounted in `app/layout.tsx`, on every page). State: `lib/chat/store.ts`. Reply formatting: `lib/chat/format.ts`. Types: `types/chat.ts`.
- The browser calls only our route handlers: `POST /api/chat` (`app/api/chat/route.ts`) with `{message, session_id?}`, and `POST /api/chat/history` (`app/api/chat/history/route.ts`) with `{session_id}`. POST keeps the id out of URLs and request logs. `lib/api/chat.ts` (server-only) calls Django. Only `message` and `session_id` are forwarded; `session_id` is omitted, never `null`.
- Route limits per visitor IP: 8 sends/minute, 20 history reads/minute, 10 KB body cap. `Cache-Control: no-store`.
- Timeouts: Django send 90 s, route `maxDuration` 100 s, browser 105 s (the hosting proxy must allow at least 100 s). History: Django 8 s, browser 15 s.
- A malformed `booking` object is dropped and the reply is still shown.
- Storage: sessionStorage key `cove-house-chat-v1` holds `sessionId`, a count of exchanges known to be stored, any in-flight or unconfirmed message text, and the unconfirmed texts the guest chose to move on from. Messages and booking cards are never stored. Closing the tab ends access to the chat.
- A message is never resent automatically. History is read on first opening the panel, and on "Check for a reply". A reply counts as recovered only if the last user message in history matches the unconfirmed one and the history holds more user messages than the known count plus any identical abandoned texts; absence proves nothing.

Frontend error mapping (`POST /api/chat`). "Session" means a `session_id` was sent: only then can a turn have confirmed a booking or cancellation, so a lost response is treated as possibly processed.

| Django result | No session | Session | Route status |
|---|---|---|---|
| Valid 200 | reply | reply | 200 |
| 400 and other 4xx | `invalid` | `invalid` | 400 |
| 429 | `rate_limited` | `rate_limited` | 429 |
| 502/503 with string `detail` | `assistant_error` | `assistant_error`, `maybeProcessed` (guest warned) | 503 |
| 500, other 5xx, 502/503 without `detail` | `unavailable` | `unknown_outcome` | 503 / 504 |
| Timeout, dropped connection, unreadable 200 | `unavailable` | `unknown_outcome` | 503 / 504 |
| `DJANGO_API_URL` not set | `unavailable` | `unavailable` | 503 |

On `unknown_outcome` the composer is locked until the reply is recovered, or the guest chooses "Keep chatting", offered only after history has been read successfully (or when no session is left to check). A failed check says so and leaves the lock. History 404 is shown as "no longer available"; other history failures offer retry or a new chat (confirmed first if an outcome is still unknown, with the warning and contact lines kept visible).

Tested live (2026-12-23) against real Django and Gemini through the Next.js dev server:
- Hotel question, room rates, availability, booking, and cancellation, through `POST /api/chat`. Prices matched API-004. Replies took 4 to 17 s.
- Booking lookup with its card, and restore after a reload, through the widget in a headless browser. The session id did not appear in browser URLs or the console.
- Error and lost-reply states were not triggered live; they are covered by the mock tests below.

Tested (2026-12-23) against `scripts/mock-chat-django.mjs` with a production build:
- HTTP: validation and body cap, two-field forwarding, send and history limits, each error trigger with and without a session, unconfigured backend, the 90 s timeout.
- Headless Brave: send, double submit, booking cards, formatting and Urdu direction, errors, reply recovery, reload, New chat, keyboard and Escape handling, 360 px layout.
- Not tested: a real phone keyboard, a screen reader.

Backend requests (proposed changes, not implemented):
1. Most valuable: if Gemini fails after `ctx.booking` is set, return 200 with the booking and a fallback reply instead of 502/503.
2. Lock the pending action while confirming, so two concurrent "yes" messages cannot confirm twice.
3. Accept the history session id in a header or request body; `GET /api/chat/{id}/` writes the secret to Django's access log.
4. State (and enforce) a maximum response time.

Backend verification:
- Checked against the source on 2026-12-23: `llms/urls.py`, `llms/views.py`, `llms/serializers.py`, `llms/chat.py`, `llms/tools.py`, `llms/gemini.py`, `llms/models.py`, `bookings/serializers.py` and `config/settings.py`.
- Request limits, response fields, the `booking` rule, the pending-confirmation gate, the 10-message context, the 15-minute expiry and the status codes match the backend doc.
- The backend doc reports a live run against Gemini on 2026-12-23. The frontend's own live run is described above.

Notes:
- Timeout: Django calls default to 8 s (`lib/api/django.ts`); the chat send passes 90 s. The backend worst case is longer, so the backend owner should confirm the maximum time to expect (TO BE CONFIRMED).
- A timeout while confirming a booking or a cancellation has an unknown outcome. The backend may already have created or cancelled the booking. Never resend automatically. Show a "could not confirm" state, ask the guest not to repeat the action, and point them to lookup (which needs the reference and email) and to the hotel contact.
- GET history cannot settle that outcome. Messages are written only after a reply completes. If Gemini fails after `confirm_booking` ran, the booking exists but the request returns 503 and nothing is stored. The backend does not roll back tool effects.
- Throttling: the 20/min limit is keyed by client IP. All traffic arrives from the Next.js server, so the limit applies to the **whole site** (see API-008). Revisit before real traffic.
- `session_id` is the only secret. Keep it out of page URLs (no `?session=` in the address bar), out of logs and out of analytics. Anyone with the id can read the conversation through GET, and the history can include the guest's name and email. The browser never calls Django directly (see API-008).
- Chat history retention: TO BE CONFIRMED. Chat sessions and messages persist in Django. No expiry or deletion job was found in `llms/`.
- Gemini quota: the free tier is shared by the whole site. Paid quota is TO BE CONFIRMED.
- The bot always answers in English (changed 2026-12-23) and declines unrelated topics. The hotel content it relies on (address, phone, policies) is placeholder data, see API-010.
- The booking reference is a UUID today. See Pending Backend Decisions.

---

## Integration Summary

| API ID | Feature | Status |
|---|---|---|
| API-001 | Room types list | INTEGRATED (verified) |
| API-002 | Room type detail | INTEGRATED (verified) |
| API-003 | Rooms list (display-only "from" rates) | INTEGRATED (verified) |
| API-004 | Availability search | INTEGRATED (verified) |
| API-005 | Rate plans with pricing | INTEGRATED (verified) |
| API-006 | Booking create | INTEGRATED (verified) |
| API-007 | Booking lookup by reference | INTEGRATED (verified) |
| API-008 | CORS and server-to-server access (shared throttle) | PENDING (BLOCKED on backend for throttle keying) |
| API-009 | Unauthenticated guest and booking CRUD | Fixed by backend (no frontend work) |
| API-010 | Site content | READY_FOR_INTEGRATION |
| API-011 | Chatbot | INTEGRATED (verified) |

## Pending Backend Decisions

- Currency: DECIDED. PKR. Frontend formats with `Intl.NumberFormat` (display only). Price responses now state `currency`.
- Customer-facing booking reference format: OPEN. Today it is a UUID (`booking_reference`). Decide whether to keep the UUID or add a short human-friendly code (e.g. `COVE-8K3F2Q`) for phone and email use.
- Booking status on creation: DECIDED by backend. `confirmed` immediately; the confirmation page says the booking is confirmed only when status is `confirmed`.
- Source of room size, images and structured amenities: OPEN. Currently held in the frontend `content/site.ts`; decide whether Django should own them.
- Standard room bed text ("1 Double Bed" in Django vs "1 Queen Bed" in hotel content): OPEN, reconcile in one place.
- Cancellation text: Django now returns `cancellation_terms` per rate plan (sample wording, shown by the frontend). Payment and other policy text: OPEN (static frontend content).
- Static copy vs Django amenities: OPEN. Frontend facilities and page text say every room has a private bathroom, air conditioning and Wi-Fi (from the hotel's content), while Django `amenities` is per room type and could differ (e.g. no AC listed for a type). Decide which is authoritative so the static claims cannot contradict the room pages.
- Taxes and fees: OPEN. Whether prices include them and how they are itemised.
- Chat history retention (API-011): OPEN, TO BE CONFIRMED. Chat sessions and messages persist with no expiry or deletion in the backend code. Decide how long to keep them and whether guests can ask for deletion.
- Gemini quota for the chat assistant (API-011): OPEN, TO BE CONFIRMED. The free-tier quota is shared by the whole site and causes "busy" replies (503). Decide whether to move to paid quota.
