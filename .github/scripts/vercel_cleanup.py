"""Vercel eski deployment temizligi (Deployment Storage tasarrufu).

Kural: her proje icin
  - son KEEP_LATEST adet READY production deployment HER ZAMAN korunur (canli surum dahil),
  - son MAX_AGE_DAYS gunde olusturulan her sey korunur,
  - geri kalan (eski preview / eski production / ERROR / CANCELED) silinir.
APPLY=true degilse sadece listeler (dry-run), hicbir sey silmez.
"""
import json
import os
import sys
import time
import urllib.error
import urllib.request

TOKEN = os.environ["VERCEL_TOKEN"]
TEAM = os.environ.get("VERCEL_TEAM_ID", "team_VWwFjoFcLaK4yHjAGMsiA3kS")
PROJECTS = {
    "lexis": "prj_7gK1wYYIX5AaSTOMsBwkFaiWXw4z",
    "lexis-web": "prj_qB0n4qNuQlf41YrQ58sLZdC2eZNJ",
}
KEEP_LATEST = int(os.environ.get("KEEP_LATEST", "10"))
MAX_AGE_DAYS = int(os.environ.get("MAX_AGE_DAYS", "14"))
APPLY = os.environ.get("APPLY", "false").lower() == "true"


def call(method, path, **params):
    q = "&".join(f"{k}={v}" for k, v in {**params, "teamId": TEAM}.items())
    req = urllib.request.Request(
        f"https://api.vercel.com{path}?{q}",
        method=method,
        headers={"Authorization": f"Bearer {TOKEN}"},
    )
    with urllib.request.urlopen(req, timeout=60) as r:
        body = r.read().decode() or "{}"
    return json.loads(body)


def list_all(project_id):
    out, until = [], None
    while True:
        params = {"projectId": project_id, "limit": 100}
        if until:
            params["until"] = until
        data = call("GET", "/v6/deployments", **params)
        out += data.get("deployments", [])
        nxt = (data.get("pagination") or {}).get("next")
        if not nxt:
            return out
        until = nxt


def main():
    cutoff = (time.time() - MAX_AGE_DAYS * 86400) * 1000
    total_del = failed = 0
    for name, pid in PROJECTS.items():
        deps = sorted(list_all(pid), key=lambda d: d["created"], reverse=True)
        prod_ready = [d for d in deps if d.get("target") == "production" and d.get("state") == "READY"]
        keep = {d["uid"] for d in prod_ready[:KEEP_LATEST]}
        keep |= {d["uid"] for d in deps if d["created"] >= cutoff}
        victims = [d for d in deps if d["uid"] not in keep]
        print(f"[{name}] toplam={len(deps)} korunan={len(keep)} silinecek={len(victims)} apply={APPLY}")
        for d in victims:
            label = f"{d['uid']} {d.get('state')} {d.get('target')} {d.get('url')}"
            if not APPLY:
                print("  (dry-run) silinecekti:", label)
                continue
            try:
                call("DELETE", f"/v13/deployments/{d['uid']}")
                total_del += 1
                print("  silindi:", label)
            except urllib.error.HTTPError as e:
                failed += 1
                print(f"  SILINEMEDI ({e.code}):", label)
    print(f"bitti: silinen={total_del} basarisiz={failed}")
    if failed and APPLY and total_del == 0:
        sys.exit(1)


main()