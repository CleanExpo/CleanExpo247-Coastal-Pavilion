"""Live checks for the CleanExpo247 public preview. Usage: python check_live.py C1|C2|C3|C4
Each check prints PASS:<id> only when the live site proves the criterion; anything else exits 1."""
import sys, urllib.request

BASE = "https://cleanexpo247-hall.vercel.app"


def get(path, limit=None):
    req = urllib.request.Request(BASE + path, headers={"User-Agent": "Mozilla/5.0 (done-check)"})
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.status, r.headers.get("content-type", ""), (r.read(limit) if limit else r.read())


def main(c):
    if c == "C1":  # the hall page is public: HTTP 200 with no login, and it is the hall
        s, t, b = get("/")
        ok = s == 200 and b"NRPG TRADE HALL" in b and b"cdn.jsdelivr.net/npm/three@" in b  # the 3D engine is loaded (was three.min.js under r128)
    elif c == "C2":  # a story film is served as real video
        s, t, b = get("/media/story-open-247.mp4", 2_000_000)
        ok = s == 200 and t.startswith("video/mp4") and len(b) == 2_000_000
    elif c == "C3":  # the 3D models are served
        s, t, b = get("/models/chair.json")
        ok = s == 200 and len(b) > 1000 and b.lstrip()[:1] == b"{"
    elif c == "C4":  # preview is hidden from search and has no claude.ai-only wording
        s, t, b = get("/")
        ok = s == 200 and b'name="robots" content="noindex' in b and b"Open the hall from its claude.ai link" not in b
    elif c == "C5":  # the booth offer is honest: price shown, online booking "coming soon", no dead-end hand-off to NRPG
        s, t, b = get("/trade-hall")
        h = b.decode("utf-8", "replace")
        i = h.find("{name:'Booth Available'")
        rec = h[i:h.find("\n", i)] if i >= 0 else ""
        j = h.find('<section id="join">')  # the exhibit/visit section, found by id so a heading wording change cannot hide it
        sec = h[j:h.find("</section>", j)] if j >= 0 else ""
        ok = (s == 200 and bool(rec) and bool(sec)
              and "A$490" in rec and "coming soon" in rec.lower() and "nrpg.business" not in rec
              and "A$490" in sec and "coming soon" in sec.lower()
              and "A$1,500" in h and "COMING SOON" in h and "SPONSOR SLOT AVAILABLE" not in h)
    else:
        print("unknown check", c); return 1
    print(("PASS:" if ok else "FAIL:") + c, s, t)
    return 0 if ok else 1


if __name__ == "__main__":
    try:
        sys.exit(main(sys.argv[1]))
    except Exception as e:  # an unreachable site is a failure, never a pass
        print("FAIL:", sys.argv[1], type(e).__name__, e); sys.exit(1)
