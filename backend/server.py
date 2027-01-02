"""GRK backend (grk.fm).

Responsibilities:
  * Social-share HTML: per-article Open Graph / Twitter meta tags rendered from
    the Clara news API (clr.koodh.com) so link previews show the right image.
  * "Gedraaid" history: a background poller stores the tracks GRK plays (from
    the Clara RDS API) in MongoDB with a rolling 28-day retention.

All configuration comes from environment variables (see backend/.env.example).
"""

import asyncio
import hmac
import html
import logging
import os
import re
import time
from contextlib import asynccontextmanager
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Optional

import httpx
from dotenv import load_dotenv
from fastapi import APIRouter, FastAPI, Header, HTTPException, Request
from fastapi.responses import HTMLResponse
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, Field
from starlette.middleware.cors import CORSMiddleware

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
)
logger = logging.getLogger("grk")


def _env_bool(name: str, default: bool = False) -> bool:
    return os.environ.get(name, str(default)).strip().lower() in {"1", "true", "yes", "on"}


# -----------------------------------------------------------------------------
# Configuration
# -----------------------------------------------------------------------------
MONGO_URL = os.environ["MONGO_URL"]
DB_NAME = os.environ["DB_NAME"]

SITE_URL = os.environ.get("SITE_URL", "https://grk.fm").rstrip("/")
CLARA_BASE = os.environ.get("CLARA_BASE_URL", "https://clr.koodh.com").rstrip("/")

# Comma-separated list of allowed browser origins. Never "*".
CORS_ORIGINS = [
    o.strip()
    for o in os.environ.get("CORS_ORIGINS", f"{SITE_URL},https://www.grk.fm").split(",")
    if o.strip() and o.strip() != "*"
]

# Optional browser relay for "now playing" (only needed when this server cannot
# reach clr.koodh.com itself). Off by default: it is an unauthenticated write.
ENABLE_BROWSER_RELAY = _env_bool("ENABLE_BROWSER_RELAY", False)

# /api/diagnostics/poller is only served when this token is set and supplied.
DIAGNOSTICS_TOKEN = os.environ.get("DIAGNOSTICS_TOKEN", "")

ENABLE_DOCS = _env_bool("ENABLE_API_DOCS", False)

# Clara endpoints
NEWS_API_BASE = f"{CLARA_BASE}/api/news/grk"
NEWS_ARTICLE_URL = f"{CLARA_BASE}/api/news/articles"
NOW_JSON_URL = f"{CLARA_BASE}/api/rds/grk/now-playing"
SHOW_URL = f"{CLARA_BASE}/api/rds/grk/live.json"
PRESENTERS_URL = f"{CLARA_BASE}/api/rds/grk/presenter.json"

RETENTION = timedelta(days=28)
DEDUPE_WINDOW = timedelta(minutes=3)
POLL_INTERVAL = 10

client = AsyncIOMotorClient(MONGO_URL)
db = client[DB_NAME]


# -----------------------------------------------------------------------------
# App
# -----------------------------------------------------------------------------
@asynccontextmanager
async def lifespan(_app: FastAPI):
    try:
        await db.recent_tracks.create_index("stored_at")
        await db.recent_tracks.create_index([("artist", 1), ("title", 1), ("stored_at", -1)])
    except Exception:
        logger.exception("index create failed")
    try:
        await _dedupe_existing_tracks()
    except Exception:
        logger.exception("dedupe cleanup failed")
    app.state.http = httpx.AsyncClient(timeout=15, follow_redirects=False)
    task = asyncio.create_task(_poll_now_playing())
    try:
        yield
    finally:
        task.cancel()
        await app.state.http.aclose()
        client.close()


app = FastAPI(
    title="GRK API",
    lifespan=lifespan,
    docs_url="/api/docs" if ENABLE_DOCS else None,
    redoc_url=None,
    openapi_url="/api/openapi.json" if ENABLE_DOCS else None,
)
api_router = APIRouter(prefix="/api")


@app.middleware("http")
async def security_headers(request: Request, call_next):
    response = await call_next(request)
    response.headers.setdefault("X-Content-Type-Options", "nosniff")
    response.headers.setdefault("Referrer-Policy", "strict-origin-when-cross-origin")
    response.headers.setdefault("X-Frame-Options", "SAMEORIGIN")
    return response


app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)


@api_router.get("/health")
async def health():
    return {"status": "ok"}


# -----------------------------------------------------------------------------
# Share / Open-Graph endpoint
# -----------------------------------------------------------------------------
# Social scrapers don't run JS. These routes return the SPA index.html with the
# article's meta tags injected, so real users still get the full React app.
CATEGORY_TO_PATH = {
    "nieuws": "nieuws-uit-de-buurt",
    "social-club": "social-club",
    "events-tickets": "events-tickets",
    "club-genk-on-stage": "club-genk-on-stage",
    "sport-op-maandag": "sport-op-maandag",
    "the-final-countdown": "the-final-countdown",
}
DEFAULT_OG_IMAGE = f"{SITE_URL}/assets/grk-logo-fallback.png"
MAX_SLUG_LEN = 200
SLUG_RE = re.compile(r"^[\w-]{1,200}\Z", re.UNICODE)

# Small in-memory cache so a burst of scraper hits doesn't hammer Clara.
_LIST_CACHE: dict = {}
_LIST_TTL = 60.0


def _slugify(text: str) -> str:
    if not text:
        return ""
    text = text.lower()
    text = re.sub(r"[^\w\s-]", "", text, flags=re.UNICODE)
    text = re.sub(r"[\s_-]+", "-", text).strip("-")
    return text[:160]


def _strip_html(s: str) -> str:
    return re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", s or "")).strip()


def _first_img(body: str) -> str:
    if not body:
        return ""
    m = re.search(r'<img[^>]+src=["\']([^"\']+)["\']', body, flags=re.I)
    return m.group(1) if m else ""


def _safe_http_url(url: str, fallback: str) -> str:
    """Only allow absolute http(s) URLs in meta tags."""
    if isinstance(url, str) and re.match(r"^https?://[^\s\"'<>]+$", url.strip(), re.I):
        return url.strip()
    return fallback


async def _fetch_json(url: str):
    try:
        r = await app.state.http.get(url)
    except httpx.HTTPError:
        return None
    if r.status_code >= 400:
        return None
    try:
        return r.json()
    except ValueError:
        return None


async def _list_category(category: str):
    now = time.monotonic()
    hit = _LIST_CACHE.get(category)
    if hit and now - hit[0] < _LIST_TTL:
        return hit[1]
    data = await _fetch_json(f"{NEWS_API_BASE}/{category}?limit=50")
    if data is None:
        return None
    items = (data.get("items") or data.get("articles") or []) if isinstance(data, dict) else []
    _LIST_CACHE[category] = (now, items)
    return items


@app.get("/api/share/{kind}/{slug}", response_class=HTMLResponse)
async def share_article(kind: str, slug: str):
    page = await _render_share_html(kind, slug)
    # Scrapers read the meta tags; a person who opens the shared link is sent
    # on to the article. `kind` is a known category here, but check the slug.
    path = f"/{kind}/{slug}" if SLUG_RE.match(slug) else f"/{kind}"
    redirect = f'<script>location.replace("{path}")</script>\n</head>'
    return HTMLResponse(
        page.body.decode("utf-8").replace("</head>", redirect, 1),
        headers={"Cache-Control": page.headers["Cache-Control"]},
    )


# Same handler without the /api prefix so a reverse proxy can route bot traffic
# for these paths straight to the backend. See deploy/nginx-share-snippet.conf.
@app.get("/nieuws/{slug}", response_class=HTMLResponse)
async def share_article_nieuws(slug: str):
    return await _render_share_html("nieuws", slug)


@app.get("/social-club/{slug}", response_class=HTMLResponse)
async def share_article_socialclub(slug: str):
    return await _render_share_html("social-club", slug)


@app.get("/events-tickets/{slug}", response_class=HTMLResponse)
async def share_article_events(slug: str):
    return await _render_share_html("events-tickets", slug)


@app.get("/club-genk-on-stage/{slug}", response_class=HTMLResponse)
async def share_article_clubgenk(slug: str):
    return await _render_share_html("club-genk-on-stage", slug)


@app.get("/the-final-countdown/{slug}", response_class=HTMLResponse)
async def share_article_finalcountdown(slug: str):
    return await _render_share_html("the-final-countdown", slug)


@app.get("/sport-op-maandag/{slug}", response_class=HTMLResponse)
async def share_article_sport(slug: str):
    return await _render_share_html("sport-op-maandag", slug)


async def _render_share_html(kind: str, slug: str):
    category = CATEGORY_TO_PATH.get(kind)
    if not category:
        raise HTTPException(404, "Unknown category")
    if not SLUG_RE.match(slug or ""):
        return HTMLResponse(_load_spa_index(), headers={"Cache-Control": "no-store"})

    items = await _list_category(category)
    if items is None:
        # Clara unreachable: serve the plain SPA instead of an error page.
        return HTMLResponse(_load_spa_index(), headers={"Cache-Control": "no-store"})

    article = next((a for a in items if _slugify(a.get("title")) == slug), None)
    if not article:
        # Legacy share links: slugs used to be capped at 80 characters.
        article = next(
            (
                a for a in items
                if _slugify(a.get("title")) and (
                    _slugify(a.get("title")).startswith(slug)
                    or slug.startswith(_slugify(a.get("title")))
                )
            ),
            None,
        )
    if not article:
        # Older than the newest 50: Clara also accepts the slug itself.
        older = await _fetch_json(f"{NEWS_ARTICLE_URL}/{slug}")
        if isinstance(older, dict) and older.get("main_site_slug") == "grk":
            article = older
    if not article:
        return HTMLResponse(_load_spa_index(), headers={"Cache-Control": "no-store"})

    article_id = str(article.get("id") or "")
    if re.match(r"^[A-Za-z0-9_-]{1,64}$", article_id):
        detail = await _fetch_json(f"{NEWS_ARTICLE_URL}/{article_id}")
        if isinstance(detail, dict):
            article = detail

    title = str(article.get("title") or "GRK")
    body = str(article.get("body") or "")
    image = _safe_http_url(article.get("image_url") or _first_img(body), DEFAULT_OG_IMAGE)
    excerpt = str(article.get("excerpt") or _strip_html(body)[:220])
    if len(excerpt) > 220:
        excerpt = excerpt[:217] + "…"
    canonical = f"{SITE_URL}/{kind}/{slug}"
    injected = _inject_meta(
        _load_spa_index(),
        title=f"{title} — GRK",
        description=excerpt,
        image=image,
        url=canonical,
    )
    return HTMLResponse(injected, headers={"Cache-Control": "public, max-age=120"})


_SPA_INDEX_CACHE = {"html": "", "mtime": 0.0, "path": None}


def _spa_index_paths():
    configured = os.environ.get("SPA_INDEX_PATH")
    if configured:
        yield Path(configured)
    yield ROOT_DIR.parent / "frontend" / "build" / "index.html"
    yield ROOT_DIR.parent / "frontend" / "public" / "index.html"


def _load_spa_index() -> str:
    for p in _spa_index_paths():
        if p.exists():
            mtime = p.stat().st_mtime
            if _SPA_INDEX_CACHE["mtime"] != mtime or _SPA_INDEX_CACHE["path"] != p:
                _SPA_INDEX_CACHE.update(html=p.read_text(encoding="utf-8"), mtime=mtime, path=p)
            return _SPA_INDEX_CACHE["html"]
    return "<!doctype html><html><head><title>GRK</title></head><body></body></html>"


_TAG_REPLACERS = (
    (re.compile(r"<title>[^<]*</title>", re.I), "<title>{value}</title>", "title"),
    (re.compile(r'<meta\s+name=["\']description["\'][^>]*>', re.I),
     '<meta name="description" content="{value}" />', "description"),
    (re.compile(r'<meta\s+property=["\']og:title["\'][^>]*>', re.I),
     '<meta property="og:title" content="{value}" />', "title"),
    (re.compile(r'<meta\s+property=["\']og:description["\'][^>]*>', re.I),
     '<meta property="og:description" content="{value}" />', "description"),
    (re.compile(r'<meta\s+property=["\']og:image["\'][^>]*>', re.I),
     '<meta property="og:image" content="{value}" />', "image"),
    (re.compile(r'<meta\s+property=["\']og:url["\'][^>]*>', re.I),
     '<meta property="og:url" content="{value}" />', "url"),
    (re.compile(r'<meta\s+property=["\']og:type["\'][^>]*>', re.I),
     '<meta property="og:type" content="article" />', None),
    (re.compile(r'<meta\s+name=["\']twitter:title["\'][^>]*>', re.I),
     '<meta name="twitter:title" content="{value}" />', "title"),
    (re.compile(r'<meta\s+name=["\']twitter:description["\'][^>]*>', re.I),
     '<meta name="twitter:description" content="{value}" />', "description"),
    (re.compile(r'<meta\s+name=["\']twitter:image["\'][^>]*>', re.I),
     '<meta name="twitter:image" content="{value}" />', "image"),
    (re.compile(r'<link\s+rel=["\']canonical["\'][^>]*>', re.I),
     '<link rel="canonical" href="{value}" />', "url"),
)


def _inject_meta(html_src: str, *, title: str, description: str, image: str, url: str) -> str:
    """Replace the SPA's meta tags with article-specific, HTML-escaped values.

    A function is used as the regex replacement so that backslashes or group
    references in article content (e.g. a title containing "\\1") can never be
    interpreted by the regex engine."""
    values = {"title": title, "description": description, "image": image, "url": url}
    out = html_src
    for pattern, template, key in _TAG_REPLACERS:
        rep = template.replace("{value}", html.escape(values[key], quote=True)) if key else template
        out, n = pattern.subn(lambda _m, r=rep: r, out, count=1)
        if n == 0:
            out = out.replace("</head>", rep + "\n</head>", 1)
    return out


# -----------------------------------------------------------------------------
# "Gedraaid" history
# -----------------------------------------------------------------------------
def _parse_dt(val):
    if isinstance(val, datetime):
        return val if val.tzinfo else val.replace(tzinfo=timezone.utc)
    if isinstance(val, str) and val:
        try:
            dt = datetime.fromisoformat(val.replace("Z", "+00:00"))
            return dt if dt.tzinfo else dt.replace(tzinfo=timezone.utc)
        except ValueError:
            return None
    return None


@api_router.get("/now-playing/recent")
async def recent_tracks():
    cutoff = datetime.now(timezone.utc) - RETENTION
    cursor = db.recent_tracks.find(
        {"stored_at": {"$gte": cutoff}},
        {"_id": 0, "stored_at": 0},
    ).sort("time", -1).limit(2000)
    tracks = await cursor.to_list(length=2000)
    dedup = []
    for t in tracks:
        if dedup:
            last = dedup[-1]
            if (last.get("artist") or "").lower() == (t.get("artist") or "").lower() \
                    and (last.get("title") or "").lower() == (t.get("title") or "").lower():
                a = _parse_dt(last.get("time"))
                b = _parse_dt(t.get("time"))
                if a and b and abs(a - b) < DEDUPE_WINDOW:
                    continue
        dedup.append(t)
    return {"tracks": dedup[:500]}


class TrackReport(BaseModel):
    artist: str = Field("", max_length=200)
    title: str = Field(..., max_length=200)
    started_at: Optional[str] = Field(None, max_length=40)
    show: Optional[str] = Field("", max_length=200)
    host: Optional[str] = Field("", max_length=200)


# Simple per-IP limiter for the relay endpoint.
_RELAY_HITS: dict = {}
_RELAY_LIMIT = 10  # requests
_RELAY_WINDOW = 60.0  # seconds


def _relay_allowed(ip: str) -> bool:
    now = time.monotonic()
    hits = [t for t in _RELAY_HITS.get(ip, []) if now - t < _RELAY_WINDOW]
    if len(hits) >= _RELAY_LIMIT:
        _RELAY_HITS[ip] = hits
        return False
    hits.append(now)
    _RELAY_HITS[ip] = hits
    if len(_RELAY_HITS) > 10000:
        _RELAY_HITS.clear()
    return True


@api_router.post("/now-playing/report")
async def report_track(body: TrackReport, request: Request):
    """Browser relay — disabled unless ENABLE_BROWSER_RELAY=true."""
    if not ENABLE_BROWSER_RELAY:
        raise HTTPException(404, "Not found")
    ip = request.headers.get("x-real-ip") or (request.client.host if request.client else "?")
    if not _relay_allowed(ip):
        raise HTTPException(429, "Too many requests")

    artist = body.artist.strip()
    title = body.title.strip()
    if not title:
        return {"stored": False, "reason": "empty title"}
    if not artist and re.search(r"feelgood\s*station", title, re.I):
        return {"stored": False, "reason": "filler"}
    started_dt = _parse_dt((body.started_at or "").strip())
    now = datetime.now(timezone.utc)
    # Reject timestamps that are clearly bogus (future or far in the past).
    if started_dt and not (now - timedelta(hours=2) <= started_dt <= now + timedelta(minutes=5)):
        started_dt = None
    started = started_dt.isoformat() if started_dt else ""
    saved = await _store_track(artist, title, started, (body.show or "").strip(), (body.host or "").strip())
    if saved:
        POLLER_STATE["saves"] += 1
        POLLER_STATE["last_success_at"] = now.isoformat()
    return {"stored": saved}


async def _store_track(artist: str, title: str, started: str, show: str, host: str) -> bool:
    now = datetime.now(timezone.utc)
    dup = await db.recent_tracks.find_one(
        {"artist": artist, "title": title, "stored_at": {"$gte": now - DEDUPE_WINDOW}},
        {"_id": 1},
    )
    if dup is not None:
        return False
    key = f"{artist}|{title}|{started}"
    doc = {
        "_id": key,
        "artist": artist,
        "title": title,
        "time": started or now.isoformat(),
        "show": show,
        "host": host,
        "stored_at": now,
    }
    res = await db.recent_tracks.update_one({"_id": key}, {"$setOnInsert": doc}, upsert=True)
    await db.recent_tracks.delete_many({"stored_at": {"$lt": now - RETENTION}})
    return res.upserted_id is not None


@api_router.get("/diagnostics/poller")
async def diagnostics_poller(x_diagnostics_token: str = Header("")):
    """Poller status. Requires DIAGNOSTICS_TOKEN via the X-Diagnostics-Token header."""
    if not DIAGNOSTICS_TOKEN or not hmac.compare_digest(x_diagnostics_token, DIAGNOSTICS_TOKEN):
        raise HTTPException(404, "Not found")
    try:
        total = await db.recent_tracks.count_documents({})
    except Exception:
        total = None
    return {"now": datetime.now(timezone.utc).isoformat(), "mongo_total_tracks": total, **POLLER_STATE}


app.include_router(api_router)


def _parse_track(raw: str):
    if not raw:
        return "", ""
    idx = raw.find(" - ")
    if idx > 0:
        return raw[:idx].strip(), raw[idx + 3:].strip()
    return "", raw.strip()


def _extract_value(resp):
    """Plain-text value from Clara's {value,...} JSON, or legacy plain text."""
    if not isinstance(resp, httpx.Response) or resp.status_code >= 400:
        return ""
    try:
        body = resp.json()
        if isinstance(body, dict):
            v = body.get("value")
            if isinstance(v, str) and v.strip():
                return v.strip()[:200]
            lst = body.get("list")
            if isinstance(lst, list) and lst:
                return str(lst[0] or "").strip()[:200]
            return ""
    except ValueError:
        pass
    return resp.text.strip()[:200]


POLLER_STATE = {
    "started_at": None,
    "last_poll_at": None,
    "last_success_at": None,
    "last_error_at": None,
    "last_error": None,
    "polls": 0,
    "saves": 0,
    "last_track": None,
}


async def _poll_now_playing():
    """Every POLL_INTERVAL seconds pull Clara's now-playing and store new tracks."""
    POLLER_STATE["started_at"] = datetime.now(timezone.utc).isoformat()
    last_key = ""
    try:
        latest = await db.recent_tracks.find_one(sort=[("stored_at", -1)])
        if latest:
            last_key = latest.get("_id", "")
    except Exception as e:
        POLLER_STATE["last_error"] = f"seed: {type(e).__name__}"
        POLLER_STATE["last_error_at"] = datetime.now(timezone.utc).isoformat()
    while True:
        POLLER_STATE["polls"] += 1
        POLLER_STATE["last_poll_at"] = datetime.now(timezone.utc).isoformat()
        try:
            h = app.state.http
            data_r, show_r, pres_r = await asyncio.gather(
                h.get(NOW_JSON_URL), h.get(SHOW_URL), h.get(PRESENTERS_URL),
                return_exceptions=True,
            )
            if not isinstance(data_r, httpx.Response) or data_r.status_code >= 400:
                detail = (
                    f"http {data_r.status_code}" if isinstance(data_r, httpx.Response)
                    else type(data_r).__name__
                )
                POLLER_STATE["last_error"] = f"now-playing {detail}"
                POLLER_STATE["last_error_at"] = datetime.now(timezone.utc).isoformat()
            else:
                payload = data_r.json()
                raw = str(
                    payload.get("original_song_title")
                    or payload.get("song_title")
                    or payload.get("raw_song_title")
                    or ""
                )[:400]
                artist, title = _parse_track(raw)
                POLLER_STATE["last_success_at"] = datetime.now(timezone.utc).isoformat()
                is_filler = not artist and re.search(r"feelgood\s*station", title, re.I)
                if title and not is_filler:
                    started_at = str(payload.get("song_started_at") or "")[:40]
                    key = f"{artist}|{title}|{started_at}"
                    POLLER_STATE["last_track"] = {"artist": artist, "title": title}
                    if key != last_key:
                        last_key = key
                        if await _store_track(
                            artist, title, started_at,
                            _extract_value(show_r), _extract_value(pres_r),
                        ):
                            POLLER_STATE["saves"] += 1
        except asyncio.CancelledError:
            raise
        except Exception as e:
            POLLER_STATE["last_error"] = type(e).__name__
            POLLER_STATE["last_error_at"] = datetime.now(timezone.utc).isoformat()
            logger.exception("recent-tracks poller failed")
        await asyncio.sleep(POLL_INTERVAL)


async def _dedupe_existing_tracks():
    """Delete rows whose artist+title already appears within DEDUPE_WINDOW of
    an earlier row. Keeps the oldest row for a given play."""
    cursor = db.recent_tracks.find({}, {"artist": 1, "title": 1, "time": 1, "stored_at": 1}).sort("stored_at", 1)
    seen = {}
    to_delete = []
    async for doc in cursor:
        a = (doc.get("artist") or "").strip().lower()
        t = (doc.get("title") or "").strip().lower()
        when = _parse_dt(doc.get("stored_at")) or _parse_dt(doc.get("time"))
        if not when:
            continue
        prev = seen.get((a, t))
        if prev is not None and (when - prev) < DEDUPE_WINDOW:
            to_delete.append(doc["_id"])
            continue
        seen[(a, t)] = when
    if to_delete:
        await db.recent_tracks.delete_many({"_id": {"$in": to_delete}})
        logger.info("dedupe cleanup removed %s rows", len(to_delete))
