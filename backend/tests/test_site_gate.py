"""ISCT site gate (shared landing password) + gated public routes + content changes (iteration 2)."""
import os

import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL").rstrip("/")
SITE_PW = "Pelzer27!"


@pytest.fixture(scope="module")
def gated():
    s = requests.Session()
    r = s.post(f"{BASE_URL}/api/gate", json={"password": SITE_PW})
    assert r.status_code == 200 and r.json() == {"ok": True}
    sc = r.headers.get("set-cookie", "").lower()
    assert "site_gate=" in sc and "httponly" in sc and "secure" in sc
    return s


@pytest.fixture(scope="module")
def public_apps(gated):
    return gated.get(f"{BASE_URL}/api/public/apps").json()


# Gate: anonymous access blocked
class TestGateBlocked:
    def test_gate_status_false(self):
        r = requests.get(f"{BASE_URL}/api/gate")
        assert r.status_code == 200 and r.json() == {"ok": False}

    def test_public_routes_401(self):
        for path in ["/api/public/apps", "/api/apps/bill", "/api/files/anything.png"]:
            r = requests.get(f"{BASE_URL}{path}")
            assert r.status_code == 401, path
            assert r.json()["detail"] == "Site password required"

    def test_config_still_public(self):
        assert requests.get(f"{BASE_URL}/api/public/config").status_code == 200

    def test_wrong_password_401_single_attempt(self):
        # only one wrong attempt to avoid IP lockout
        r = requests.post(f"{BASE_URL}/api/gate", json={"password": "wrong-TEST"})
        assert r.status_code == 401 and r.json()["detail"] == "Incorrect password"
        assert "site_gate" not in r.headers.get("set-cookie", "")

    def test_forged_gate_cookie_rejected(self):
        r = requests.get(f"{BASE_URL}/api/public/apps", cookies={"site_gate": "abc.def.ghi"})
        assert r.status_code == 401


# Gate: unlocked access
class TestGateUnlocked:
    def test_gate_status_true(self, gated):
        assert gated.get(f"{BASE_URL}/api/gate").json() == {"ok": True}

    def test_public_and_detail(self, gated, public_apps):
        assert isinstance(public_apps, list) and len(public_apps) >= 11
        r = gated.get(f"{BASE_URL}/api/apps/bill")
        assert r.status_code == 200 and r.json()["slug"] == "bill"

    def test_files_served(self, gated, public_apps):
        paths = [s["path"] for a in public_apps for s in (a.get("screenshots") or []) if s.get("path")]
        assert paths, "no screenshots in seed"
        f = gated.get(f"{BASE_URL}/api/files/{paths[0]}")
        assert f.status_code == 200 and f.headers["content-type"].startswith("image/")

    def test_admin_login_grants_access(self):
        s = requests.Session()
        r = s.post(f"{BASE_URL}/api/auth/login", json={"identifier": "admin", "password": "vertiv2026"})
        if r.status_code != 200:
            pytest.skip("admin login failed")
        assert s.get(f"{BASE_URL}/api/gate").json()["ok"] is True
        assert s.get(f"{BASE_URL}/api/public/apps").status_code == 200
        # bearer-less: access_token cookie only, no gate cookie
        s2 = requests.Session()
        s2.cookies.set("access_token", s.cookies.get("access_token"))
        assert s2.get(f"{BASE_URL}/api/public/apps").status_code == 200


# Content changes
class TestContent:
    def test_plant_atlas_status_detail(self, public_apps):
        atlas = [a for a in public_apps if "atlas" in a["slug"] or "Plant Atlas" in a["name"]]
        assert atlas, [a["name"] for a in public_apps]
        assert atlas[0]["status"] == "Piloting"
        assert atlas[0]["status_detail"] == "In ARB review"

    def test_enterprise_apps(self, public_apps):
        ent = sorted(a["name"] for a in public_apps if a.get("enterprise"))
        print("enterprise:", ent)
        assert len(ent) == 3
        for n in ["Program Command Center", "Warehouse Command Center", "Supplier360"]:
            assert any(n in e for e in ent), n
        for a in public_apps:
            if a.get("enterprise"):
                assert a.get("tagline"), a["name"]
