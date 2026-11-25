import asyncio
import hmac
import logging
import os
import re
import uuid
from pathlib import Path
from contextlib import suppress
from datetime import datetime, timezone
from typing import List, Optional

from fastapi import FastAPI, APIRouter, Depends, HTTPException, Request, Response, UploadFile, File
from pydantic import BaseModel, Field
from pymongo import ASCENDING, DESCENDING, IndexModel
from starlette.middleware.cors import CORSMiddleware

from db import db, client
import auth
from auth import get_current_user, require_admin, optional_user, require_site_access
from seed import run_startup_seed
from seed_data import STAGES, STATUSES
import storage
from pdf_export import build_pdf

logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(name)s - %(levelname)s - %(message)s")
logger = logging.getLogger(__name__)

INDEXES: dict[str, list[IndexModel]] = {
    "apps": [IndexModel([("id", ASCENDING)], name="id", unique=True),
             IndexModel([("slug", ASCENDING)], name="slug", unique=True),
             IndexModel([("order", ASCENDING)], name="order")],
    "users": [IndexModel([("id", ASCENDING)], name="id", unique=True),
              IndexModel([("username", ASCENDING)], name="username", unique=True, sparse=True),
              IndexModel([("email", ASCENDING)], name="email", unique=True, sparse=True)],
    "login_attempts": [IndexModel([("identifier", ASCENDING)], name="identifier", unique=True)],
    "files": [IndexModel([("storage_path", ASCENDING)], name="storage_path")],
    "audit": [IndexModel([("at", DESCENDING)], name="at_desc")],
}


async def ensure_indexes() -> None:
    for collection, models in INDEXES.items():
        for model in models:
            try:
                await db[collection].create_indexes([model])
            except Exception as exc:
                logger.error("ensure_indexes(%s.%s): %s", collection, model.document["name"], exc)


app = FastAPI(title="ISCT")
api = APIRouter(prefix="/api")
APP_PROJ = {"_id": 0}
SLUG_RE = re.compile(r"^[a-z0-9]+(?:-[a-z0-9]+)*$")
IMAGE_TYPES = {"image/png", "image/jpeg", "image/webp", "image/gif"}
MAX_UPLOAD = 10 * 1024 * 1024
FILE_CACHE: dict = {}


def cache_put(path: str, value):
    if len(FILE_CACHE) >= 200:
        FILE_CACHE.pop(next(iter(FILE_CACHE)))
    FILE_CACHE[path] = value


def now():
    return datetime.now(timezone.utc).isoformat()


async def audit(actor: dict, action: str, target: str, details: str = ""):
    await db.audit.insert_one({"id": str(uuid.uuid4()), "actor": actor.get("username") or actor.get("email"),
                               "action": action, "target": target, "details": details, "at": now()})


# ---------- Models ----------
class Module(BaseModel):
    title: str = ""
    text: str = ""


class Stat(BaseModel):
    value: str = ""
    label: str = ""


class Screenshot(BaseModel):
    path: str
    caption: str = ""


class AppIn(BaseModel):
    name: str = Field(min_length=1)
    slug: str = Field(min_length=1)
    short_name: str = ""
    eyebrow: str = ""
    stage: str
    status: str
    status_detail: str = ""
    tagline: str = ""
    long_description: str = ""
    modules: List[Module] = []
    stats: List[Stat] = []
    replaces_heading: str = "What it replaces"
    replaces: List[str] = []
    built_today: str = ""
    next: str = ""
    url: str = ""
    url_note: str = ""
    icon: str = ""
    screenshots: List[Screenshot] = []
    order: int = 0
    visible: bool = True
    enterprise: bool = False


class LoginIn(BaseModel):
    identifier: str
    password: str


class GateIn(BaseModel):
    password: str


class ChangePasswordIn(BaseModel):
    current_password: str
    new_password: str = Field(min_length=8)


class UserCreate(BaseModel):
    email: str = Field(min_length=3)
    name: str = ""
    role: str = "viewer"
    temp_password: str = Field(min_length=8)


class UserUpdate(BaseModel):
    name: Optional[str] = None
    role: Optional[str] = None
    active: Optional[bool] = None


class ResetIn(BaseModel):
    temp_password: str = Field(min_length=8)


def validate_app(data: AppIn):
    if not SLUG_RE.match(data.slug):
        raise HTTPException(422, "Slug must be lowercase letters, numbers and dashes")
    if data.stage not in STAGES:
        raise HTTPException(422, "Unknown stage")
    if data.status not in STATUSES:
        raise HTTPException(422, "Unknown status")


# ---------- Auth ----------
@api.post("/auth/login")
async def login(body: LoginIn, request: Request, response: Response):
    ident = body.identifier.strip().lower()
    key = auth.client_key(request, ident)
    await auth.check_lockout(key)
    user = await db.users.find_one({"$or": [{"username": ident}, {"email": ident}]})
    if not user or not user.get("password_hash") or not auth.verify_password(body.password, user["password_hash"]):
        await auth.record_failure(key)
        raise HTTPException(401, "Invalid username/email or password")
    if not user.get("active", True):
        raise HTTPException(403, "This account has been deactivated")
    await auth.clear_failures(key)
    await db.users.update_one({"id": user["id"]}, {"$set": {"last_login": now()}})
    auth.issue_session(response, user["id"])
    auth.issue_gate(response)
    return auth.public_user(user)


@api.get("/gate")
async def gate_status(request: Request):
    return {"ok": await auth.has_site_access(request)}


@api.post("/gate")
async def gate_unlock(body: GateIn, request: Request, response: Response):
    key = auth.client_key(request, "__site_gate__")
    await auth.check_lockout(key)
    if not hmac.compare_digest(body.password.encode(), os.environ["SITE_PASSWORD"].encode()):
        await auth.record_failure(key, max_failed=20)
        raise HTTPException(401, "Incorrect password")
    await auth.clear_failures(key)
    auth.issue_gate(response)
    return {"ok": True}


@api.post("/auth/refresh")
async def refresh(request: Request, response: Response):
    user_id = auth.refresh_session(request, response)
    user = await db.users.find_one({"id": user_id, "active": True}, {"_id": 0})
    if not user:
        auth.clear_session(response)
        raise HTTPException(401, "Not authenticated")
    return {"ok": True}


@api.post("/auth/logout")
async def logout(response: Response):
    auth.clear_session(response)
    return {"ok": True}


@api.get("/auth/me")
async def me(user: dict = Depends(get_current_user)):
    return auth.public_user(user)


@api.post("/auth/change-password")
async def change_password(body: ChangePasswordIn, user: dict = Depends(get_current_user)):
    full = await db.users.find_one({"id": user["id"]})
    if not auth.verify_password(body.current_password, full["password_hash"]):
        raise HTTPException(400, "Current password is incorrect")
    await db.users.update_one({"id": user["id"]}, {"$set": {"password_hash": auth.hash_password(body.new_password), "must_change_password": False}})
    return {"ok": True}


# ---------- Public ----------
@api.get("/public/config")
async def config():
    return {"stages": STAGES, "statuses": STATUSES}


@api.get("/public/apps", dependencies=[Depends(require_site_access)])
async def public_apps():
    return await db.apps.find({"visible": True}, APP_PROJ).sort("order", 1).to_list(500)


@api.get("/apps/{slug}", dependencies=[Depends(require_site_access)])
async def app_detail(slug: str, user=Depends(optional_user)):
    doc = await db.apps.find_one({"slug": slug}, APP_PROJ)
    if not doc or (not doc.get("visible") and not user):
        raise HTTPException(404, "App not found")
    return doc


@api.get("/files/{path:path}", dependencies=[Depends(require_site_access)])
async def serve_file(path: str):
    record = await db.files.find_one({"storage_path": path, "is_deleted": False})
    if not record:
        raise HTTPException(404, "File not found")
    cached = FILE_CACHE.get(path)
    if not cached:
        cached = await asyncio.to_thread(storage.get_object, path)
        cache_put(path, cached)
    data, ctype = cached
    return Response(content=data, media_type=record.get("content_type") or ctype,
                    headers={"Cache-Control": "private, max-age=86400"})


# ---------- Portal ----------
async def load_file(path: str):
    if path not in FILE_CACHE:
        cache_put(path, await asyncio.to_thread(storage.get_object, path))
    return FILE_CACHE[path]


@api.get("/export/pdf", dependencies=[Depends(require_site_access)])
async def export_pdf(slug: Optional[str] = None, prepared_for: str = ""):
    apps = await db.apps.find({"visible": True}, APP_PROJ).sort("order", 1).to_list(500)
    if slug:
        idx = next((i for i, a in enumerate(apps) if a["slug"] == slug), None)
        if idx is None:
            raise HTTPException(404, "App not found")
        apps = [{**apps[idx], "_index": idx + 1}]
    for a in apps:
        for s in a.get("screenshots", [])[:5]:
            await load_file(s["path"])
    date = datetime.now(timezone.utc).strftime("%B %d, %Y").replace(" 0", " ")
    pdf = await asyncio.to_thread(build_pdf, apps, STAGES, lambda p: FILE_CACHE[p], bool(slug), prepared_for, date)
    name = f"ISCT_{slug}.pdf" if slug else "ISCT_Portfolio.pdf"
    return Response(content=pdf, media_type="application/pdf", headers={"Content-Disposition": f'attachment; filename="{name}"'})


@api.get("/export/rebuild-prompt", dependencies=[Depends(require_site_access)])
async def rebuild_prompt():
    text = (Path(__file__).parent.parent / "memory" / "REBUILD_PROMPT.md").read_text()
    return Response(content=text, media_type="text/plain; charset=utf-8")


# ---------- Portal ----------
@api.get("/portal/apps")
async def portal_apps(user: dict = Depends(get_current_user)):
    apps = await db.apps.find({}, APP_PROJ).sort("order", 1).to_list(500)
    return {"apps": apps, "favorites": user.get("favorites", []), "recent": user.get("recent", [])}


@api.post("/portal/favorites/{app_id}")
async def toggle_favorite(app_id: str, user: dict = Depends(get_current_user)):
    favs = user.get("favorites", [])
    favs = [f for f in favs if f != app_id] if app_id in favs else favs + [app_id]
    await db.users.update_one({"id": user["id"]}, {"$set": {"favorites": favs}})
    return {"favorites": favs}


@api.post("/portal/opened/{app_id}")
async def mark_opened(app_id: str, user: dict = Depends(get_current_user)):
    if not await db.apps.find_one({"id": app_id}):
        raise HTTPException(404, "App not found")
    recent = [app_id] + [r for r in user.get("recent", []) if r != app_id]
    await db.users.update_one({"id": user["id"]}, {"$set": {"recent": recent[:8]}})
    return {"recent": recent[:8]}


# ---------- Admin: apps ----------
@api.get("/admin/apps")
async def admin_apps(_: dict = Depends(require_admin)):
    return await db.apps.find({}, APP_PROJ).sort("order", 1).to_list(500)


@api.post("/admin/apps")
async def create_app(body: AppIn, admin: dict = Depends(require_admin)):
    validate_app(body)
    if await db.apps.find_one({"slug": body.slug}):
        raise HTTPException(409, "Slug already in use")
    doc = {**body.model_dump(), "id": str(uuid.uuid4()), "created_at": now(), "updated_at": now()}
    await db.apps.insert_one(doc)
    await audit(admin, "app.create", body.name)
    doc.pop("_id", None)
    return doc


@api.put("/admin/apps/{app_id}")
async def update_app(app_id: str, body: AppIn, admin: dict = Depends(require_admin)):
    validate_app(body)
    existing = await db.apps.find_one({"id": app_id})
    if not existing:
        raise HTTPException(404, "App not found")
    if await db.apps.find_one({"slug": body.slug, "id": {"$ne": app_id}}):
        raise HTTPException(409, "Slug already in use")
    new = body.model_dump()
    changed = [k for k, v in new.items() if existing.get(k) != v]
    await db.apps.update_one({"id": app_id}, {"$set": {**new, "updated_at": now()}})
    await audit(admin, "app.update", body.name, ", ".join(changed) or "no changes")
    return await db.apps.find_one({"id": app_id}, APP_PROJ)


@api.delete("/admin/apps/{app_id}")
async def delete_app(app_id: str, admin: dict = Depends(require_admin)):
    existing = await db.apps.find_one({"id": app_id})
    if not existing:
        raise HTTPException(404, "App not found")
    await db.apps.delete_one({"id": app_id})
    await db.users.update_many({}, {"$pull": {"favorites": app_id, "recent": app_id}})
    await audit(admin, "app.delete", existing["name"])
    return {"ok": True}


@api.post("/admin/upload")
async def upload(file: UploadFile = File(...), admin: dict = Depends(require_admin)):
    if file.content_type not in IMAGE_TYPES:
        raise HTTPException(415, "Only PNG, JPEG, WEBP or GIF images are allowed")
    data = await file.read()
    if len(data) > MAX_UPLOAD:
        raise HTTPException(413, "Image must be 10 MB or smaller")
    ext = file.filename.rsplit(".", 1)[-1].lower() if "." in file.filename else "png"
    path = f"{storage.APP_NAME}/uploads/{uuid.uuid4()}.{ext}"
    result = await asyncio.to_thread(storage.put_object, path, data, file.content_type)
    await db.files.insert_one({"id": str(uuid.uuid4()), "storage_path": result["path"], "original_filename": file.filename,
                               "content_type": file.content_type, "size": result.get("size", len(data)),
                               "is_deleted": False, "uploaded_by": admin["id"], "created_at": now()})
    await audit(admin, "file.upload", file.filename)
    return {"path": result["path"]}


# ---------- Admin: users ----------
def _clean_role(role: str):
    if role not in ("admin", "viewer"):
        raise HTTPException(422, "Role must be admin or viewer")
    return role


@api.get("/admin/users")
async def list_users(_: dict = Depends(require_admin)):
    users = await db.users.find({}, {"_id": 0, "password_hash": 0}).sort("created_at", 1).to_list(1000)
    return [auth.public_user(u) for u in users]


@api.post("/admin/users")
async def invite_user(body: UserCreate, admin: dict = Depends(require_admin)):
    email = body.email.strip().lower()
    if "@" not in email:
        raise HTTPException(422, "Enter a valid email address")
    if await db.users.find_one({"$or": [{"email": email}, {"username": email}]}):
        raise HTTPException(409, "A user with this email already exists")
    doc = {"id": str(uuid.uuid4()), "email": email, "name": body.name.strip() or email.split("@")[0],
           "role": _clean_role(body.role), "active": True, "must_change_password": True, "auth_provider": "local",
           "password_hash": auth.hash_password(body.temp_password), "favorites": [], "recent": [],
           "created_at": now(), "last_login": None}
    await db.users.insert_one(doc)
    await audit(admin, "user.invite", email, f"role={doc['role']}")
    return auth.public_user(doc)


@api.patch("/admin/users/{user_id}")
async def update_user(user_id: str, body: UserUpdate, admin: dict = Depends(require_admin)):
    target = await db.users.find_one({"id": user_id})
    if not target:
        raise HTTPException(404, "User not found")
    changes = {k: v for k, v in body.model_dump().items() if v is not None}
    if "role" in changes:
        _clean_role(changes["role"])
    if user_id == admin["id"] and (changes.get("active") is False or changes.get("role") == "viewer"):
        raise HTTPException(400, "You cannot deactivate or demote your own account")
    await db.users.update_one({"id": user_id}, {"$set": changes})
    await audit(admin, "user.update", target.get("email") or target.get("username"), ", ".join(f"{k}={v}" for k, v in changes.items()))
    return auth.public_user(await db.users.find_one({"id": user_id}, {"_id": 0}))


@api.post("/admin/users/{user_id}/reset-password")
async def reset_user_password(user_id: str, body: ResetIn, admin: dict = Depends(require_admin)):
    target = await db.users.find_one({"id": user_id})
    if not target:
        raise HTTPException(404, "User not found")
    await db.users.update_one({"id": user_id}, {"$set": {"password_hash": auth.hash_password(body.temp_password), "must_change_password": True}})
    await audit(admin, "user.reset_password", target.get("email") or target.get("username"))
    return {"ok": True}


@api.get("/admin/audit")
async def audit_log(_: dict = Depends(require_admin)):
    return await db.audit.find({}, {"_id": 0}).sort("at", -1).to_list(300)


def _app_brief(i: int, a: dict) -> str:
    mods = "; ".join(f"{m['title']}" + (f" ({m['text']})" if m.get("text") else "") for m in a.get("modules", []) if m.get("title"))
    stats = "; ".join(f"{s['value']} {s['label']}" for s in a.get("stats", []) if s.get("value"))
    status = " · ".join(filter(None, [a["status"], a.get("status_detail")]))
    lines = [f"{i:02d}. {a['name']} ({a.get('short_name', '')}) | {a.get('eyebrow', '')} | Bucket: {a['stage']}" + (" | END TO END VISIBILITY" if a.get("enterprise") else ""),
             f"    Status: {status}",
             f"    One-liner: {a.get('tagline', '')}"]
    if a.get("long_description"):
        lines.append(f"    Purpose: {a['long_description']}")
    lines += [f"    Modules: {mods}", f"    Stats: {stats}"]
    if a.get("replaces"):
        lines.append(f"    {a.get('replaces_heading') or 'What it replaces'}: {'; '.join(a['replaces'])}")
    lines.append(f"    Screenshots: {len(a.get('screenshots', []))}" + (f" ({', '.join(s['caption'] for s in a['screenshots'] if s.get('caption'))})" if a.get("screenshots") else " (use a dark placeholder frame)"))
    return "\n".join(lines)


@api.get("/admin/design-brief")
async def design_brief(_: dict = Depends(require_admin)):
    apps = await db.apps.find({"visible": True}, APP_PROJ).sort("order", 1).to_list(500)
    body = "\n\n".join(_app_brief(i, a) for i, a in enumerate(apps, start=1))
    return {"text": DESIGN_BRIEF.format(count=len(apps), stages=" → ".join(STAGES), apps=body, date=now()[:10])}


DESIGN_BRIEF = """Update the design for ISCT (Vertiv Infrastructure Solutions Control Tower) using the current content below. Keep the existing design system exactly; only re-lay out or extend what the new content needs. Use only the facts listed here; do not invent numbers, names or claims.

WHAT ISCT IS
The front door to the Pelzer 27 prototype operations apps for Vertiv's Infrastructure Solutions business. Part 1: a password-protected landing page that shows off every app. Part 2: a signed-in portal of app tiles (click opens a side panel with description and screenshots; there is no "Open app" button anywhere). Part 3: an admin screen. All content comes from a database, so designs must handle any number of apps and missing screenshots.

DESIGN SYSTEM (do not change)
- Dark, premium, industrial. Background #121010 with a soft radial orange glow (#4B230D fading to #121010) top-right of hero sections. Secondary surfaces #1E1916, 1px borders #3A322C.
- Light sections #F2F1EE, cards #FBFAF8, borders #E2DED9. Small orange text on light uses #B4480B (for 4.5:1 contrast).
- Accent orange #F26B1D. Text #F2F1EE on dark, muted #ADA59D. On light: #171412, muted #5E5852.
- Inter 400-800. Headings 800 weight, -2px letter-spacing, titles end with a period ("Program Command Center."). Small orange eyebrow labels, uppercase, 4px letter-spacing.
- Corners 12-16px. Status pills fully rounded, orange background, dark uppercase text, optional detail after a dot.
- Recurring orange 4px left-border callout labeled TAKEAWAY or PURPOSE.
- "VERTIV" as plain bold letter-spaced text in the top bar (no logo). Product name "ISCT · Infrastructure Solutions Control Tower". Responsive to phone width, desktop-first.

LANDING PAGE ORDER
1. Hero: eyebrow "VERTIV · INFRASTRUCTURE SOLUTIONS", headline "Infrastructure Solutions Control Tower." ("Control Tower." orange), subhead "One front door to the apps that run Pelzer 27, from drawing to data hall.", buttons "Open the Portal", "See the apps", "Export PDF"; large outlined "ISCT" lettering.
2. Stat strip: {count} apps · Pelzer 1-4 · Read · Enrich · Support.
3. "Built Beside Core IT, Not Inside It." CORE IT → 01 READ → 02 ENRICH → 03 SUPPORT → BACK IN CORE IT, with takeaway "No ISCT app posts transactions to core IT. Orders, receipts, BOMs and financials stay in the systems that own them."
4. "From Drawing To Data Hall." Three buckets: {stages}. Below them a dark full-width card "End to End Visibility." with the apps marked END TO END VISIBILITY and their one-liners (these apps are not repeated in the buckets).
5. App showcase: one alternating section per app with number, eyebrow, name, status pill, one-liner, 4 numbered modules, 4 big-number stats, replaces/prevents list, screenshot carousel with lightbox, "Learn more".
6. "From Prototype To Enterprise." App | Status table, an "One Stack. Every App." architecture card (React UI; FastAPI · Python; AWS infrastructure; Read-only: Oracle ERP · PD Cloud · Snowflake; Okta tile integrated; User access controls; In-app feedback module; Automated self-healing; AI: Vega integration), and a big takeaway "Built fast. Built secure. Built with the floor." about prototype speed with an enterprise mindset: security first, reusable by design, automated self-healing software, validated in real time with real users inside today's process.
7. Footer: "Vertiv · Pelzer 27 · Infrastructure Solutions Control Tower" and "Internal. Screenshots may show sample data."

CURRENT APPS ({count}, as of {date})
{apps}

WHAT I NEED
Show the updated landing page (desktop and phone) and the portal tile grid with this content. Call out anything new or changed since the last version, and flag any app that is missing screenshots, stats or modules.
"""


app.include_router(api)
CORS_ORIGINS = os.environ["CORS_ORIGINS"]
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=[] if CORS_ORIGINS == "*" else CORS_ORIGINS.split(","),
    allow_origin_regex=".*" if CORS_ORIGINS == "*" else None,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
async def startup():
    app.state.index_task = asyncio.create_task(ensure_indexes())
    await run_startup_seed()
    try:
        await asyncio.to_thread(storage.init_storage)
        logger.info("Storage initialized")
    except Exception as exc:
        logger.error("Storage init failed: %s", exc)


@app.on_event("shutdown")
async def shutdown():
    app.state.index_task.cancel()
    with suppress(asyncio.CancelledError):
        await app.state.index_task
    client.close()
