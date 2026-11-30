# ISCT — Infrastructure Solutions Control Tower (PRD)

## Original problem statement
Build a web app called the Infrastructure Solutions Control Tower (ISCT) for Vertiv's Infrastructure Solutions (IS) business: a public landing page ("/") showcasing every Pelzer 27 prototype app, a signed-in portal ("/portal") with app tiles, and an admin ("/admin") for app CRUD, user management and an audit log. All app data lives in MongoDB (nothing hard-coded). Auth: admin-issued email/password accounts, hashed passwords, httpOnly cookies, lockout; structured for later Okta SSO. Dark premium industrial design (#121010, orange #F26B1D, Inter 800 headings with -2px tracking, TAKEAWAY/PURPOSE callouts, VERTIV wordmark). Seed 8 apps (PCC, DCIT, Tier Execution Hub, VWCC, VLE, BILL, Capacity Command Center, Supplier360) with placeholder URLs, screenshot placeholders, accessibility (4.5:1, keyboard, alt = caption), seed script + admin account.

User choices: admin sets temporary passwords (forced change at first sign-in); Emergent managed object storage; seeded admin username "admin" / password "vertiv2026" (email seth.cushing@compassx.com also accepted).

## Architecture
- Backend FastAPI: db.py, auth.py (local provider; issue_session() is the hook for a future Okta OIDC callback), storage.py (Emergent object storage), seed_data.py / seed.py (idempotent), server.py (routes under /api).
- Collections: apps, users (favorites, recent per user), login_attempts (IP+identifier lockout 5 fails / 15 min), files, audit, meta.
- Frontend React: pages Landing, AppDetail, Login, ChangePassword, Portal, Admin; components in isct/, landing/, portal/, admin/.
- Images served publicly via GET /api/files/{path} (PNG/JPEG/WEBP/GIF only).

## Implemented (2026-11-12)
- Landing: hero, DB-computed stat strip, Core IT flow + TAKEAWAY, stage flow (editable stage field), alternating app showcase with gallery/thumbnails/lightbox, roadmap table, footer; /apps/:slug detail.
- Portal: search, stage/status chips, favorites first, recently opened, Coming soon for non-http URLs, info side panel.
- Admin: app CRUD (all fields, icon upload, multi screenshot upload, captions, drag + arrow reorder, visibility, order), users (invite w/ temp password, role, deactivate/reactivate, reset password), audit log.
- Tested: iteration_1 backend 11/11, frontend all flows; sign-out redirect, blank module rows, backend must_change_password enforcement, SVG upload, CORS fixed afterwards.

## Implemented (2026-11-17)
- Screenshots (4 each, saved into object storage with captions) attached to Tier Execution Hub, BILL, Vertiv Logistic Engine; images re-hosted, not hotlinked. Script: /app/scripts/import_screenshots.py (source files in /app/scripts/import).
- New 9th app "Floor Capacity" (Plan & Build, Prototype, no URL yet) created from the pelzer-brief PDF, with 4 screenshots. User chose to keep it separate from app #7 Capacity Command Center.
- Gallery frame changed to 16:9 so screenshots are not cropped.
- Stages replaced everywhere (landing, portal chips, admin) with 3 buckets: Plan to Build (PCC, Capacity Command Center, Floor Capacity), Clear to Build (Supplier360, VWCC, VLE), Ready to Build (TEH, BILL, DCIT).
- Screenshots added for Warehouse Command Center (user PNGs), Capacity Command Center (captured from vertiv-capacity preview, 1600x900, Workbook data off) and Supplier360 (user-provided "Supplier Capacity Portal" PNGs, flagged). PCC and DCIT pending user PDFs.
- PCC screenshots added from 4 user uploads (browser address bar cropped off shots 2-4). DCIT pending.
- DCIT: 6 screenshots extracted from "Schedule & Assign Screenshots.pdf". Supplier Capacity Portal created as its own app (order 10, Clear to Build, Prototype, minimal details) with the 4 screenshots moved off Supplier360. Vertiv Plant Atlas added (order 11) from the other session's block; its screenshots show REAL plant data on the public landing page (user was warned).

- Polish pass: new `enterprise` flag + "Enterprise Layer." card under the 3 buckets (PCC, VWCC, Supplier360); statuses added Live, Piloting; roadmap table now App | Status | Next with read-only TAKEAWAY; PCC stat 200+ users, VPN note, Mexico feeder plants; DCIT Live + Mobile-friendly; BILL next Okta/Vega; VLE & Plant Atlas Piloting; DCIT now 11 screenshots (5 new links first).

- Iteration 2 (all pass): site password gate (Pelzer27!, cookie tied to password version, 20-try lockout), Open app removed everywhere (portal tile opens info panel, Recently viewed), End to End Visibility card with taglines, roadmap App|Status + Architecture card + big Takeaway, Plant Atlas "In ARB review", VLE Pilot-Ready "In ARB review queue", file cache + lazy images.

- PDF export: GET /api/export/pdf (whole portfolio, 14 pages, reportlab + Inter fonts in backend/fonts) and ?slug= for one app; buttons in hero and detail page. Admin "Claude Design brief" button (GET /api/admin/design-brief) builds a paste-ready prompt from current app records.

- PDF cover: "Prepared for" (optional, entered in Export dialog) + export date; footer shows export date. Export now downloads via API call (blob) so it works when the site and API are on different hosts. Supplier360: 6 real screenshots added.

- Vertiv OneCore Demand Planner added (order 12, Plan to Build, Prototype) with uploaded icon and 4 screenshots.

- Presentation mode at /present (site-password gated): full-screen slides (cover, Core IT, stages + E2E, one per app with screenshot switcher, closing takeaway + architecture); arrows/space/PageUp/Down/Home/End, F for full screen; "Present" button in hero. One Stack list now also has User access controls, In-app feedback module, Automated self-healing, AI: Vega integration (site, PDF, design brief).

- Header logo: real Vertiv logo (user upload, public asset URL, inverted + screen blend) replaces the text wordmark in site header, portal/admin header, login/gate and presentation mode. DCIT detail "DS9, Compass, Hut-8, Stack"; OCDP detail cleared; Plant Atlas "In ARB review queue".

- Logo replaced with inline SVG mark + VERTIV text (no external asset dependency) after user reported it not visible on demo; iteration_4 passed 100%. Sticky header opacity raised to 95%.

- All 12 apps now complete: filled Purpose, module one-liners, replaces lists and Built today for 9 apps from the overview PDFs (TEH, BILL) and the app screenshots; Supplier Capacity Portal stats set to structural counts from its screens. VLE overview PDF host returned 503, so VLE text came from its screenshots.

- PDF app pages re-laid out to remove dead space: stats now sit directly under the screenshots, followed by a Built today card sized to its text; Purpose added to the left column; "One stack. Every app." chips placed in whichever column has room (shown whole or not at all).

- PDF: Vertiv logo mark + VERTIV wordmark (vector, same shape as the site header) on every page header, plus a larger lockup on the cover.
- Rebuild prompt at /app/memory/REBUILD_PROMPT.md, served gated at /api/export/rebuild-prompt.

## Backlog
- P1: Okta SSO (OIDC) replacing local provider; fill in real app URLs + screenshots.
- P1: Delete-user endpoint; soft-delete orphaned files.
- P2: Stacked roadmap layout on phones; shadcn Select styling in admin; drag-reorder apps display order.
