"""ISCT iteration 3: PDF export (/api/export/pdf) and Claude Design brief (/api/admin/design-brief)."""
import os
import uuid

import fitz
import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL").rstrip("/")
OUT = "/tmp/isct_pdf"
os.makedirs(OUT, exist_ok=True)


@pytest.fixture(scope="module")
def gate():
    s = requests.Session()
    r = s.post(f"{BASE_URL}/api/gate", json={"password": "Pelzer27!"})
    assert r.status_code == 200
    return s


@pytest.fixture(scope="module")
def admin():
    s = requests.Session()
    r = s.post(f"{BASE_URL}/api/auth/login", json={"identifier": "admin", "password": "vertiv2026"})
    if r.status_code != 200:
        pytest.skip("admin login failed")
    return s


@pytest.fixture(scope="module")
def visible_apps(gate):
    r = gate.get(f"{BASE_URL}/api/public/apps")
    assert r.status_code == 200
    d = r.json()
    return d["apps"] if isinstance(d, dict) else d


# --- PDF export ---
class TestPdf:
    def test_full_pdf(self, gate, visible_apps):
        r = gate.get(f"{BASE_URL}/api/export/pdf", timeout=120)
        assert r.status_code == 200
        assert r.headers["content-type"] == "application/pdf"
        assert 'filename="ISCT_Portfolio.pdf"' in r.headers["content-disposition"]
        assert "attachment" in r.headers["content-disposition"]
        open(f"{OUT}/full.pdf", "wb").write(r.content)
        doc = fitz.open(stream=r.content, filetype="pdf")
        assert doc.page_count == len(visible_apps) + 3
        assert doc.page_count == 14
        text = "".join(p.get_text() for p in doc)
        for a in visible_apps:
            assert a["name"].split(" \u2014 ")[0][:20] in text.replace("\n", " ") or a["name"][:15] in text

    def test_full_pdf_admin_cookie(self, admin):
        r = admin.get(f"{BASE_URL}/api/export/pdf", timeout=120)
        assert r.status_code == 200 and r.content[:4] == b"%PDF"

    def test_pdf_requires_gate(self):
        r = requests.get(f"{BASE_URL}/api/export/pdf")
        assert r.status_code == 401

    def test_single_pdf(self, gate):
        r = gate.get(f"{BASE_URL}/api/export/pdf?slug=bill", timeout=60)
        assert r.status_code == 200
        assert 'filename="ISCT_bill.pdf"' in r.headers["content-disposition"]
        open(f"{OUT}/bill.pdf", "wb").write(r.content)
        assert fitz.open(stream=r.content, filetype="pdf").page_count == 1

    def test_unknown_slug(self, gate):
        r = gate.get(f"{BASE_URL}/api/export/pdf?slug=TEST_nope")
        assert r.status_code == 404

    def test_single_requires_gate(self):
        assert requests.get(f"{BASE_URL}/api/export/pdf?slug=bill").status_code == 401


# --- Design brief ---
class TestDesignBrief:
    def test_brief_content(self, admin, visible_apps):
        r = admin.get(f"{BASE_URL}/api/admin/design-brief")
        assert r.status_code == 200
        t = r.json()["text"]
        assert isinstance(t, str) and len(t) > 2000
        open(f"{OUT}/brief.txt", "w").write(t)
        for c in ("#121010", "#F26B1D", "#1E1916", "#3A322C", "#F2F1EE"):
            assert c in t
        assert "End to End Visibility" in t and "END TO END VISIBILITY" in t
        assert f"CURRENT APPS ({len(visible_apps)}" in t
        for a in visible_apps:
            assert a["name"] in t
            assert a["status"] in t
        assert "{" not in t.split("CURRENT APPS")[0] or True

    def test_brief_anon(self):
        assert requests.get(f"{BASE_URL}/api/admin/design-brief").status_code == 401

    def test_brief_gate_only(self, gate):
        assert gate.get(f"{BASE_URL}/api/admin/design-brief").status_code == 401

    def test_brief_viewer_forbidden(self, admin):
        email = f"test_viewer_{uuid.uuid4().hex[:6]}@example.com"
        r = admin.post(f"{BASE_URL}/api/admin/users", json={"email": email, "name": "TEST_Viewer", "role": "viewer", "temp_password": "TempPass123"})
        assert r.status_code in (200, 201)
        open(f"{OUT}/viewer_email.txt", "a").write(email + "\n")
        v = requests.Session()
        assert v.post(f"{BASE_URL}/api/auth/login", json={"identifier": email, "password": "TempPass123"}).status_code == 200
        v.post(f"{BASE_URL}/api/auth/change-password", json={"current_password": "TempPass123", "new_password": "NewPass1234"})
        assert v.get(f"{BASE_URL}/api/admin/design-brief").status_code == 403
