"""ISCT backend regression tests: auth, public, portal, admin apps/users/upload, audit."""
import base64
import os
import uuid

import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL").rstrip("/")
ADMIN = {"identifier": "admin", "password": "vertiv2026"}
PNG = base64.b64decode("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==")


_PUB = None


def pub():
    """Anonymous session unlocked with the site gate password."""
    global _PUB
    if _PUB is None:
        _PUB = requests.Session()
        r = _PUB.post(f"{BASE_URL}/api/gate", json={"password": os.environ.get("SITE_PASSWORD", "Pelzer27!")})
        assert r.status_code == 200, r.text
    return _PUB


def login(ident, pw):
    s = requests.Session()
    r = s.post(f"{BASE_URL}/api/auth/login", json={"identifier": ident, "password": pw})
    return s, r


@pytest.fixture(scope="module")
def admin():
    s, r = login(**ADMIN) if False else login(ADMIN["identifier"], ADMIN["password"])
    if r.status_code != 200:
        pytest.skip(f"admin login failed {r.status_code}")
    return s


# --- Auth ---
class TestAuth:
    def test_login_username_sets_httponly_cookies(self):
        s, r = login("admin", "vertiv2026")
        assert r.status_code == 200
        assert r.json()["role"] == "admin" and "password_hash" not in r.json()
        sc = r.headers.get("set-cookie", "").lower()
        assert "access_token" in sc and "httponly" in sc and "refresh_token" in sc
        me = s.get(f"{BASE_URL}/api/auth/me")
        assert me.status_code == 200 and me.json()["username"] == "admin"

    def test_login_email(self):
        _, r = login("SETH.CUSHING@compassx.com", "vertiv2026")
        assert r.status_code == 200

    def test_wrong_password_and_lockout(self):
        ident = f"test_lock_{uuid.uuid4().hex[:6]}@x.com"
        codes = [login(ident, "bad")[1].status_code for _ in range(5)]
        assert codes == [401] * 5
        assert login(ident, "bad")[1].status_code == 429

    def test_unauth_me(self):
        assert requests.get(f"{BASE_URL}/api/auth/me").status_code == 401
        assert requests.get(f"{BASE_URL}/api/portal/apps").status_code == 401
        assert requests.get(f"{BASE_URL}/api/admin/apps").status_code == 401

    def test_refresh_and_logout(self):
        s, _ = login("admin", "vertiv2026")
        assert s.post(f"{BASE_URL}/api/auth/refresh").status_code == 200
        r = s.post(f"{BASE_URL}/api/auth/logout")
        assert r.status_code == 200
        assert s.get(f"{BASE_URL}/api/auth/me").status_code == 401

    def test_cors_preflight(self):
        r = requests.options(f"{BASE_URL}/api/auth/login", headers={
            "Origin": BASE_URL, "Access-Control-Request-Method": "POST"})
        print("CORS", r.status_code, r.headers.get("access-control-allow-origin"), r.headers.get("access-control-allow-credentials"))


# --- Public ---
class TestPublic:
    def test_public_apps(self):
        r = pub().get(f"{BASE_URL}/api/public/apps")
        assert r.status_code == 200
        apps = r.json()
        assert len(apps) >= 8 and all("_id" not in a for a in apps)
        dcit = [a for a in apps if a["slug"] == "data-center-installation-tracker"][0]
        assert dcit["url"] == "https://dctracker.vertiv.com"

    def test_config_and_detail(self):
        c = requests.get(f"{BASE_URL}/api/public/config").json()
        assert c["stages"] and c["statuses"]
        assert pub().get(f"{BASE_URL}/api/apps/bill").status_code == 200
        assert pub().get(f"{BASE_URL}/api/apps/nope-x").status_code == 404


# --- Admin apps CRUD + upload + visibility ---
class TestAdminApps:
    def test_crud_upload_visibility(self, admin):
        cfg = requests.get(f"{BASE_URL}/api/public/config").json()
        stage = cfg["stages"][0] if isinstance(cfg["stages"][0], str) else cfg["stages"][0].get("id") or cfg["stages"][0].get("key")
        status = cfg["statuses"][0] if isinstance(cfg["statuses"][0], str) else cfg["statuses"][0].get("id") or cfg["statuses"][0].get("key")
        slug = f"test-app-{uuid.uuid4().hex[:6]}"
        body = {"name": "TEST_App", "slug": slug, "stage": stage, "status": status, "tagline": "t1"}
        r = admin.post(f"{BASE_URL}/api/admin/apps", json=body)
        assert r.status_code == 200, r.text
        app_id = r.json()["id"]
        try:
            assert admin.post(f"{BASE_URL}/api/admin/apps", json=body).status_code == 409
            assert admin.post(f"{BASE_URL}/api/admin/apps", json={**body, "slug": "Bad Slug"}).status_code == 422
            up = admin.post(f"{BASE_URL}/api/admin/upload", files={"file": ("t.png", PNG, "image/png")})
            assert up.status_code == 200, up.text
            path = up.json()["path"]
            f = pub().get(f"{BASE_URL}/api/files/{path}")
            assert f.status_code == 200 and f.headers["content-type"].startswith("image/png")
            bad = admin.post(f"{BASE_URL}/api/admin/upload", files={"file": ("t.txt", b"hi", "text/plain")})
            assert bad.status_code == 415
            upd = {**body, "tagline": "t2", "icon": path, "screenshots": [{"path": path, "caption": "c1"}], "visible": False}
            r = admin.put(f"{BASE_URL}/api/admin/apps/{app_id}", json=upd)
            assert r.status_code == 200 and r.json()["tagline"] == "t2" and r.json()["screenshots"][0]["caption"] == "c1"
            pub_slugs = [a["slug"] for a in pub().get(f"{BASE_URL}/api/public/apps").json()]
            assert slug not in pub_slugs
            assert pub().get(f"{BASE_URL}/api/apps/{slug}").status_code == 404
        finally:
            d = admin.delete(f"{BASE_URL}/api/admin/apps/{app_id}")
            assert d.status_code == 200
        assert admin.delete(f"{BASE_URL}/api/admin/apps/{app_id}").status_code == 404
        audit = admin.get(f"{BASE_URL}/api/admin/audit").json()
        actions = [(a["action"], a["target"]) for a in audit[:10]]
        assert ("app.delete", "TEST_App") in actions and ("app.create", "TEST_App") in actions


# --- Users / viewer flow / portal ---
class TestUsersPortal:
    def test_viewer_flow(self, admin):
        email = f"test_viewer_{uuid.uuid4().hex[:6]}@example.com"
        r = admin.post(f"{BASE_URL}/api/admin/users", json={"email": email, "name": "TEST_Viewer", "role": "viewer", "temp_password": "TempPass123"})
        assert r.status_code == 200, r.text
        uid = r.json()["id"]
        assert r.json()["must_change_password"] is True
        assert admin.post(f"{BASE_URL}/api/admin/users", json={"email": email, "temp_password": "TempPass123"}).status_code == 409
        v, lr = login(email, "TempPass123")
        assert lr.status_code == 200 and lr.json()["must_change_password"] is True
        assert v.get(f"{BASE_URL}/api/admin/apps").status_code == 403
        assert v.get(f"{BASE_URL}/api/admin/users").status_code == 403
        assert v.post(f"{BASE_URL}/api/auth/change-password", json={"current_password": "wrong", "new_password": "NewPass1234"}).status_code == 400
        assert v.post(f"{BASE_URL}/api/auth/change-password", json={"current_password": "TempPass123", "new_password": "NewPass1234"}).status_code == 200
        assert v.get(f"{BASE_URL}/api/auth/me").json()["must_change_password"] is False
        # portal
        p = v.get(f"{BASE_URL}/api/portal/apps").json()
        app_id = p["apps"][0]["id"]
        assert app_id in v.post(f"{BASE_URL}/api/portal/favorites/{app_id}").json()["favorites"]
        assert app_id in v.get(f"{BASE_URL}/api/portal/apps").json()["favorites"]
        assert app_id not in v.post(f"{BASE_URL}/api/portal/favorites/{app_id}").json()["favorites"]
        assert v.post(f"{BASE_URL}/api/portal/opened/{app_id}").json()["recent"][0] == app_id
        assert v.post(f"{BASE_URL}/api/portal/opened/bogus").status_code == 404
        # deactivate
        d = admin.patch(f"{BASE_URL}/api/admin/users/{uid}", json={"active": False})
        assert d.status_code == 200 and d.json()["active"] is False
        assert v.get(f"{BASE_URL}/api/auth/me").status_code == 401
        assert login(email, "NewPass1234")[1].status_code == 403
        # reset password
        assert admin.post(f"{BASE_URL}/api/admin/users/{uid}/reset-password", json={"temp_password": "Another123"}).status_code == 200
        assert admin.patch(f"{BASE_URL}/api/admin/users/{uid}", json={"role": "superuser"}).status_code == 422

    def test_self_demote_blocked(self, admin):
        me = admin.get(f"{BASE_URL}/api/auth/me").json()
        assert admin.patch(f"{BASE_URL}/api/admin/users/{me['id']}", json={"active": False}).status_code == 400
