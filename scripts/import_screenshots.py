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
    "warehouse-command-center": [
        ("VWCC_1-command-center.png", "Command Center"),
        ("VWCC_2-warehouse-map.png", "Warehouse map"),
        ("VWCC_3-location-mismatch.png", "Location mismatch"),
        ("VWCC_4-destination-validation.png", "Destination validation"),
    ],
    "capacity-command-center": [
        ("CAP_1.jpeg", "Executive Dashboard: Global Plant Map"),
        ("CAP_2.jpeg", "Pelzer: week-by-week capacity grid"),
        ("CAP_3.jpeg", "Demand & BoM: rough-cut capacity across assembly and feeder sites"),
        ("CAP_4.jpeg", "Pelzer BoM: META-01 changes vs base"),
    ],
    "supplier360": [
        ("S360real_action-center.png", "Action center"),
        ("S360real_8d-rejections.png", "Rejections & 8D"),
        ("S360real_invoice-inbox.png", "Invoice inbox: three-way match"),
        ("S360real_scorecards.png", "Supplier scorecards"),
        ("S360real_supplier-hub.png", "Supplier 360° hub"),
        ("S360real_ap-workbench.png", "AP workbench"),
    ],
    "program-command-center": [
        ("PCC_1.png", "Programs: every active program across plants"),
        ("PCC_2.png", "Smart Run 2: product progress by station"),
        ("PCC_3.png", "Work Stations: Pelzer 3 Stack Miner Smart Runs board"),
        ("PCC_4.png", "Material Shortage: material inventory across plants and programs"),
    ],
    "data-center-installation-tracker": [
        ("DCIT_new_dashboard.png", "Dashboard"),
        ("DCIT_new_suites.png", "Suites"),
        ("DCIT_new_unit-checklist.png", "Unit checklist"),
        ("DCIT_new_warehouse-inventory.png", "Warehouse inventory"),
        ("DCIT_new_shipments.png", "Shipments"),
        ("DCIT_1.png", "Schedule list: Past Due, This Week and Next Week groups"),
        ("DCIT_2.png", "Quick update sheet: SmartRun activity status, note, lead and date"),
        ("DCIT_3.png", "Saved: the schedule list refreshes in place"),
        ("DCIT_4.png", "Warehouse Move: picking Suite as the destination"),
        ("DCIT_5.png", "SmartRun picker: choosing the Suite lists its SmartRuns"),
        ("DCIT_6.png", "Confirmed: quantity moved from warehouse stock to the SmartRun"),
    ],
    "supplier-capacity-portal": [
        ("S360_01-operations-overview.png", "Operations overview"),
        ("S360_02-reservation-detail.png", "Reservation detail (DEMO-007)"),
        ("S360_03-cra-snapshot-report.png", "1st Batch CRA report"),
        ("S360_04-supplier-workspace.png", "Supplier workspace"),
    ],
    "vertiv-plant-atlas": [
        ("VPA_overview.png", "Global Overview with the plant footprint map"),
        ("VPA_atlas.png", "Plant Atlas cards with completeness and headcount"),
        ("VPA_passport.png", "Digital Plant Passport for Anderson, SC"),
        ("VPA_health.png", "Data Health & Sync: import, conflicts and review queue"),
    ],
    "vertiv-onecore-demand-planner": [
        ("OCDP_1.jpg", "Demand vs capacity overview with KPIs and attention items"),
        ("OCDP_2.jpg", "Quarterly planning timeline grouped by status"),
        ("OCDP_3.jpg", "STAT provisions: reserved, allocated and remaining MW"),
        ("OCDP_4.jpg", "Executive view with largest shortfalls and demand mix"),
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
