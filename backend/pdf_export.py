import io
from pathlib import Path
from xml.sax.saxutils import escape

from PIL import Image
from reportlab.lib.colors import HexColor, Color
from reportlab.lib.pagesizes import landscape, letter
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.utils import ImageReader
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas
from reportlab.platypus import Paragraph

FONT_DIR = Path(__file__).parent / "fonts"
for name, file in (("Inter", "Inter-Regular.ttf"), ("Inter-Semi", "Inter-SemiBold.ttf"), ("Inter-X", "Inter-ExtraBold.ttf")):
    pdfmetrics.registerFont(TTFont(name, str(FONT_DIR / file)))

W, H = landscape(letter)
M = 40
INK, EMBER, SURFACE, LINE = HexColor("#121010"), HexColor("#4B230D"), HexColor("#1E1916"), HexColor("#3A322C")
TEXT, MUTE, ORANGE = HexColor("#F2F1EE"), HexColor("#ADA59D"), HexColor("#F26B1D")

TAKEAWAY = ("These apps move at prototype speed with an enterprise mindset: security first, reusable by design, and "
            "automated, self-healing software. Nothing here competes with core IT. It validates, in real time and with "
            "real users, exactly what the future system needs, defined inside today's process.")
STACK = ["React UI", "FastAPI · Python", "AWS infrastructure", "Read-only: Oracle ERP · PD Cloud · Snowflake", "Okta tile integrated",
         "User access controls", "In-app feedback module", "Automated self-healing", "AI: Vega integration"]


def _style(size, font="Inter", color=TEXT, leading=None):
    return ParagraphStyle("s", fontName=font, fontSize=size, leading=leading or size * 1.3, textColor=color)


def _para(c, text, x, y_top, width, style):
    p = Paragraph(text, style)
    _, h = p.wrap(width, 1000)
    p.drawOn(c, x, y_top - h)
    return y_top - h


def _background(c):
    c.setFillColor(INK)
    c.rect(0, 0, W, H, stroke=0, fill=1)
    for i in range(14, 0, -1):
        c.setFillColor(Color(0.294, 0.137, 0.051, alpha=0.08))
        c.circle(W, H, 30 * i, stroke=0, fill=1)


def _logo(c, x, y, size):
    s = size / 100
    c.saveState()
    c.translate(x, y + size)
    c.scale(s, -s)
    clip = c.beginPath()
    clip.circle(50, 50, 50)
    c.clipPath(clip, stroke=0, fill=0)
    p = c.beginPath()
    p.rect(0, 0, 100, 100)
    for pts in (((3, 32), (35, 32), (50, 47), (65, 32), (97, 32), (50, 77)), ((50, 77), (17, 112), (83, 112))):
        p.moveTo(*pts[0])
        for pt in pts[1:]:
            p.lineTo(*pt)
        p.close()
    c.setFillColor(TEXT)
    c.drawPath(p, stroke=0, fill=1, fillMode=0)
    c.restoreState()
    c.saveState()
    t = c.beginText(x + size * 1.35, y + size * 0.18)
    t.setFont("Inter-X", size * 0.72)
    t.setCharSpace(size * 0.065)
    t.setFillColor(TEXT)
    t.textOut("VERTIV")
    c.drawText(t)
    c.restoreState()


def _chrome(c, page):
    _logo(c, M, H - 30, 13)
    c.setFont("Inter", 8)
    c.setFillColor(MUTE)
    c.drawRightString(W - M, H - 26, "ISCT · Infrastructure Solutions Control Tower")
    c.drawString(M, 20, f"Vertiv · Pelzer 27 · Internal. Screenshots may show sample data. · Exported {META['date']}")
    c.drawRightString(W - M, 20, str(page))


def _eyebrow(c, text, x, y, color=ORANGE):
    c.saveState()
    t = c.beginText(x, y)
    t.setFont("Inter-X", 7.5)
    t.setCharSpace(2.2)
    t.setFillColor(color)
    t.textOut(text.upper())
    c.drawText(t)
    c.restoreState()


def _pill(c, text, x, y):
    c.setFont("Inter-X", 7)
    w = c.stringWidth(text.upper(), "Inter-X", 7) + 16
    c.setFillColor(ORANGE)
    c.roundRect(x, y - 4, w, 15, 7.5, stroke=0, fill=1)
    c.setFillColor(INK)
    c.drawString(x + 8, y + 1, text.upper())
    return w


def _image(load, path, max_w=1400):
    data, _ = load(path)
    img = Image.open(io.BytesIO(data)).convert("RGB")
    if img.width > max_w:
        img = img.resize((max_w, int(img.height * max_w / img.width)))
    buf = io.BytesIO()
    img.save(buf, "JPEG", quality=80)
    buf.seek(0)
    return ImageReader(buf), img.width / img.height


def _framed_image(c, reader, ratio, x, y_top, w, h):
    c.setFillColor(SURFACE)
    c.setStrokeColor(LINE)
    c.roundRect(x, y_top - h, w, h, 8, stroke=1, fill=1)
    iw, ih = (w, w / ratio) if w / ratio <= h else (h * ratio, h)
    c.drawImage(reader, x + (w - iw) / 2, y_top - h + (h - ih) / 2, iw, ih)


def _placeholder(c, name, x, y_top, w, h):
    c.setFillColor(SURFACE)
    c.setStrokeColor(LINE)
    c.roundRect(x, y_top - h, w, h, 8, stroke=1, fill=1)
    _eyebrow(c, "Screenshots coming soon", x + 18, y_top - h + 40)
    c.setFont("Inter-X", 18)
    c.setFillColor(TEXT)
    c.drawString(x + 18, y_top - h + 18, f"{name}.")


def _cover(c, apps):
    _background(c)
    _chrome(c, 1)
    _logo(c, M, H - 112, 34)
    _eyebrow(c, "Vertiv · Infrastructure Solutions", M, H - 150)
    y = _para(c, 'Infrastructure Solutions <font color="#F26B1D">Control Tower.</font>', M, H - 165, 600, _style(50, "Inter-X", leading=54))
    _para(c, "One front door to the apps that run Pelzer 27, from drawing to data hall.", M, y - 18, 460, _style(15, color=MUTE))
    meta_y = 205
    blocks = [("Prepared for", META["prepared_for"])] if META["prepared_for"] else []
    blocks.append(("Exported", META["date"]))
    for i, (k, v) in enumerate(blocks):
        x = M + i * 300
        c.setFillColor(ORANGE)
        c.rect(x, meta_y - 30, 3, 40, stroke=0, fill=1)
        _eyebrow(c, k, x + 12, meta_y)
        _para(c, escape(v), x + 12, meta_y - 6, 270, _style(13, "Inter-Semi"))
    y = 120
    for i, (v, l) in enumerate(((str(len(apps)), "Apps in the portfolio"), ("Pelzer 1–4", "Program footprint"), ("Read · Enrich · Support", "Operating model"))):
        x = M + i * 235
        c.setFillColor(TEXT)
        c.setFont("Inter-X", 22)
        c.drawString(x, y, v)
        c.setFont("Inter-Semi", 8)
        c.setFillColor(MUTE)
        c.drawString(x, y - 16, l.upper())
    c.showPage()


def _stage_page(c, apps, stages, page):
    _background(c)
    _chrome(c, page)
    _eyebrow(c, "The value chain", M, H - 70)
    _para(c, "From Drawing To Data Hall.", M, H - 80, 700, _style(30, "Inter-X"))
    col_w = (W - 2 * M - 20) / 3
    for i, stage in enumerate(stages):
        x, top = M + i * (col_w + 10), H - 140
        c.setFillColor(SURFACE)
        c.setStrokeColor(LINE)
        c.roundRect(x, top - 190, col_w, 190, 10, stroke=1, fill=1)
        _eyebrow(c, f"Stage {i + 1:02d}", x + 16, top - 24)
        c.setFont("Inter-X", 16)
        c.setFillColor(TEXT)
        c.drawString(x + 16, top - 48, stage)
        c.setFillColor(ORANGE)
        c.rect(x + 16, top - 62, 26, 3, stroke=0, fill=1)
        c.setFont("Inter-Semi", 10)
        c.setFillColor(TEXT)
        for n, a in enumerate([a for a in apps if a["stage"] == stage and not a.get("enterprise")]):
            c.drawString(x + 16, top - 84 - n * 18, a["name"].split(" \u2014 ")[0])
    ent = [a for a in apps if a.get("enterprise")]
    if ent:
        top = H - 345
        c.setFillColor(HexColor("#0B0A09"))
        c.setStrokeColor(ORANGE)
        c.roundRect(M, top - 175, W - 2 * M, 175, 10, stroke=1, fill=1)
        _eyebrow(c, "Across every stage", M + 18, top - 24)
        c.setFont("Inter-X", 16)
        c.setFillColor(TEXT)
        c.drawString(M + 18, top - 46, "End to End Visibility.")
        w = (W - 2 * M - 36 - 20) / max(len(ent), 1)
        for n, a in enumerate(ent):
            x = M + 18 + n * (w + 10)
            c.setFont("Inter-X", 10)
            c.setFillColor(TEXT)
            c.drawString(x, top - 74, a["name"])
            _para(c, escape(a.get("tagline", "")), x, top - 82, w - 6, _style(8.5, color=MUTE))
    c.showPage()


def _app_page(c, app, index, load, page):
    _background(c)
    _chrome(c, page)
    left_w, rx = 300, M + 320
    c.setFont("Inter-X", 30)
    c.setFillColor(ORANGE)
    c.drawString(M, H - 82, f"{index:02d}")
    _eyebrow(c, app.get("eyebrow", ""), M + 50, H - 78)
    y = _para(c, escape(app["name"]) + ".", M, H - 95, left_w, _style(22, "Inter-X", leading=24))
    status = " · ".join(filter(None, [app["status"], app.get("status_detail")]))
    _pill(c, status, M, y - 18)
    y = _para(c, escape(app.get("tagline", "")), M, y - 32, left_w, _style(10.5, color=MUTE, leading=14))
    y -= 14
    for n, m in enumerate([m for m in app.get("modules", []) if m.get("title")][:4]):
        c.setStrokeColor(LINE)
        c.line(M, y, M + left_w, y)
        c.setFont("Inter-X", 7.5)
        c.setFillColor(ORANGE)
        c.drawString(M, y - 12, f"{n + 1:02d}")
        text = f"<b>{escape(m['title'])}</b>" + (f"  <font color='#ADA59D'>{escape(m['text'])}</font>" if m.get("text") else "")
        y = _para(c, text, M + 22, y - 5, left_w - 22, _style(9.5, "Inter-Semi", leading=12)) - 8
    if app.get("replaces"):
        _eyebrow(c, app.get("replaces_heading") or "What it replaces", M, y - 10)
        y -= 18
        for r in app["replaces"][:5]:
            c.setFillColor(ORANGE)
            c.circle(M + 3, y - 6, 2, stroke=0, fill=1)
            y = _para(c, escape(r), M + 12, y, left_w - 12, _style(9)) - 3
    purpose = app.get("long_description", "")
    if purpose and purpose != app.get("tagline") and y > 150:
        _eyebrow(c, "Purpose", M, y - 14)
        y = _para(c, escape(purpose), M, y - 22, left_w, _style(9, color=MUTE, leading=12.5))
    ly = y - 8
    shots = app.get("screenshots", [])
    main_w, main_h = W - rx - M, (W - rx - M) * 9 / 16
    if shots:
        reader, ratio = _image(load, shots[0]["path"])
        _framed_image(c, reader, ratio, rx, H - 60, main_w, main_h)
        if shots[0].get("caption"):
            c.setFont("Inter", 8)
            c.setFillColor(MUTE)
            c.drawString(rx, H - 60 - main_h - 12, shots[0]["caption"][:110])
        tw = (main_w - 30) / 4
        for n, s in enumerate(shots[1:5]):
            reader, ratio = _image(load, s["path"], 500)
            _framed_image(c, reader, ratio, rx + n * (tw + 10), H - 60 - main_h - 22, tw, tw * 9 / 16)
    else:
        _placeholder(c, app["name"], rx, H - 60, main_w, main_h)
    ry = H - 60 - main_h - (22 + (main_w - 30) / 4 * 9 / 16 if len(shots) > 1 else 22) - 14
    stats = [s for s in app.get("stats", []) if s.get("value")][:4]
    sw = (main_w - 30) / 4
    for n, s in enumerate(stats):
        x = rx + n * (sw + 10)
        c.setFillColor(SURFACE)
        c.setStrokeColor(LINE)
        c.roundRect(x, ry - 62, sw, 62, 8, stroke=1, fill=1)
        c.setFont("Inter-X", 18)
        c.setFillColor(TEXT)
        c.drawString(x + 10, ry - 26, s["value"])
        _para(c, escape(s.get("label", "")), x + 10, ry - 32, sw - 18, _style(7.5, color=MUTE, leading=9))
    if stats:
        ry -= 76
    built = app.get("built_today")
    if built and ry > 90:
        p = Paragraph(escape(built), _style(11, "Inter-Semi", leading=14.5))
        _, ph = p.wrap(main_w - 28, 1000)
        bh = ph + 42
        c.setFillColor(HexColor("#0B0A09"))
        c.setStrokeColor(ORANGE)
        c.roundRect(rx, ry - bh, main_w, bh, 8, stroke=1, fill=1)
        _eyebrow(c, "Built today", rx + 14, ry - 20)
        p.drawOn(c, rx + 14, ry - 28 - ph)
        ry -= bh + 14
    for x0, width, top in ((M, left_w, ly), (rx, main_w, ry)):
        chips, x, y = [], x0, top - 30
        for s in STACK:
            w = c.stringWidth(s, "Inter-Semi", 7) + 14
            if x + w > x0 + width:
                x, y = x0, y - 19
            chips.append((s, x, y, w))
            x += w + 5
        if chips[-1][2] >= 38:
            break
    else:
        chips = []
    if chips:
        _eyebrow(c, "One stack. Every app.", x0, top - 10, MUTE)
        for s, x, y, w in chips:
            c.setFillColor(SURFACE)
            c.setStrokeColor(LINE)
            c.roundRect(x, y, w, 14, 7, stroke=1, fill=1)
            c.setFont("Inter-Semi", 7)
            c.setFillColor(TEXT)
            c.drawString(x + 7, y + 4.5, s)
    c.showPage()


def _closing(c, apps, page):
    _background(c)
    _chrome(c, page)
    _eyebrow(c, "Roadmap", M, H - 70)
    _para(c, "From Prototype To Enterprise.", M, H - 80, 700, _style(30, "Inter-X"))
    y = H - 140
    row_h = min(18, 230 / max(len(apps), 1))
    for a in apps:
        c.setStrokeColor(LINE)
        c.line(M, y, M + 400, y)
        c.setFont("Inter-Semi", 9)
        c.setFillColor(TEXT)
        c.drawString(M, y - row_h + 5, a["name"].split(" \u2014 ")[0][:40])
        c.setFillColor(MUTE)
        c.drawString(M + 215, y - row_h + 5, " · ".join(filter(None, [a["status"], a.get("status_detail")]))[:44])
        y -= row_h
    x = M + 430
    c.setFillColor(SURFACE)
    c.setStrokeColor(LINE)
    c.roundRect(x, H - 140 - 250, W - x - M, 250, 10, stroke=1, fill=1)
    _eyebrow(c, "Architecture", x + 16, H - 162)
    c.setFont("Inter-X", 15)
    c.setFillColor(TEXT)
    c.drawString(x + 16, H - 184, "One Stack. Every App.")
    for n, s in enumerate(STACK):
        c.setFillColor(ORANGE)
        c.rect(x + 16, H - 209 - n * 19, 3, 11, stroke=0, fill=1)
        c.setFont("Inter-Semi", 9)
        c.setFillColor(TEXT)
        c.drawString(x + 26, H - 207 - n * 19, s)
    top = 150
    c.setFillColor(HexColor("#0B0A09"))
    c.roundRect(M, 40, W - 2 * M, top - 40 + 10, 10, stroke=0, fill=1)
    c.setFillColor(ORANGE)
    c.rect(M, 40, 4, top - 30, stroke=0, fill=1)
    _eyebrow(c, "Takeaway", M + 20, top - 12)
    _para(c, 'Built fast. Built secure. <font color="#F26B1D">Built with the floor.</font>', M + 20, top - 20, W - 2 * M - 40, _style(20, "Inter-X"))
    _para(c, TAKEAWAY, M + 20, top - 50, W - 2 * M - 40, _style(9.5, color=MUTE, leading=13))
    c.showPage()


META = {"date": "", "prepared_for": ""}


def build_pdf(apps, stages, load, single=False, prepared_for="", date="") -> bytes:
    META.update(date=date, prepared_for=prepared_for.strip()[:80])
    buf = io.BytesIO()
    c = canvas.Canvas(buf, pagesize=(W, H))
    c.setTitle("ISCT · Infrastructure Solutions Control Tower")
    c.setAuthor("Vertiv · Pelzer 27")
    if single:
        _app_page(c, apps[0], apps[0].get("_index", 1), load, 1)
    else:
        _cover(c, apps)
        _stage_page(c, apps, stages, 2)
        for i, app in enumerate(apps, start=1):
            _app_page(c, app, i, load, i + 2)
        _closing(c, apps, len(apps) + 3)
    c.save()
    return buf.getvalue()
