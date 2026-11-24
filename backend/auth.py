# Local password provider. To move to Okta SSO, add an OIDC callback that resolves the user and calls issue_session().
import os
import hashlib
import uuid
from datetime import datetime, timezone, timedelta

import bcrypt
import jwt
from fastapi import HTTPException, Request, Response, Depends

from db import db

JWT_ALGORITHM = "HS256"
ACCESS_MINUTES = 60
REFRESH_DAYS = 7
MAX_FAILED = 5
LOCK_MINUTES = 15


def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()


def verify_password(plain: str, hashed: str) -> bool:
    return bcrypt.checkpw(plain.encode(), hashed.encode())


def _secret() -> str:
    return os.environ["JWT_SECRET"]


def _token(user_id: str, kind: str, delta: timedelta) -> str:
    payload = {"sub": user_id, "type": kind, "jti": uuid.uuid4().hex, "exp": datetime.now(timezone.utc) + delta}
    return jwt.encode(payload, _secret(), algorithm=JWT_ALGORITHM)


def _set_cookie(response: Response, key: str, value: str, max_age: int):
    response.set_cookie(key=key, value=value, httponly=True, secure=True, samesite="none", max_age=max_age, path="/")


def issue_session(response: Response, user_id: str):
    _set_cookie(response, "access_token", _token(user_id, "access", timedelta(minutes=ACCESS_MINUTES)), ACCESS_MINUTES * 60)
    _set_cookie(response, "refresh_token", _token(user_id, "refresh", timedelta(days=REFRESH_DAYS)), REFRESH_DAYS * 86400)


def refresh_session(request: Request, response: Response) -> str:
    token = request.cookies.get("refresh_token")
    if not token:
        raise HTTPException(401, "Not authenticated")
    try:
        payload = jwt.decode(token, _secret(), algorithms=[JWT_ALGORITHM])
    except jwt.InvalidTokenError:
        raise HTTPException(401, "Session expired")
    if payload.get("type") != "refresh":
        raise HTTPException(401, "Invalid token")
    _set_cookie(response, "access_token", _token(payload["sub"], "access", timedelta(minutes=ACCESS_MINUTES)), ACCESS_MINUTES * 60)
    return payload["sub"]


def clear_session(response: Response):
    for key in ("access_token", "refresh_token"):
        response.delete_cookie(key, path="/", secure=True, samesite="none", httponly=True)


GATE_DAYS = 30


def issue_gate(response: Response):
    _set_cookie(response, "site_gate", _token(_gate_version(), "gate", timedelta(days=GATE_DAYS)), GATE_DAYS * 86400)


def _gate_version() -> str:
    return hashlib.sha256((os.environ["SITE_PASSWORD"] + _secret()).encode()).hexdigest()[:16]


def _has_gate(request: Request) -> bool:
    token = request.cookies.get("site_gate")
    if not token:
        return False
    try:
        payload = jwt.decode(token, _secret(), algorithms=[JWT_ALGORITHM])
        return payload.get("type") == "gate" and payload.get("sub") == _gate_version()
    except jwt.InvalidTokenError:
        return False


async def has_site_access(request: Request) -> bool:
    return _has_gate(request) or bool(await _user_from_request(request))


async def require_site_access(request: Request):
    if not await has_site_access(request):
        raise HTTPException(401, "Site password required")


def public_user(user: dict) -> dict:
    return {k: user.get(k) for k in ("id", "username", "email", "name", "role", "active", "must_change_password", "auth_provider", "created_at", "last_login")}


async def _user_from_request(request: Request):
    token = request.cookies.get("access_token")
    if not token:
        header = request.headers.get("Authorization", "")
        token = header[7:] if header.startswith("Bearer ") else None
    if not token:
        return None
    try:
        payload = jwt.decode(token, _secret(), algorithms=[JWT_ALGORITHM])
    except jwt.InvalidTokenError:
        return None
    if payload.get("type") != "access":
        return None
    user = await db.users.find_one({"id": payload["sub"]}, {"_id": 0, "password_hash": 0})
    if not user or not user.get("active", True):
        return None
    return user


async def optional_user(request: Request):
    return await _user_from_request(request)


async def get_current_user(request: Request) -> dict:
    user = await _user_from_request(request)
    if not user:
        raise HTTPException(401, "Not authenticated")
    if user.get("must_change_password") and not request.url.path.startswith("/api/auth/"):
        raise HTTPException(403, "Change your temporary password to continue")
    return user


def client_key(request: Request, identifier: str) -> str:
    forwarded = request.headers.get("x-forwarded-for", "")
    ip = forwarded.split(",")[0].strip() or (request.client.host if request.client else "unknown")
    return f"{ip}:{identifier}"


async def require_admin(user: dict = Depends(get_current_user)) -> dict:
    if user.get("role") != "admin":
        raise HTTPException(403, "Admin access required")
    return user


async def check_lockout(identifier: str):
    rec = await db.login_attempts.find_one({"identifier": identifier})
    if rec and rec.get("locked_until") and rec["locked_until"] > datetime.now(timezone.utc).isoformat():
        raise HTTPException(429, f"Too many failed attempts. Try again in {LOCK_MINUTES} minutes.")


async def record_failure(identifier: str, max_failed: int = MAX_FAILED):
    rec = await db.login_attempts.find_one({"identifier": identifier}) or {"count": 0}
    count = rec.get("count", 0) + 1
    update = {"count": count, "last_failed": datetime.now(timezone.utc).isoformat()}
    if count >= max_failed:
        update["locked_until"] = (datetime.now(timezone.utc) + timedelta(minutes=LOCK_MINUTES)).isoformat()
        update["count"] = 0
    await db.login_attempts.update_one({"identifier": identifier}, {"$set": update}, upsert=True)


async def clear_failures(identifier: str):
    await db.login_attempts.delete_one({"identifier": identifier})
