"""Aimpact private GSC report. Install google-auth and requests.
Authenticate: gcloud auth application-default login --scopes=https://www.googleapis.com/auth/webmasters.readonly,https://www.googleapis.com/auth/cloud-platform
Use an OAuth client authorized for Search Console if required by gcloud.
Run: python scripts/ai_visibility.py --output /tmp/aimpact-report.html
Keep reports outside the public website and never commit credentials or reports.
"""
import argparse
import datetime as dt
import html
from pathlib import Path
from urllib.parse import quote
import google.auth
from google.auth.transport.requests import AuthorizedSession

SCOPE = "https://www.googleapis.com/auth/webmasters.readonly"
BASE = "https://www.googleapis.com/webmasters/v3"

def query(session, site, start, end, ai=False, dimensions=()):
    body = {"startDate": str(start), "endDate": str(end), "type": "web",
            "dimensions": list(dimensions), "dataState": "final", "rowLimit": 25}
    if ai:
        body["scope"] = "generativeAi"
    response = session.post(BASE + "/sites/" + quote(site, safe="") + "/searchAnalytics/query", json=body, timeout=60)
    response.raise_for_status()
    return response.json().get("rows", [])

def totals(rows):
    clicks = sum(r["clicks"] for r in rows)
    impressions = sum(r["impressions"] for r in rows)
    return clicks, impressions, 100 * clicks / impressions if impressions else None

def fmt_count(value):
    return f"{value:.0f}" if isinstance(value, float) and value.is_integer() else str(value)

def fmt_ctr(value):
    return "—" if value is None else f"{value:.2f} %"

def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--site", default="sc-domain:aimpact.ch")
    p.add_argument("--instagram", action="store_true", help="Include verified @ademaimpact property if available")
    p.add_argument("--output", required=True, type=Path)
    args = p.parse_args()
    credentials, _ = google.auth.default(scopes=[SCOPE])
    session = AuthorizedSession(credentials)
    response = session.get(BASE + "/sites", timeout=60)
    response.raise_for_status()
    properties = [s for s in response.json().get("siteEntry", []) if s.get("permissionLevel") != "siteUnverifiedUser"]
    if args.site not in {s["siteUrl"] for s in properties}:
        raise SystemExit("Property not verified/accessible: " + args.site)
    sites = [args.site]
    if args.instagram:
        sites += [s["siteUrl"] for s in properties if s.get("platformProperty", {}).get("platform", "").lower() == "instagram" and s.get("platformProperty", {}).get("handle", "").lower().lstrip("@") == "ademaimpact"]
    end = dt.date.today() - dt.timedelta(days=4)
    start = end - dt.timedelta(days=27)
    previous_end = start - dt.timedelta(days=1)
    previous_start = previous_end - dt.timedelta(days=27)
    sections = []
    for site in sites:
        sections.append("<h2>" + html.escape(site) + "</h2>")
        for label, a, b in [("Aktuell", start, end), ("Vorperiode", previous_start, previous_end)]:
            for name, ai in [("Google Web gesamt", False), ("Google KI-Suche", True)]:
                rows = query(session, site, a, b, ai)
                c, i, ctr = totals(rows)
                sections.append(f"<p>{label} · {name}: {fmt_count(c)} Klicks | {fmt_count(i)} Impressionen | CTR {fmt_ctr(ctr)}</p>")
        for dimension in ["page", "country", "device"]:
            rows = query(session, site, start, end, True, [dimension])
            sections.append("<h3>KI: " + dimension + " (max. 25 Zeilen)</h3><table><tr><th>Wert</th><th>Klicks</th><th>Impressionen</th></tr>")
            for row in rows:
                sections.append("<tr><td>" + html.escape(str(row["keys"][0])) + "</td><td>" + fmt_count(row["clicks"]) + "</td><td>" + fmt_count(row["impressions"]) + "</td></tr>")
            sections.append("</table>")
        if args.instagram and len(sites) == 1:
            sections.append("<p>Instagram: keine passende verifizierte Property gefunden.</p>")
    document = """<!doctype html><html lang="de-CH"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Aimpact AI Visibility</title><style>body{background:#111;color:#eee;font:16px system-ui;max-width:960px;margin:40px auto;padding:20px}h1,h2,h3{color:#d4af37}td,th{padding:10px;border-bottom:1px solid #555;text-align:left;overflow-wrap:anywhere}table{width:100%}</style><h1>AIMPACT · AI Visibility</h1>""" + f"<p>{start} bis {end} | Vorperiode {previous_start} bis {previous_end}</p><p>Quelle: Google Search Console API. Web-Textsuche; KI ist Teilmenge der Gesamtsuche. Keine KI-Positionen oder Suchanfragen. Leere erfolgreiche Antworten ergeben null Klicks und Impressionen; API-Fehler brechen den Report ab.</p>" + "".join(sections) + "</html>"
    args.output.write_text(document, encoding="utf-8")

if __name__ == "__main__":
    main()
