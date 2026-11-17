"""Upload local screenshots into object storage and attach them to apps. Usage: python import_screenshots.py <slug>..."""
import os
import sys
import requests

API = os.environ["API_URL"].rstrip("/") + "/api"
DIR = "/app/scripts/import"

SETS = {
    "tier-execution-hub": [
        ("TEH_1_command_center.jpeg", "Command Center"),
        ("TEH_2_tier2_meeting.jpeg", "Tier 2 meeting"),
        ("TEH_3_tier3_daily_kpis.jpeg", "Tier 3 daily KPIs"),
        ("TEH_4_escalations.jpeg", "Escalations"),
    ],
    "bill": [
        ("BILL_1_Overview.png", "Overview"),
        ("BILL_2_Ask_BILL.png", "Ask BILL"),
        ("BILL_3_Drawing_Viewer_Highlights.png", "Drawing viewer with highlights"),
        ("BILL_4_Train_BILL.png", "Train BILL"),
    ],
    "vertiv-logistic-engine": [
        ("VLE_1_Dashboard.jpg", "Dashboard: today's numbers, facility cards and live truck table"),
        ("VLE_2_Facility_Routing.jpg", "Facility Routing: Needs Routing column, facility columns and dock status board"),
        ("VLE_3_Live_Map.jpg", "Live Map: Pelzer plants, trucks coming in and trucks going out to sites"),
        ("VLE_4_Outbound.jpg", "Outbound: finished goods heading to customer sites"),
    ],
    "floor-capacity": [
        ("FC_overview.jpeg", "Overview"),
        ("FC_floor-planner.jpeg", "Floor planner"),
        ("FC_forecast.jpeg", "Capacity forecast"),
        ("FC_scenarios.jpeg", "Scenarios (What-If Lab)"),
    ],
}

s = requests.Session()
s.post(f"{API}/auth/login", json={"identifier": os.environ["ADMIN_USER"], "password": os.environ["ADMIN_PASS"]}).raise_for_status()
apps = {a["slug"]: a for a in s.get(f"{API}/admin/apps").json()}

for slug in sys.argv[1:]:
    app = apps[slug]
    shots = []
    for fname, caption in SETS[slug]:
        ctype = "image/png" if fname.endswith(".png") else "image/jpeg"
        with open(os.path.join(DIR, fname), "rb") as fh:
            r = s.post(f"{API}/admin/upload", files={"file": (fname, fh, ctype)})
        r.raise_for_status()
        shots.append({"path": r.json()["path"], "caption": caption})
    body = {k: v for k, v in app.items() if k not in ("id", "created_at", "updated_at")}
    body["screenshots"] = shots
    s.put(f"{API}/admin/apps/{app['id']}", json=body).raise_for_status()
    print(slug, "->", len(shots), "screenshots")
