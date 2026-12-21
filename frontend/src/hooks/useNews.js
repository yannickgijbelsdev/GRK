import { useEffect, useMemo, useState } from 'react';
import { sentenceCase } from '../lib/text';
import { slugify } from '../lib/slug';

const API_BASE = 'https://clr.koodh.com/api/news';

// -------- Module-level caches (shared across components & remounts) --------
const listCaches = new Map();       // category → { fetchedAt, articles[] }
const listPromises = new Map();     // category → in-flight Promise
const detailCache = new Map();      // id → article
const detailPromises = new Map();

const LIST_TTL_MS = 5 * 60 * 1000; // 5 min
const DEFAULT_LIMIT = 50;
const DEFAULT_CATEGORY = 'nieuws-uit-de-buurt';

const fetchList = async (category = DEFAULT_CATEGORY) => {
  const cached = listCaches.get(category);
  if (cached && Date.now() - cached.fetchedAt < LIST_TTL_MS) {
    return cached.articles;
  }
  if (listPromises.has(category)) return listPromises.get(category);

  const p = fetch(`${API_BASE}/grk/${encodeURIComponent(category)}?limit=${DEFAULT_LIMIT}`, { cache: 'no-store' })
    .then((r) => (r.ok ? r.json() : null))
    .then((data) => {
      // The new clr.koodh.com API returns articles under `items` while the
      // previous clara endpoint used `articles`. Accept either so the rest of
      // the app keeps working without touching individual components.
      const raw = (data && (Array.isArray(data.items) ? data.items : (Array.isArray(data.articles) ? data.articles : []))) || [];
      // Dedupe on title+excerpt (the API sometimes returns near-duplicates).
      const seen = new Set();
      const articles = [];
      for (const a of raw) {
        const key = `${(a.title || '').trim()}|${(a.excerpt || '').slice(0, 80)}`;
        if (seen.has(key)) continue;
        seen.add(key);
        articles.push(a);
      }
      listCaches.set(category, { fetchedAt: Date.now(), articles });
      return articles;
    })
    .catch(() => [])
    .finally(() => { listPromises.delete(category); });

  listPromises.set(category, p);
  return p;
};

const fetchOne = async (id) => {
  if (!id) return null;
  if (detailCache.has(id)) return detailCache.get(id);
  if (detailPromises.has(id)) return detailPromises.get(id);
  const p = fetch(`${API_BASE}/articles/${encodeURIComponent(id)}`, { cache: 'no-store' })
    .then((r) => (r.ok ? r.json() : null))
    .then((data) => {
      if (data && data.id) detailCache.set(id, data);
      return data;
    })
    .catch(() => null)
    .finally(() => { detailPromises.delete(id); });
  detailPromises.set(id, p);
  return p;
};

// The lists above hold only the newest articles. For an older one, ask Clara
// for the slug itself; when Clara spells it differently (é → "" instead of
// "e"), page through the older articles and compare titles.
const OLDER_PAGE = 100;
const MAX_OLDER_PAGES = 20;

const findOlderArticle = async (param, slug, lists) => {
  const direct = await fetchOne(param);
  if (direct && direct.id && direct.main_site_slug === 'grk') return direct;

  const search = async (category, first) => {
    if (!first || first.length < DEFAULT_LIMIT) return null; // nothing older
    for (let page = 0; page < MAX_OLDER_PAGES; page += 1) {
      const offset = DEFAULT_LIMIT + page * OLDER_PAGE;
      let items = [];
      try {
        const r = await fetch(`${API_BASE}/grk/${encodeURIComponent(category)}?limit=${OLDER_PAGE}&offset=${offset}`);
        const data = r.ok ? await r.json() : null;
        items = (data && data.items) || [];
      } catch { /* offline: treated as not found */ }
      const hit = items.find((a) => a.slug === param || slugify(a.title) === slug);
      if (hit) return hit;
      if (items.length < OLDER_PAGE) return null;
    }
    return null;
  };
  const hits = await Promise.all(ARTICLE_CATEGORIES.map((c, i) => search(c, lists[i])));
  const hit = hits.find(Boolean);
  return hit ? fetchOne(hit.id) : null;
};

// -------- Helpers --------
export const extractFirstImage = (html) => {
  if (!html || typeof html !== 'string') return '';
  const m = html.match(/<img[^>]+src=["']([^"']+)["']/i);
  return m ? m[1] : '';
};

export const hasAudio = (html) => {
  if (!html || typeof html !== 'string') return false;
  return /<audio[\s>]/i.test(html);
};

const fmtDate = (iso) => {
  if (!iso) return '';
  try {
    return new Intl.DateTimeFormat('nl-NL', {
      timeZone: 'Europe/Brussels',
      day: 'numeric', month: 'long', year: 'numeric',
    }).format(new Date(iso));
  } catch { return ''; }
};

export const articleDate = (a) => fmtDate(a?.original_date || a?.published_at || a?.created_at);

// -------- Hooks --------
export const useNewsArticles = (category = DEFAULT_CATEGORY) => {
  const initial = listCaches.get(category);
  const [articles, setArticles] = useState(initial ? initial.articles : null);
  const [loading, setLoading] = useState(!articles);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetchList(category).then((items) => {
      if (cancelled) return;
      setArticles(items);
      setLoading(false);
    });
    return () => { cancelled = true; };
  }, [category]);

  const cased = useMemo(
    () => (articles || []).map((a) => ({ ...a, title: sentenceCase(a.title) })),
    [articles],
  );
  return { articles: cased, loading };
};

/**
 * Returns meta info derived from the article. If the body is needed (image
 * missing, or audio presence unknown) the detail is fetched in the background.
 */
export const useArticleMeta = (article) => {
  const cachedDetail = article?.id && detailCache.has(article.id) ? detailCache.get(article.id) : null;
  const [thumbnail, setThumbnail] = useState(
    article?.image_url || (cachedDetail ? extractFirstImage(cachedDetail.body) : '')
  );
  const [audio, setAudio] = useState(cachedDetail ? hasAudio(cachedDetail.body) : false);
  const [isLiveblog, setIsLiveblog] = useState(
    !!(article?.is_liveblog || cachedDetail?.is_liveblog)
  );

  useEffect(() => {
    if (!article) return;
    let cancelled = false;
    fetchOne(article.id).then((data) => {
      if (cancelled || !data) return;
      if (!article.image_url) {
        const img = extractFirstImage(data.body);
        if (img) setThumbnail(img);
      }
      setAudio(hasAudio(data.body));
      setIsLiveblog(!!data.is_liveblog);
    });
    return () => { cancelled = true; };
  }, [article]);

  return { thumbnail, hasAudio: audio, isLiveblog };
};

/**
 * Backwards-compatible thumbnail-only hook.
 */
export const useArticleThumbnail = (article) => useArticleMeta(article).thumbnail;

// Every news category that has article pages on the site. An article link
// carries only a slug, so it is looked up in these lists.
export const ARTICLE_CATEGORIES = [
  'nieuws-uit-de-buurt',
  'social-club',
  'events-tickets',
  'club-genk-on-stage',
  'levensloop-genk',
  'sport-op-maandag',
  'the-final-countdown',
];

export const useNewsArticle = (idOrSlug) => {
  // Detect: UUID → fetch directly. Anything else → slug, must resolve against the list.
  const isUuid = !!idOrSlug && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(idOrSlug);
  const cached = isUuid && detailCache.has(idOrSlug) ? detailCache.get(idOrSlug) : null;
  // Remember which URL parameter the loaded article belongs to. When the
  // parameter changes (clicking another article in "Meer uit …"), the previous
  // article must not be returned for the new URL: the detail page would then
  // "canonicalize" the new URL back to the old article, and the two pages keep
  // redirecting to each other.
  const [result, setResult] = useState(() => ({ key: idOrSlug, article: cached, notFound: false }));
  const current = result.key === idOrSlug;
  const article = current ? result.article : cached;
  const notFound = current ? result.notFound : false;
  const loading = !article && !notFound;

  useEffect(() => {
    let cancelled = false;

    const resolve = async () => {
      if (!idOrSlug) return null;
      if (isUuid) return fetchOne(idOrSlug);
      // Slug path — look in every category, exact matches first.
      const candidates = await Promise.all(ARTICLE_CATEGORIES.map((c) => fetchList(c)));
      const all = candidates.flatMap((list) => list || []);
      const slug = slugify(idOrSlug);
      // Exact match on Clara's own slug, or on the slug of the title.
      let found = all.find((a) => a.slug === idOrSlug || slugify(a.title) === slug);
      // Legacy fallback: URLs generated when we still capped slugs at 80
      // chars stripped-past the trailing "-". Match by prefix so bookmarks
      // from the old scheme keep working.
      if (!found) {
        found = all.find((a) => {
          const s = slugify(a.title);
          return s && slug && (s.startsWith(slug) || slug.startsWith(s));
        });
      }
      return found ? fetchOne(found.id) : findOlderArticle(idOrSlug, slug, candidates);
    };

    resolve().then((data) => {
      if (cancelled) return;
      setResult({ key: idOrSlug, article: data || null, notFound: !data });
    });
    return () => { cancelled = true; };
  }, [idOrSlug, isUuid]);

  const casedArticle = useMemo(
    () => (article ? { ...article, title: sentenceCase(article.title) } : article),
    [article],
  );
  return { article: casedArticle, loading, notFound };
};
