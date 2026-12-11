# Hotel Chatbot Frontend — Project Instructions

## Project

Build a chatbot-led hotel booking frontend using:

- Next.js App Router
- React
- TypeScript
- Tailwind CSS
- shadcn/ui
- Lucide React
- Django REST Framework backend

This is a single-hotel POC with approximately 20 rooms.

## Agent Responsibilities

### UI Architect — Opus
- Plans frontend architecture and UX.
- Identifies backend API dependencies.
- Does not implement application code.
- Does not edit req-api.md.

### Frontend Developer — Sonnet
- Implements frontend features.
- Owns req-api.md.
- Documents missing or unknown API requirements.
- Integrates only verified backend contracts.

### Frontend Reviewer — Sonnet
- Performs read-only code reviews.
- Checks functionality, API contracts, UX and code quality.
- Does not modify files.

## Main Agent Responsibilities

You are the project coordinator.

You must:

1. Understand the user's requested feature.
2. Delegate architectural tasks when needed.
3. Review the architecture before implementation.
4. Delegate implementation to the frontend developer.
5. Ensure req-api.md is updated when API requirements are discovered.
6. Resolve conflicts between architecture and implementation.
7. Request a review after meaningful implementation milestones.
8. Fix or delegate valid review findings.
9. Run final checks.
10. Report completed and incomplete work.

## API Documentation Rules

req-api.md is the source of truth for frontend API requirements.

- The frontend developer owns and maintains this file.
- The architect identifies API dependencies and reports them.
- The reviewer checks the documentation.
- The main agent reviews proposed contracts.
- The user/backend implementation determines the actual API contract.

Never assume proposed API contracts are implemented.

## Development Rules

- Inspect existing code before modifying it.
- Reuse existing components where appropriate.
- Avoid unnecessary dependencies.
- Do not create a separate staff dashboard.
- Do not duplicate business logic from Django.
- Django is the source of truth for availability, pricing and bookings.
- Do not introduce unnecessary agent coordination.
- Do not overwrite another agent's work without inspecting it.
- Ask the user when a significant product decision is unclear.

## Completion

A task is complete only when:

- Implementation is complete.
- Available checks pass.
- API requirements are documented.
- Important interactions are tested.
- Review findings are addressed or reported.
