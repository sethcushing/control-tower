# Rebuild prompt: Infrastructure Solutions Control Tower (ISCT)

Build "Infrastructure Solutions Control Tower" (ISCT), a full-stack web app (React + FastAPI + MongoDB) that is the front door to Vertiv's Pelzer 27 operations apps. It has a password-gated public showcase, a signed-in portal, an admin console, a full-screen presentation mode and a PDF export. Rebuild it exactly as described below.

## 1. Access and security
- Site gate: every showcase page (/, /apps/:slug, /present, PDF export, file/screenshot URLs) sits behind one shared site password: Pelzer27!
  - POST /api/gate checks it and sets a 30-day httpOnly cookie.
  - Lock out an IP for 15 minutes after 5 wrong tries.
  - Signing in to the portal also grants the gate.
  - The gate screen shows the Vertiv logo, the heading "Access password" and the line "Enter the Pelzer 27 access password to view the ISCT app portfolio."
- Accounts: email/password with bcrypt hashes and httpOnly access and refresh cookies. Users sign in with "Username or email". There is no public sign-up; the login page says "Accounts are issued by your ISCT administrator."
  - 5 failed logins lock the account for 15 minutes.
  - Two roles: admin and user.
  - Admins invite users and set a temporary password. The user must change it on first sign-in (/change-password: "Your administrator issued a temporary password. Choose a new one to continue.").
  - Admins can reset passwords and deactivate users.
- Seed one admin account with username "admin" and a password I'll give you [ADMIN PASSWORD]. Its owner email is [ADMIN EMAIL]. Store both in test_credentials only, never on a page.
- Audit log: record every admin action (app create/edit/delete, uploads, user invite/reset/deactivate) with who, what and when.
- File storage: use Emergent-managed object storage for screenshots and app icons. Serve files through GET /api/files/{path}, behind the gate.

## 2. Design system (dark premium industrial, Vertiv)
- Font: Inter (400–800). Headings are extra-bold with tight negative letter-spacing. Eyebrows are small uppercase labels, bold and widely letter-spaced.
- Colors:
  - Dark theme: ink #121010 (page background), ember #4B230D (warm glow), surface #1E1916, line #3A322C, text #F2F1EE, mute #ADA59D.
  - Orange accent: #F26B1D. Darker orange for light sections: #B4480B.
  - Light sections: paper #F2F1EE, card #FBFAF8, linel #E2DED9, dtext #171412 and a dark-muted grey.
- Hero glow: a radial ember glow from the top-right corner. Behind the hero sits a huge outlined "ISCT" watermark on the right.
- Buttons are pill-shaped: solid orange ("btn-orange") and outlined ("btn-outline").
- Status pill: orange, uppercase, showing "STATUS · status detail".
- Header: sticky, semi-opaque ink with backdrop blur (more opaque over light sections). Left: the white Vertiv logo plus "ISCT · Infrastructure Solutions Control Tower". Right: Portal / Sign in.
- Footer text: "Vertiv · Pelzer 27 · Internal. Screenshots may show sample data."
- Rises in with staggered entrance animations. Fully responsive (mobile-first). data-testid on every interactive element.
- Never show an "Open app" button anywhere, including the portal. App URLs are stored but not shown as launch links.

## 3. Public landing page (/), in this order
1. Hero
   - Eyebrow: "Vertiv · Infrastructure Solutions".
   - H1: "Infrastructure Solutions **Control Tower.**" ("Control Tower." in orange).
   - Subline: "One front door to the apps that run Pelzer 27, from drawing to data hall."
   - Buttons: Open the Portal → /portal; See the apps (smooth scroll); Export PDF; Present → /present.
2. Stat strip (3 columns): [app count] "Apps in the portfolio" · "Pelzer 1–4" "Program footprint" · "Read · Enrich · Support" "Operating model".
3. "How ISCT works" section, titled "Built Beside Core IT, Not Inside It."
   - Five cards joined by arrows (horizontal on desktop, vertical on mobile):
     - CORE IT / "System of record." / "Oracle EBS, PD Cloud, BOM Convergence, ERP. Transactions live here." (solid orange card)
     - 01 Read / "Pull live data from core systems."
     - 02 Enrich / "Add the process around it: tier boards, RAID, staging, docks, field progress."
     - 03 Support / "Catch errors before they reach a transaction."
     - BACK IN CORE IT / "Accurate transactions." / "Accurate transactions, entered by their owners, in the systems that own them." (orange outline card)
   - Takeaway callout: "No ISCT app posts transactions to core IT. Orders, receipts, BOMs and financials stay in the systems that own them."
4. "The value chain" section, titled "From Drawing To Data Hall." (light paper background)
   - Three stage cards, "Stage 01/02/03": Plan to Build, Clear to Build, Ready to Build. Each lists its non-enterprise apps as anchor links to that app's showcase block (show the short name for long names, and drop anything after " — ").
   - Below them, a dark full-width card: eyebrow "Across every stage", title "End to End Visibility.", subline "Supports Plan, Clear and Ready to Build."
   - Inside it, a 3-column grid of the enterprise apps (enterprise = true). Each shows its name and tagline.
5. "The portfolio" section, titled "Every App, One Front Door."
   - One showcase block per visible app, in order. Each block has:
     - Big orange index number, eyebrow, name with a trailing period, status pill and tagline.
     - 4 numbered modules (bold title plus muted one-liner), then the replaces heading with its bullet list.
     - A screenshot gallery: large 16:9 main image, never cropped (object-contain), caption, clickable thumbnails and a lightbox.
     - 4 stat cards.
     - A "Learn more" link to /apps/:slug.
   - If an app has no screenshots, show a "Screenshots coming soon" placeholder frame instead.
6. "Roadmap" section, titled "From Prototype To Enterprise." (light background), on a 12-column grid:
   - Left (7 columns): a table with columns App | Status. It shows "Status · status_detail" and each app name links to its details page.
   - Right (5 columns): a dark card with eyebrow "Architecture", title "One Stack. Every App." and a single-column list of icon rows:
     - React UI
     - FastAPI · Python
     - AWS infrastructure
     - Read-only: Oracle ERP · PD Cloud · Snowflake
     - Okta tile integrated
     - User access controls
     - In-app feedback module
     - Automated self-healing
     - AI: Vega integration
   - Below both, a big takeaway panel with a left orange border and the glow background:
     - Eyebrow: "Takeaway".
     - Headline: "Built fast. Built secure. **Built with the floor.**"
     - Text: "These apps move at prototype speed with an enterprise mindset: security first, reusable by design, and automated, self-healing software. Nothing here competes with core IT. It validates, in real time and with real users, exactly what the future system needs, defined inside today's process."
     - Pill chips: Speed, Security-first, Self-healing, Reusable by design, Real users, real time.

## 4. App details page (/apps/:slug)
- "Back to ISCT" link, then the full showcase block.
- A Purpose callout (long_description).
- "Core modules" with the full one-liners.
- The stats, the replaces list and the Built today text.
- The screenshot gallery with lightbox.
- An "Export PDF" button for this app only.
- Show "App not found." when the slug is unknown.

## 5. Portal (/portal, signed in)
- Greeting with the user's name, a search box and filter chips for stage and status.
- A grid of app tiles (icon or initials, name, status pill, eyebrow). Clicking a tile opens a side info panel with the tagline, modules, stats and a "Learn more" link. There is no "Open app" button.
- Favorites (star) and a "Recently viewed" row, both stored per user.
- Empty state: "No apps match these filters."
- User menu: Portal, Admin (admins only), Change password, Sign out.

## 6. Admin (/admin, admins only) — header "ISCT Admin", tabs: Apps · Users · Audit
- Apps
  - List of apps with order, visibility and status. You can add, edit and delete apps (delete asks for confirmation).
  - The editor covers every field:
    - name, slug, short_name, eyebrow
    - stage (one of the 3), status, status_detail
    - tagline, long_description (Purpose)
    - 4 modules (title + text) and 4 stats (value + label)
    - replaces_heading and replaces (one per line)
    - built_today, next
    - url and url_note (both stored only)
    - icon upload/remove
    - visible toggle, enterprise toggle ("End to End Visibility"), order
  - Screenshot manager: upload multiple images, add captions, reorder, delete.
  - A "Design brief" button opens a dialog with a ready-to-copy prompt for a Claude Design session. The prompt is generated live from the current app data, stages, stack and takeaway (GET /api/admin/design-brief), and has a Copy button.
- Users: invite (name, email, role, temporary password), reset password, activate/deactivate.
- Audit: newest-first log of admin actions.
- Statuses allowed: Live, Live Data, Live Pilot, Live Training, Piloting, Pilot-Ready, Prototype, Coming Soon.

## 7. Presentation mode (/present)
- A full-screen slide deck on an ink background. Slides in order:
  1. Cover: hero text and the 3 stats.
  2. Core IT flow: the 5 cards and the takeaway.
  3. Stages: the 3 stage cards plus the "Across every stage · End to End Visibility." box listing the enterprise apps and their taglines.
  4. One slide per app. Left side: index, eyebrow, name, status pill, tagline and a 2×2 module grid. Right side: the screenshot (object-contain) with bar-style thumbnails to switch shots, and 4 stat cards below.
  5. Closing: the takeaway headline and text, the pillar chips and the "One Stack. Every App." architecture card.
- Controls:
  - Keyboard: Right / PageDown / Space go to the next slide; Left / PageUp go to the previous one; Esc exits.
  - A bottom control bar with prev, next, a "n / total" counter, a full-screen toggle (Fullscreen API) and exit.

## 8. PDF export (GET /api/export/pdf?slug=&prepared_for=, gated)
- Built server-side with ReportLab, using the bundled Inter fonts and the same dark palette, on landscape Letter pages. The frontend downloads it through the same API client so the gate cookie is sent.
- Every page has a chrome:
  - Top: "V E R T I V" on the left, "ISCT · Infrastructure Solutions Control Tower" on the right.
  - Footer: "Vertiv · Pelzer 27 · Internal. Screenshots may show sample data. · Exported {Month D, YYYY}" and the page number.
- Pages in order:
  1. Cover: eyebrow, H1, subline, an optional "Prepared for {name}" block plus an "Exported {date}" block (asked for in a small dialog before downloading), and the 3 stats.
  2. Stage page: 3 stage cards plus the End to End Visibility box.
  3. One page per app (layout below).
  4. Closing page: the takeaway plus the stack.
- App page layout:
  - Left column (300pt): number, eyebrow, name, status pill, tagline, 4 numbered modules, the replaces list and Purpose. Then the "One stack. Every app." chips, shown here if the whole list fits.
  - Right column: the 16:9 main screenshot with its caption, up to 4 thumbnails, then 4 stat cards directly underneath, then an orange-bordered "Built today" card sized to its text. If the chips didn't fit on the left, show them here, and only when the whole list fits.
- The single-app export contains only that app's page.

## 9. Seed data (seed idempotently by slug; order = list order; visible = true)
Stages: Plan to Build, Clear to Build, Ready to Build. Fields: name | short_name | eyebrow | stage | status · status_detail | enterprise | tagline | Purpose (long_description) | modules | stats | replaces heading: items | built today | next | url (url_note).

1. Program Command Center | PCC | Manufacturing Programs | Plan to Build | Live | enterprise
   - Tagline: One live view of every manufacturing program, read from Oracle EBS and PD Cloud, from the daily build to the supplier about to slip.
   - Purpose: One live view of every manufacturing program, read from Oracle EBS and PD Cloud. Read-only: it never posts transactions back to core IT.
   - Modules: Plants — Health, staffing and 90-day capacity load. / Program hub — Charter, RAID, BOM, CO/CCO and weekly reports. / Production tier board — Every unit, every station, every shift. / Supplier exposure — Short parts grouped by PD Cloud vendor.
   - Stats: 5 plants tracked / 25+ active programs / 100+ units on the board / 200+ users
   - What it replaces: The Excel tier board; The status-update email; "Where does this part stand?" threads
   - Built today: Live Oracle EBS + PD Cloud data
   - Next: Every IS program, plus the Mexico feeder plants into IS programs
   - URL: [PCC URL] (VPN required)
   - Screenshot captions: Programs: every active program across plants; Smart Run 2: product progress by station; Work Stations: Pelzer 3 Stack Miner Smart Runs board; Material Shortage: material inventory across plants and programs
2. Data Center Installation Tracker | DCIT | Data Center Installation | Ready to Build | Live · DS9, Compass, Hut-8, Stack
   - Tagline: Live visibility into every SmartRun, from receiving to L3 startup, updated by crews from the floor.
   - Purpose: One live picture of installation progress, materials and shipments for every suite, updated by crews from the floor.
   - Modules: Suites & SmartRuns — Every SmartRun by suite, with checklist progress, WIP and blocked units. / Missing materials — Blockers and missing parts logged against the SmartRun they hold up. / Shipments with photo evidence — In-transit, past-ETA and shortage status, with photo evidence and missing-items sign-off. / Material staging — Pelzer → Virginia Warehouse → Data Hall Laydown.
   - Stats: 72 SmartRuns on DS9 / 7 install phases / 60+ checklist activities / 3 staging locations
   - What it replaces: Spreadsheet installation trackers; Status calls to find out what is blocked; Untracked material moves from warehouse to suite
   - Built today: DS9 pilot on AWS ECS Fargate
   - Next: Every IS installation
   - URL: https://dctracker.vertiv.com (Mobile-friendly)
   - Screenshot captions: Dashboard; Suites; Unit checklist; Warehouse inventory; Shipments; Schedule list: Past Due, This Week and Next Week groups; Quick update sheet: SmartRun activity status, note, lead and date; Saved: the schedule list refreshes in place; Warehouse Move: picking Suite as the destination; SmartRun picker: choosing the Suite lists its SmartRuns; Confirmed: quantity moved from warehouse stock to the SmartRun
3. Tier Execution Hub | TEH | Tier Meetings | Ready to Build | Prototype
   - Tagline: Tier 1–4 and Functional Tier meetings, moved from paper boards to live digital boards.
   - Purpose: Digitizes Tier 1–4 and Functional Tier daily management meetings while keeping the agendas, KPI boards, action plans and escalation process from the existing tier templates.
   - Modules: Command Center — Meetings, open and overdue actions, escalations and KPI health per tier. / Guided meetings — Agenda with section and meeting timers, notes, participants and live boards. / Action plans — One shared record per issue across tiers; unresolved actions carry forward. / Escalations & Andon — 15-minute line-stop rule, 30/60/90/120-minute checkpoints and red/amber/green Andon.
   - Stats: 5 meeting types / 30 digital boards / 8 departments / 15-min line-stop rule
   - What it replaces: Paper tier boards; Actions lost between meetings
   - Built today: Prototype with clearly labeled demonstration data; CSV export and print-to-PDF
   - Next: Real plant data, alerts, SSO, KPI feeds
   - URL: [TEH URL]
   - Screenshot captions: Command Center; Tier 2 meeting; Tier 3 daily KPIs; Escalations
4. Warehouse Command Center | VWCC | Warehouse | Clear to Build | Pilot-Ready | enterprise
   - Tagline: A digital twin of the warehouse: what we have, where it is, who it belongs to and where it goes next.
   - Purpose: A digital twin of the Pelzer warehouses that checks facility, project and site before material moves or ships.
   - Modules: Command Center — 8 live KPIs. / Warehouse map — Interactive floor plan of bays and zones with live item status. / Inventory & inbound — Inventory by customer, project and material, with receiving and inspection. / Production & outbound — Production tracker, outbound shipping and QR label scanning.
   - Stats: 4 Pelzer facilities / 48 dock bays / 13 zones per site / 9 checks before ship
   - What it prevents: Wrong-facility unloads; Wrong-project allocation; Wrong-site shipments; Overdrawn quantities
   - Built today: Command center, warehouse map, inventory, inbound, production, outbound and QR label scanning on demo data
   - Next: Okta SSO, dock scheduling, read-only ERP feeds
   - URL: [VWCC URL]
   - Screenshot captions: Command Center; Warehouse map; Location mismatch; Destination validation
5. Vertiv Logistic Engine | VLE | Logistics | Clear to Build | Pilot-Ready · In ARB review queue
   - Tagline: One view of every truck: what's coming, what it carries, which facility and dock, and when it's unloaded.
   - Purpose: Not a TMS, WMS or ERP replacement.
   - Modules: Dashboard & schedule — Expected, on-site, awaiting-unload, unloading and completed trucks today. / Routing & dock picker — Needs Routing queue with a suggested facility and live dock status. / Outbound & live map — Finished goods heading to customer sites, and every truck on the map. / History — Searchable shipment history.
   - Stats: 3+1 facilities / 14 docks per facility / 5-sec updates / 2 directions (in and out)
   - What it replaces: Truck coordination by calls and spreadsheets
   - Built today: Dashboard, truck schedule, facility routing, outbound, live map and shipment history
   - Next: Okta SSO, Amazon RDS, AWS + WAF, ARB
   - URL: [VLE URL]
   - Screenshot captions: Dashboard: today's numbers, facility cards and live truck table; Facility Routing: Needs Routing column, facility columns and dock status board; Live Map: Pelzer plants, trucks coming in and trucks going out to sites; Outbound: finished goods heading to customer sites
6. BILL — Build Intelligence & Learning Liaison | BILL | Engineering Knowledge | Ready to Build | Live Training · Engineers training the model
   - Tagline: AI answers from controlled drawings, work instructions and BOMs, cited to the exact sheet.
   - Purpose: Answers only from controlled documents, cited to the exact sheet. Engineer corrections become trusted knowledge.
   - Modules: Ask BILL — Streamed, concise answers with clickable [S#] citations. / Highlight in drawing — Cited tags and part numbers boxed on the sheet; search any tag. / Training Mode — Engineers approve or correct answers; corrections become trusted [T#] knowledge. / Part index — Every part number, tag and drawing number, and every place it appears.
   - Stats: 99 documents indexed / 8,195 searchable passages / 5 SmartRun types / 1 sheet-level citation per claim
   - What it replaces: Opening sheet after sheet to find one tag or cable part number; Build knowledge that lives only in engineers' heads
   - Built today: 99 documents indexed, login-protected, nightly backup at 2 AM ET
   - Next: Okta accounts; integration with Vega and models
   - URL: [BILL URL]
   - Screenshot captions: Overview; Ask BILL; Drawing viewer with highlights; Train BILL
7. Capacity Command Center | CAP | Plant Capacity | Plan to Build | Prototype
   - Tagline: A living, time-aware floor plan for Pelzer 1–3: assign bays to programs and see the impact before committing.
   - Purpose: Answers "can we take this order?" by checking demand against plant capacity before commitments are made.
   - Modules: Overview — Executive KPIs and a global plant map. / Floor planner — Week-by-week capacity grid for each plant. / What-If Lab — Scenario planning to see the impact before committing. / Workbook import — With cell-level provenance.
   - Stats: 3 Pelzer plants / 24-mo Gantt / 13-wk demand view / 90-day conflict alerts
   - What it replaces: Taking orders without a capacity check; Capacity plans spread across workbooks
   - Built today: Executive dashboard, global capacity planner, plant detail, scenario planning and Demand & BoM
   - Next: Validated P3 demand, approved floor geometry
   - URL: [Capacity URL]
   - Screenshot captions: Executive Dashboard: Global Plant Map; Pelzer: week-by-week capacity grid; Demand & BoM: rough-cut capacity across assembly and feeder sites; Pelzer BoM: META-01 changes vs base
8. Supplier360 | S360 | Supplier Performance | Clear to Build | Prototype | enterprise
   - Tagline: One controlled workspace for supplier quality, commercial recovery and performance.
   - Purpose: One controlled workspace for supplier quality, cost recovery and the hand-off to AP.
   - Modules: Action center — Open 8D claims, PPAP, inspections and recovery queued, ordered by urgency. / Rejections & 8D — Rejections tracked through all 8 disciplines. / Invoice inbox — Three-way match. / Scorecards & 360° hubs — A–D supplier grades and a 360° hub per supplier.
   - Stats: 8 disciplines per 8D / 3-way invoice match / A–D supplier grades / 4 measures per scorecard
   - Supports AP: Approved claims handed to AP; ERP reference attested before settlement
   - Built today: View-only demo on sample data; Oracle and PD Cloud connections not yet live
   - Next: Read-only Oracle, PD Cloud, SharePoint, Snowflake
   - URL: [Supplier360 URL]
   - Screenshot captions: Action center; Rejections & 8D; Invoice inbox: three-way match; Supplier scorecards; Supplier 360° hub; AP workbench
9. Floor Capacity | FC | Floor & Capacity Planning | Plan to Build | Prototype
   - Tagline: A living, time-aware floor and capacity plan for Pelzer 1, 2 and 3: assign bays to programs and see the impact before committing.
   - Purpose: Internal planning prototype. Figures are provisional workbook assumptions awaiting confirmation.
   - Modules: Command-center overview — Enterprise KPIs, three plant tiles with live floor heatmaps, demand vs. capacity. / Interactive floor planner — Draw, move, resize, split and merge zones; assign programs, validated against every overlapping reservation. / Capacity forecast — Demand vs. effective capacity. / Programs & What-If Lab — Tables, Gantt, status history and scenario planning.
   - Stats: 3 Pelzer plants / 3 plan views (Current, Forecast, What-If) / 13-wk demand view / 90-day conflict alerts
   - What it prevents: Committing bays to programs without seeing the impact; Overlapping zone reservations; Manual workbook reconciliation
   - Built today: Overview, floor planner, forecast, workbook import and What-If Lab on provisional workbook data
   - Screenshot captions: Overview; Floor planner; Capacity forecast; Scenarios (What-If Lab)
10. Supplier Capacity Portal | SCP | Supplier Capacity | Clear to Build | Prototype
    - Tagline: Reserve supplier capacity against demand and track holds, supplier responses and confirmed commitments in one place.
    - Purpose: Reserves supplier capacity against demand, so holds, supplier responses and confirmed commitments are tracked in one place.
    - Modules: Operations overview — Demand vs. confirmed capacity and the action queue. / Reservations — Capacity holds per supplier, with response tracking. / CRA reports — Batch CRA snapshot reports. / Supplier workspace — Where suppliers respond to holds and confirm capacity.
    - Stats: 6 overview KPIs / 4 action-queue lanes / 7 workspace areas / 2 sides: Vertiv and supplier
    - What it replaces: Capacity holds tracked over email; Commitments with no single status
    - Built today: Operations overview, reservations, suppliers, reports and imports on sample data
    - Screenshot captions: Operations overview; Reservation detail (DEMO-007); 1st Batch CRA report; Supplier workspace
11. Vertiv Plant Atlas | VPA | Manufacturing Footprint | Plan to Build | Piloting · In ARB review queue
    - Tagline: Global manufacturing plant intelligence with a Digital Plant Passport for every plant: footprint, headcount, leadership, KPI owners, launches and data health in one place.
    - Purpose: One trusted, editable plant record built from the Manufacturing Site Roster. Not an ERP, MES or HR system replacement.
    - Modules: Global Overview — World map of all plants with region, headcount and status totals / Digital Plant Passport — Full profile per plant with photos, PET teams, edit history and a printable briefing / Plant Atlas & Comparison — Search, filter and compare up to 4 plants side by side / Data Health & Sync — Non-destructive workbook import, source conflicts and a review queue
    - Stats: 45 plants tracked / 34 active plants / 11 planned plants / 20,070 recorded headcount
    - What it replaces: Scattered plant roster spreadsheets; Manually built plant briefing decks; Emailing around to find plant leaders and KPI owners
    - Built today: Manufacturing Site Roster workbook (7 sheets + Launch Readiness Teams), manual edits with full history
    - Next: Power BI, ERP and HR connectors; Okta SSO
    - URL: https://plant-atlas-1.emergent.host (Login required (admin-created accounts))
    - Screenshot captions: Global Overview with the plant footprint map; Plant Atlas cards with completeness and headcount; Digital Plant Passport for Anderson, SC; Data Health & Sync: import, conflicts and review queue
12. Vertiv OneCore Demand Planner | OCDP | Demand Planning | Plan to Build | Prototype
    - Tagline: Plans OneCore MW demand against independently managed quarterly capacity, with STAT provision allocation, scenario comparison, reconciliation and design-specific equipment requirements.
    - Purpose: Replaces spreadsheet-only OneCore planning. Not an ERP, CRM or procurement system.
    - Modules: Demand vs Capacity — Quarterly stacked demand, capacity line, shortfalls and drill-down / Demand Plan & Provisions — Move or split MW with impact preview; allocate actuals to STAT provisions / Scenarios — Imported baseline, Working Plan and what-ifs with compare and publish / Equipment — BOM mapping, execution phases and requirement states by project, design and quarter
    - Stats: 39 planning records / 16 quarters planned / 1,782.5 MW total shortfall / 4 design BOMs
    - What it replaces: Manual quarterly capacity math in Excel; Untracked moves of demand between quarters; Provisions counted twice alongside actual projects; Spreadsheet totals that don't match row status
    - Built today: OneCore tracker.xlsx snapshot (Consolidated View + 4 BOM tabs), Excel and PDF exports
    - Next: Complete the BOM mappings and execution phases, then add inventory, PO and lead-time data
    - URL: https://onecore-planner--3o1656w9.preview.emergentagent.com (Login required (Admin / Planner / Viewer))
    - Has a custom app icon; I will upload it.

## 10. Assets I will provide
- The Vertiv logo (white mark) for the header, the gate screen and the login page.
- The screenshots for each app, in the caption order listed above, plus the OneCore icon. I'll attach them after the first build so you can import them through the admin screenshot manager. Until then, show the "Screenshots coming soon" placeholder.

## 11. Done when
- The gate blocks every showcase page and the PDF until the password is entered.
- Login, forced password change, the portal (search, filters, favorites, recent) and admin (apps CRUD, screenshots, users, audit, design brief) all work.
- Presentation mode runs full screen with keyboard navigation.
- The full PDF and the single-app PDF both export with the layout above.
- Nothing anywhere shows an "Open app" button.
- Everything is tested at desktop and mobile widths.
