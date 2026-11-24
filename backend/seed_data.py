STAGES = ["Plan to Build", "Clear to Build", "Ready to Build"]
STATUSES = ["Live", "Live Data", "Live Pilot", "Live Training", "Piloting", "Pilot-Ready", "Prototype", "Coming Soon"]


def _m(*items):
    return [{"title": t, "text": x} for t, x in items]


def _s(*items):
    return [{"value": v, "label": l} for v, l in items]


SEED_APPS = [
    {
        "name": "Program Command Center", "slug": "program-command-center", "short_name": "PCC",
        "eyebrow": "Manufacturing Programs", "stage": "Plan to Build", "status": "Live", "status_detail": "", "enterprise": True,
        "tagline": "One live view of every manufacturing program, read from Oracle EBS and PD Cloud, from the daily build to the supplier about to slip.",
        "long_description": "",
        "modules": _m(("Plants", "Health, staffing and 90-day capacity load."),
                      ("Program hub", "Charter, RAID, BOM, CO/CCO and weekly reports."),
                      ("Production tier board", "Every unit, every station, every shift."),
                      ("Supplier exposure", "Short parts grouped by PD Cloud vendor.")),
        "stats": _s(("5", "plants tracked"), ("25+", "active programs"), ("100+", "units on the board"), ("200+", "users")),
        "replaces_heading": "What it replaces",
        "replaces": ["The Excel tier board", "The status-update email", "\u201cWhere does this part stand?\u201d threads"],
        "built_today": "Live Oracle EBS + PD Cloud data", "next": "Every IS program, plus the Mexico feeder plants into IS programs",
        "url": "[PCC URL]", "url_note": "VPN required",
    },
    {
        "name": "Data Center Installation Tracker", "slug": "data-center-installation-tracker", "short_name": "DCIT",
        "eyebrow": "Data Center Installation", "stage": "Ready to Build", "status": "Live", "status_detail": "DS9, Compass, Hut-8, Stack",
        "tagline": "Live visibility into every SmartRun, from receiving to L3 startup, updated by crews from the floor.",
        "long_description": "",
        "modules": _m(("Suites & SmartRuns", ""), ("Missing materials", ""), ("Shipments with photo evidence", ""),
                      ("Material staging", "Pelzer \u2192 Virginia Warehouse \u2192 Data Hall Laydown.")),
        "stats": _s(("72", "SmartRuns on DS9"), ("7", "install phases"), ("60+", "checklist activities"), ("3", "staging locations")),
        "replaces_heading": "What it replaces", "replaces": [],
        "built_today": "DS9 pilot on AWS ECS Fargate", "next": "Every IS installation",
        "url": "https://dctracker.vertiv.com", "url_note": "Mobile-friendly",
    },
    {
        "name": "Tier Execution Hub", "slug": "tier-execution-hub", "short_name": "TEH",
        "eyebrow": "Tier Meetings", "stage": "Ready to Build", "status": "Prototype", "status_detail": "",
        "tagline": "Tier 1\u20134 and Functional Tier meetings, moved from paper boards to live digital boards.",
        "long_description": "",
        "modules": _m(("Command Center", ""), ("Guided meetings", ""), ("Action plans", ""), ("Escalations & Andon", "")),
        "stats": _s(("5", "meeting types"), ("30", "digital boards"), ("8", "departments"), ("15-min", "line-stop rule")),
        "replaces_heading": "What it replaces", "replaces": ["Paper tier boards", "Actions lost between meetings"],
        "built_today": "", "next": "Real plant data, alerts, SSO, KPI feeds",
        "url": "[TEH URL]", "url_note": "",
    },
    {
        "name": "Warehouse Command Center", "slug": "warehouse-command-center", "short_name": "VWCC",
        "eyebrow": "Warehouse", "stage": "Clear to Build", "status": "Pilot-Ready", "status_detail": "", "enterprise": True,
        "tagline": "A digital twin of the warehouse: what we have, where it is, who it belongs to and where it goes next.",
        "long_description": "",
        "modules": _m(("Command Center", "8 live KPIs."), ("Warehouse map", ""), ("Inventory & inbound", ""), ("Production & outbound", "")),
        "stats": _s(("4", "Pelzer facilities"), ("48", "dock bays"), ("13", "zones per site"), ("9", "checks before ship")),
        "replaces_heading": "What it prevents",
        "replaces": ["Wrong-facility unloads", "Wrong-project allocation", "Wrong-site shipments", "Overdrawn quantities"],
        "built_today": "", "next": "Okta SSO, dock scheduling, read-only ERP feeds",
        "url": "[VWCC URL]", "url_note": "",
    },
    {
        "name": "Vertiv Logistic Engine", "slug": "vertiv-logistic-engine", "short_name": "VLE",
        "eyebrow": "Logistics", "stage": "Clear to Build", "status": "Piloting", "status_detail": "",
        "tagline": "One view of every truck: what's coming, what it carries, which facility and dock, and when it's unloaded.",
        "long_description": "Not a TMS, WMS or ERP replacement.",
        "modules": _m(("Dashboard & schedule", ""), ("Routing & dock picker", ""), ("Outbound & live map", ""), ("History", "")),
        "stats": _s(("3+1", "facilities"), ("14", "docks per facility"), ("5-sec", "updates"), ("2", "directions (in and out)")),
        "replaces_heading": "What it replaces", "replaces": ["Truck coordination by calls and spreadsheets"],
        "built_today": "", "next": "Okta SSO, Amazon RDS, AWS + WAF, ARB",
        "url": "[VLE URL]", "url_note": "",
    },
    {
        "name": "BILL \u2014 Build Intelligence & Learning Liaison", "slug": "bill", "short_name": "BILL",
        "eyebrow": "Engineering Knowledge", "stage": "Ready to Build", "status": "Live Training", "status_detail": "Engineers training the model",
        "tagline": "AI answers from controlled drawings, work instructions and BOMs, cited to the exact sheet.",
        "long_description": "",
        "modules": _m(("Ask BILL", ""), ("Highlight in drawing", ""), ("Training Mode", ""), ("Part index", "")),
        "stats": _s(("99", "documents indexed"), ("8,195", "searchable passages"), ("5", "SmartRun types"), ("1", "sheet-level citation per claim")),
        "replaces_heading": "What it replaces", "replaces": [],
        "built_today": "", "next": "Okta accounts; integration with Vega and models",
        "url": "[BILL URL]", "url_note": "",
    },
    {
        "name": "Capacity Command Center", "slug": "capacity-command-center", "short_name": "CAP",
        "eyebrow": "Plant Capacity", "stage": "Plan to Build", "status": "Prototype", "status_detail": "",
        "tagline": "A living, time-aware floor plan for Pelzer 1\u20133: assign bays to programs and see the impact before committing.",
        "long_description": "",
        "modules": _m(("Overview", ""), ("Floor planner", ""), ("What-If Lab", ""), ("Workbook import", "With cell-level provenance.")),
        "stats": _s(("3", "Pelzer plants"), ("24-mo", "Gantt"), ("13-wk", "demand view"), ("90-day", "conflict alerts")),
        "replaces_heading": "What it replaces", "replaces": [],
        "built_today": "", "next": "Validated P3 demand, approved floor geometry",
        "url": "[Capacity URL]", "url_note": "",
    },
    {
        "name": "Supplier360", "slug": "supplier360", "short_name": "S360",
        "eyebrow": "Supplier Performance", "stage": "Clear to Build", "status": "Prototype", "status_detail": "", "enterprise": True,
        "tagline": "One controlled workspace for supplier quality, commercial recovery and performance.",
        "long_description": "",
        "modules": _m(("Action center", ""), ("Rejections & 8D", ""), ("Invoice inbox", "Three-way match."), ("Scorecards & 360\u00b0 hubs", "")),
        "stats": _s(("8", "disciplines per 8D"), ("3-way", "invoice match"), ("A\u2013D", "supplier grades"), ("4", "measures per scorecard")),
        "replaces_heading": "Supports AP",
        "replaces": ["Approved claims handed to AP", "ERP reference attested before settlement"],
        "built_today": "", "next": "Read-only Oracle, PD Cloud, SharePoint, Snowflake",
        "url": "[Supplier360 URL]", "url_note": "",
    },
]
