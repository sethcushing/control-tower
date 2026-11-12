"""Seed the 8 ISCT apps and the admin account. Usage: python seed.py (idempotent, never overwrites)."""
import asyncio
import os
import uuid
from datetime import datetime, timezone

from db import db
from auth import hash_password
from seed_data import SEED_APPS


def now():
    return datetime.now(timezone.utc).isoformat()


async def seed_apps():
    for i, app in enumerate(SEED_APPS, start=1):
        if await db.apps.find_one({"slug": app["slug"]}):
            continue
        doc = {**app, "id": str(uuid.uuid4()), "icon": "", "screenshots": [], "order": i, "visible": True,
               "created_at": now(), "updated_at": now()}
        await db.apps.insert_one(doc)


async def seed_admin():
    username = os.environ["ADMIN_USERNAME"].lower()
    if await db.users.find_one({"username": username}):
        return
    await db.users.insert_one({
        "id": str(uuid.uuid4()), "username": username, "email": os.environ.get("ADMIN_EMAIL", "").lower() or None,
        "name": "Administrator", "role": "admin", "active": True, "must_change_password": False,
        "auth_provider": "local", "password_hash": hash_password(os.environ["ADMIN_PASSWORD"]),
        "favorites": [], "recent": [], "created_at": now(), "last_login": None,
    })


async def run_startup_seed():
    await seed_admin()
    if not await db.meta.find_one({"_id": "apps_seeded"}):
        await seed_apps()
        await db.meta.insert_one({"_id": "apps_seeded", "at": now()})


if __name__ == "__main__":
    async def _main():
        await seed_admin()
        await seed_apps()
        await db.meta.update_one({"_id": "apps_seeded"}, {"$set": {"at": now()}}, upsert=True)
        print("Seed complete:", await db.apps.count_documents({}), "apps")
    asyncio.run(_main())
