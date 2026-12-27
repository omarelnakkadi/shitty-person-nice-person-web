"""Compile TV 1, TV 2, Digital 1, and Digital 2 media CSVs into hosted PDFs in public/resources/."""

import csv
import html
import subprocess
import tempfile
from pathlib import Path

CHROME = Path(r"C:\Program Files\Google\Chrome\Application\chrome.exe")
SRC_DIR = Path(r"E:\AntigravityProjects\us-media-scraper\exports")
OUT_DIR = Path(r"E:\AntigravityProjects\shitty-person-nice-person-web\public\resources")
OLD_JSON = Path(r"E:\AntigravityProjects\shitty-person-nice-person-web\public\data\media-directory.json")

CONFIGS = [
    {
        "src": SRC_DIR / "tv_1_named_staff_directors.csv",
        "out": OUT_DIR / "tv-1-named-staff-directors.pdf",
        "title": "US Local TV — Named Staff & News Directors (TV 1)",
        "cols": [
            ("director_or_staff_name", "Name"),
            ("role_or_title", "Role / Title"),
            ("station", "Station"),
            ("email", "Email"),
            ("market_or_city", "Market / City"),
            ("state", "ST"),
            ("phone", "Phone"),
            ("website", "Website"),
        ],
    },
    {
        "src": SRC_DIR / "tv_2_tips_assignment_desks.csv",
        "out": OUT_DIR / "tv-2-tips-assignment-desks.pdf",
        "title": "US Local TV — Tips & Assignment Desks (TV 2)",
        "cols": [
            ("station", "Station"),
            ("outlet_key", "Call"),
            ("tips_desk_email", "Tips / Desk Email"),
            ("market_or_city", "Market / City"),
            ("state", "ST"),
            ("phone", "Phone"),
            ("contact_page_url", "Contact Page"),
        ],
    },
    {
        "src": SRC_DIR / "digital_1_named_staff_directors.csv",
        "out": OUT_DIR / "digital-1-named-staff-directors.pdf",
        "title": "US Digital News — Named Staff & Editors (Digital 1)",
        "cols": [
            ("director_or_staff_name", "Name"),
            ("role_or_title", "Role / Title"),
            ("outlet", "Outlet"),
            ("email", "Email"),
            ("market_or_city", "City"),
            ("state", "ST"),
            ("phone", "Phone"),
            ("website", "Website"),
        ],
    },
    {
        "src": SRC_DIR / "digital_2_tips_assignment_desks.csv",
        "out": OUT_DIR / "digital-2-tips-assignment-desks.pdf",
        "title": "US Digital News — Tips & Assignment Desks (Digital 2)",
        "cols": [
            ("outlet", "Outlet"),
            ("tips_desk_email", "Tips / Desk Email"),
            ("market_or_city", "City"),
            ("state", "ST"),
            ("phone", "Phone"),
            ("contact_page_url", "Contact Page"),
            ("website", "Website"),
        ],
    },
]

CSS = """
@page { size: letter landscape; margin: 0.45in 0.4in 0.5in 0.4in; }
body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Inter, Arial, sans-serif; color: #16181d; margin: 0; font-size: 8pt; }
header { margin-bottom: 10pt; border-bottom: 1.5pt solid #141c27; padding-bottom: 6pt; display: flex; justify-content: space-between; align-items: baseline; }
h1 { font-size: 13pt; margin: 0; color: #141c27; }
.meta { font-size: 8pt; color: #646c7a; }
table { width: 100%; border-collapse: collapse; table-layout: fixed; }
thead { display: table-header-group; }
tr { page-break-inside: avoid; }
th { background: #141c27; color: #ffffff; text-align: left; padding: 4pt 5pt; font-size: 7.2pt; text-transform: uppercase; letter-spacing: 0.04em; }
td { padding: 3.5pt 5pt; border-bottom: 0.5pt solid #e4e2dc; vertical-align: top; word-wrap: break-word; overflow-wrap: anywhere; font-size: 7.4pt; line-height: 1.3; }
tbody tr:nth-child(even) { background: #f8f7f4; }
a { color: #1f4d3f; text-decoration: none; }
"""


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    if OLD_JSON.exists():
        OLD_JSON.unlink()
        if OLD_JSON.parent.exists() and not any(OLD_JSON.parent.iterdir()):
            OLD_JSON.parent.rmdir()

    with tempfile.TemporaryDirectory() as tmp:
        tmp_dir = Path(tmp)
        for cfg in CONFIGS:
            with cfg["src"].open("r", encoding="utf-8-sig", newline="") as f:
                rows = list(csv.DictReader(f))
            ths = "".join(f"<th>{html.escape(lbl)}</th>" for _, lbl in cfg["cols"])
            trs = []
            for r in rows:
                tds = []
                for key, _ in cfg["cols"]:
                    val = (r.get(key) or "").strip()
                    esc = html.escape(val)
                    if key in ("email", "tips_desk_email") and val:
                        tds.append(f'<td><a href="mailto:{esc}">{esc}</a></td>')
                    elif key in ("website", "contact_page_url") and val.startswith(("http://", "https://")):
                        short = val.replace("https://", "").replace("http://", "").rstrip("/")
                        if len(short) > 42:
                            short = short[:39] + "..."
                        tds.append(f'<td><a href="{esc}">{html.escape(short)}</a></td>')
                    else:
                        tds.append(f"<td>{esc}</td>")
                trs.append("<tr>" + "".join(tds) + "</tr>")

            doc = (
                f'<!doctype html><html><head><meta charset="utf-8">'
                f'<title>{html.escape(cfg["title"])}</title><style>{CSS}</style></head>'
                f'<body><header><h1>{html.escape(cfg["title"])}</h1>'
                f'<span class="meta">{len(rows):,} records · Shitty Person, Nice Person Resources</span></header>'
                f'<table><thead><tr>{ths}</tr></thead><tbody>{"".join(trs)}</tbody></table>'
                f"</body></html>"
            )
            html_file = tmp_dir / (cfg["out"].stem + ".html")
            html_file.write_text(doc, encoding="utf-8")

            subprocess.run(
                [
                    str(CHROME),
                    "--headless=new",
                    "--disable-gpu",
                    "--no-pdf-header-footer",
                    f'--print-to-pdf={cfg["out"]}',
                    html_file.as_uri(),
                ],
                check=True,
            )
            size_kb = cfg["out"].stat().st_size / 1024
            print(f'Built {cfg["out"].name}: {len(rows):,} rows ({size_kb:.1f} KB)', flush=True)


if __name__ == "__main__":
    main()
