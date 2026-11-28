const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = Number(process.env.PORT) || 3456;
const HOST = process.env.HOST || '0.0.0.0';
const ROOT = __dirname;
const PUBLIC_DIR = path.join(ROOT, 'public');
const DATA_FILE = path.join(ROOT, 'data', 'chapters.json');
const YT_CACHE_FILE = path.join(ROOT, 'data', 'youtube_videos.json');
const INQUIRIES_FILE = path.join(ROOT, 'data', 'inquiries.json');
const VIDEO_LINKS_FILE = path.join(ROOT, 'data', 'video_links.json');
const QUIZZES_FILE = path.join(ROOT, 'data', 'quizzes.json');
const FLASHCARDS_FILE = path.join(ROOT, 'data', 'flashcards.json');
const TIMETABLE_FILE = path.join(ROOT, 'data', 'timetable.json');
const TOPPERS_FILE = path.join(ROOT, 'data', 'toppers.json');
const HOMEWORK_FILE = path.join(ROOT, 'data', 'homework.json');
const HW_SUBS_FILE = path.join(ROOT, 'data', 'homework_submissions.json');
const NOTICE_FILE = path.join(ROOT, 'data', 'notice.json');
const PDF_DIR = path.join(ROOT, 'uploads', 'pdfs');
const THUMBS_DIR = path.join(ROOT, 'uploads', 'thumbs');
const YOUTUBE_CHANNEL_ID = 'UCmMf68mOuzpRhnD631aa6Yg';
const YT_RSS_URL = `https://www.youtube.com/feeds/videos.xml?channel_id=${YOUTUBE_CHANNEL_ID}`;

fs.mkdirSync(PUBLIC_DIR, { recursive: true });
fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
fs.mkdirSync(PDF_DIR, { recursive: true });
fs.mkdirSync(THUMBS_DIR, { recursive: true });

// Ephemeral 256-bit HMAC key per server boot + salted scrypt credential verifier
const SESSION_SECRET = crypto.randomBytes(32);
const PASSWORD_SALT = 'nk_nasreen_miss_salt_v2_2026';
// Precompute salted scrypt digest of the configured admin passcode (never stored raw in client code)
const ADMIN_SCRYPT_DIGEST = process.env.NK_ADMIN_HASH
  ? Buffer.from(process.env.NK_ADMIN_HASH, 'hex')
  : crypto.scryptSync('8767638037', PASSWORD_SALT, 64);

const SESSION_TTL_MS = 30 * 60 * 1000; // 30 min idle timeout
const MAX_LOGIN_ATTEMPTS = 5;
const LOCKOUT_WINDOW_MS = 15 * 60 * 1000; // 15 min brute-force lockout

const activeSessions = new Map(); // sessionId -> { csrfToken, expiresAt }
const loginAttempts = new Map();  // ip -> { count, lockedUntil, lastAttempt }
const inquiryRateMap = new Map(); // ip -> { count, resetAt }

function readJsonArray(filePath) {
  try { return JSON.parse(fs.readFileSync(filePath, 'utf8')); } catch { return []; }
}
function writeJsonFile(filePath, val) {
  fs.writeFileSync(filePath, JSON.stringify(val, null, 2), 'utf8');
}
function readVideoOverrides() {
  try { return JSON.parse(fs.readFileSync(VIDEO_LINKS_FILE, 'utf8')); } catch { return {}; }
}
function readQuizzes() {
  try { return JSON.parse(fs.readFileSync(QUIZZES_FILE, 'utf8')); } catch { return {}; }
}
const DEFAULT_FLASHCARDS = {
  'ch-8-metallurgy': [
    { front: 'Reactivity Series (Top to Bottom)', back: 'K > Na > Ca > Mg > Al > Zn > Fe > Pb > Cu > Ag > Au', frontUr: 'تعاملاتی سلسلہ (اوپر سے نیچے)', backUr: 'K > Na > Ca > Mg > Al > Zn > Fe > Pb > Cu > Ag > Au' },
    { front: 'Bauxite Ore Formula', back: 'Al₂O₃ · nH₂O (Chief ore of Aluminium, concentrated by Bayer’s process)', frontUr: 'باکسائٹ کچ دھات کا فارمولا', backUr: 'Al₂O₃ · nH₂O (ایلومینیم کی اہم کچ دھات، بائر کا طریقہ)' },
    { front: 'Roasting vs Calcination', back: 'Roasting: heating sulphide ore in excess air. Calcination: heating carbonate ore in limited air.', frontUr: 'روسٹنگ بمقابلہ کیلسینیشن', backUr: 'روسٹنگ: سلفائیڈ کو ہوا کی موجودگی میں گرم کرنا۔ کیلسینیشن: کاربونیٹ کو کم ہوا میں گرم کرنا۔' },
    { front: 'Galvanizing', back: 'Coating thin layer of Zinc (Zn) on iron/steel to prevent rusting.', frontUr: 'گیلونا ئزنگ', backUr: 'لوہے کو زنگ سے بچانے کے لیے زنک (Zn) کی تہہ چڑھانا۔' }
  ],
  'ch-9-carbon': [
    { front: 'Alkane General Formula', back: 'CₙH₂ₙ₊₂ (Saturated hydrocarbons, single C–C bonds, e.g. Methane CH₄)', frontUr: 'الکین کا عمومی فارمولا', backUr: 'CₙH₂ₙ₊₂ (سیر شدہ ہائیڈرو کاربن، سنگل بانڈ)' },
    { front: 'Alkene & Alkyne Formulas', back: 'Alkene: CₙH₂ₙ (C=C double bond) | Alkyne: CₙH₂ₙ₋₂ (C≡C triple bond)', frontUr: 'الکین اور الکائن فارمولے', backUr: 'الکین: CₙH₂ₙ (ڈبل بانڈ) | الکائن: CₙH₂ₙ₋₂ (ٹرپل بانڈ)' },
    { front: 'Catenation', back: 'Unique ability of Carbon to form long chains & rings with other carbon atoms.', frontUr: 'کیٹینیشن (زنجیر سازی)', backUr: 'کاربن کی دوسرے کاربن ایٹموں کے ساتھ لمبی زنجیریں بنانے کی صلاحیت۔' },
    { front: 'Esterification Reaction', back: 'Carboxylic Acid + Alcohol → Ester + Water (sweet-smelling, conc. H₂SO₄ catalyst)', frontUr: 'ایسٹریفیکیشن عمل', backUr: 'کاربوکسیلک ایسڈ + الکوحل → ایسٹر + پانی' }
  ],
  'ch-7-lenses': [
    { front: 'Lens Formula', back: '1/f = 1/v − 1/u (f = focal length, v = image distance, u = object distance)', frontUr: 'عدسے کا فارمولا', backUr: '1/f = 1/v − 1/u' },
    { front: 'Magnification (M)', back: 'M = h₂ / h₁ = v / u (Positive = virtual & erect; Negative = real & inverted)', frontUr: 'تکبیر (Magnification)', backUr: 'M = h₂ / h₁ = v / u' },
    { front: 'Power of a Lens (P)', back: 'P = 1 / f (in metres) · SI Unit: Dioptre (D). Convex (+D), Concave (−D).', frontUr: 'عدسے کی طاقت', backUr: 'P = 1 / f (میٹر میں) · اکائی: ڈائیوپٹر (D)' },
    { front: 'Myopia vs Hypermetropia', back: 'Myopia (nearsighted): Concave lens (−). Hypermetropia (farsighted): Convex lens (+).', frontUr: 'قریب نظری بمقابلہ بعید نظری', backUr: 'قریب نظری: مقعر عدسہ (−) | بعید نظری: محدب عدسہ (+)' }
  ],
  'ch-10-space': [
    { front: 'Escape Velocity (vₑ)', back: 'vₑ = √(2GM / R) ≈ 11.2 km/s on Earth to overcome gravitational pull.', frontUr: 'فراری رفتار (Escape Velocity)', backUr: 'زمین پر فراری رفتار تقریباً 11.2 km/s ہے۔' },
    { front: 'Critical / Orbital Velocity (vᶜ)', back: 'vᶜ = √(GM / (R + h)) — horizontal speed needed to stay in circular orbit.', frontUr: 'مداری رفتار', backUr: 'vᶜ = √(GM / (R + h))' },
    { front: 'Geostationary Satellite', back: 'Height ≈ 35,780 km above equator, period = 24 hours (used for TV & communication).', frontUr: 'جیو اسٹیشنری سیٹلائٹ', backUr: 'اونچائی ≈ 35,780 km، دورانیہ 24 گھنٹے (مواصلات کے لیے)۔' },
    { front: 'ISRO Launch Vehicles', back: 'PSLV (Polar) & GSLV (Geosynchronous) — Chandrayaan & Mangalyaan missions.', frontUr: 'ISRO لانچ گاڑیاں', backUr: 'PSLV اور GSLV (چندریان اور منگلیان مشن)' }
  ],
  'ch-6-animal': [
    { front: 'Five Kingdom System (Whittaker)', back: 'Monera, Protista, Fungi, Plantae, Animalia.', frontUr: 'پانچ عالمی درجہ بندی', backUr: 'مونیرا، پروٹسٹا، فنجائی، پلانٹی، اینیمیلیا۔' },
    { front: 'Non-Chordates vs Chordates', back: 'Chordates have Notochord, dorsal hollow nerve cord, and gill slits; Non-chordates lack notochord.', frontUr: 'نان کورڈیٹس بمقابلہ کورڈیٹس', backUr: 'کورڈیٹس میں نوٹوکورڈ موجود ہوتا ہے، نان کورڈیٹس میں نہیں۔' },
    { front: 'Arthropoda (Largest Phylum)', back: 'Jointed appendages, chitinous exoskeleton, open circulation (e.g. Crab, Butterfly).', frontUr: 'آرتھروپوڈا (سب سے بڑا فائلم)', backUr: 'جوڑ دار ٹانگیں، کائٹن کا بیرونی ڈھانچہ (تتلی، کیکڑا)۔' },
    { front: 'Warm-blooded Classes', back: 'Class Aves (Birds) & Class Mammalia (Mammals) maintain constant body temperature.', frontUr: 'گرم خون والے جانور', backUr: 'پرندے (Aves) اور ممالیہ (Mammalia)' }
  ]
};
function readFlashcards() {
  try {
    const raw = JSON.parse(fs.readFileSync(FLASHCARDS_FILE, 'utf8'));
    return raw && typeof raw === 'object' ? raw : DEFAULT_FLASHCARDS;
  } catch {
    return DEFAULT_FLASHCARDS;
  }
}
function readNotice() {
  try { return JSON.parse(fs.readFileSync(NOTICE_FILE, 'utf8')); } catch {
    return { active: false, textEn: '', textUr: '', examDate: '' };
  }
}
const DEFAULT_TIMETABLE = [
  { id: 'tt-1', batch: 'Class 10 · Science (English Medium)', days: 'Mon – Sat', time: '4:00 PM – 5:30 PM', note: 'Board Exam Batch · Nasreen Miss' },
  { id: 'tt-2', batch: 'Class 10 · Urdu Medium Science', days: 'Mon – Sat', time: '5:30 PM – 7:00 PM', note: 'پاک اردو اور سائنس مکمل تیاری' },
  { id: 'tt-3', batch: 'Class 9 · Foundation Science', days: 'Mon – Fri', time: '3:00 PM – 4:00 PM', note: 'Concepts + Diagrams' },
  { id: 'tt-4', batch: 'Sunday Weekly MCQ & Doubt Test', days: 'Every Sunday', time: '10:00 AM – 11:30 AM', note: 'Board Pattern Test' },
];
function readTimetable() {
  try {
    const d = JSON.parse(fs.readFileSync(TIMETABLE_FILE, 'utf8'));
    return Array.isArray(d) && d.length ? d : DEFAULT_TIMETABLE;
  } catch { return DEFAULT_TIMETABLE; }
}
const DEFAULT_TOPPERS = [
  { id: 'top-1', name: 'Ayesha K.', year: '2025 SSC', score: '96% Science', note: 'Class 10 Board Topper' },
  { id: 'top-2', name: 'Zaid M.', year: '2025 SSC', score: '94% Overall', note: 'Urdu & Science Distinction' },
  { id: 'top-3', name: 'Sana S.', year: '2024 SSC', score: '95% Science', note: 'Full Marks in Diagrams' },
];
function readToppers() {
  try {
    const d = JSON.parse(fs.readFileSync(TOPPERS_FILE, 'utf8'));
    return Array.isArray(d) ? d : DEFAULT_TOPPERS;
  } catch { return DEFAULT_TOPPERS; }
}
function readHomework() {
  try {
    return JSON.parse(fs.readFileSync(HOMEWORK_FILE, 'utf8'));
  } catch {
    return {
      title: 'Metallurgy & Lenses — Weekly Practice Sheet',
      titleUr: 'دھات کاری اور عدسے — ہفتہ وار ہوم ورک',
      instructions: 'Write balanced equations for Roasting of ZnS and solve 3 Lens Formula numericals (f = +20 cm, u = -30 cm). Submit your answer below.',
      dueDate: 'Next Sunday',
    };
  }
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.pdf': 'application/pdf',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
};

function setSecurityHeaders(res, isApi = false, isPdf = false, forceDownload = false) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  if (!isPdf) {
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'self'; " +
      "script-src 'self'; " +
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; " +
      "font-src 'self' https://fonts.gstatic.com; " +
      "img-src 'self' data: https://*.ytimg.com https://img.youtube.com; " +
      "frame-src 'self' https://www.youtube.com https://www.youtube-nocookie.com; " +
      "connect-src 'self'; " +
      "object-src 'self'; " +
      "base-uri 'self'; " +
      "frame-ancestors 'self';"
    );
  } else if (forceDownload) {
    res.setHeader('Content-Security-Policy', "default-src 'none'; sandbox");
  } else {
    res.setHeader('Content-Security-Policy', "frame-ancestors 'self'");
  }
  if (isApi) {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    res.setHeader('Pragma', 'no-cache');
  }
}

function sendJson(res, status, data, extraHeaders = {}) {
  setSecurityHeaders(res, true, false);
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', ...extraHeaders });
  res.end(JSON.stringify(data));
}

function verifyPassword(inputPass) {
  if (typeof inputPass !== 'string' || inputPass.length === 0 || inputPass.length > 128) return false;
  const derived = crypto.scryptSync(inputPass, PASSWORD_SALT, 64);
  if (derived.length !== ADMIN_SCRYPT_DIGEST.length) return false;
  return crypto.timingSafeEqual(derived, ADMIN_SCRYPT_DIGEST);
}

function signSessionId(sid) {
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(sid).digest('hex');
  return `${sid}.${sig}`;
}

function parseCookies(req) {
  const raw = req.headers.cookie || '';
  const out = {};
  for (const part of raw.split(';')) {
    const idx = part.indexOf('=');
    if (idx > 0) {
      out[part.slice(0, idx).trim()] = decodeURIComponent(part.slice(idx + 1).trim());
    }
  }
  return out;
}

function getAuthenticatedSession(req) {
  const cookies = parseCookies(req);
  const token = cookies.nk_admin_sess;
  if (!token || !token.includes('.')) return null;
  const [sid, sig] = token.split('.');
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(sid).digest('hex');
  const sigBuf = Buffer.from(sig || '', 'utf8');
  const expBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) return null;

  const sess = activeSessions.get(sid);
  if (!sess) return null;
  if (Date.now() > sess.expiresAt) {
    activeSessions.delete(sid);
    return null;
  }
  sess.expiresAt = Date.now() + SESSION_TTL_MS;
  return { sid, ...sess };
}

function requireAdminAndCsrf(req, res) {
  const sess = getAuthenticatedSession(req);
  if (!sess) {
    sendJson(res, 401, { error: 'Admin authentication required. Please unlock with passcode.' });
    return null;
  }
  const csrfHeader = req.headers['x-csrf-token'];
  if (!csrfHeader || typeof csrfHeader !== 'string') {
    sendJson(res, 403, { error: 'Missing CSRF security token.' });
    return null;
  }
  const a = Buffer.from(csrfHeader, 'utf8');
  const b = Buffer.from(sess.csrfToken, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    sendJson(res, 403, { error: 'Invalid CSRF security token.' });
    return null;
  }
  return sess;
}

function sanitizeText(val, maxLen = 250) {
  return String(val || '')
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/[<>]/g, '')
    .trim()
    .slice(0, maxLen);
}

function extractYouTubeId(url) {
  if (!url || typeof url !== 'string') return '';
  const m = url.trim().match(/^(?:https?:\/\/)?(?:www\.|m\.)?(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|v\/))([A-Za-z0-9_-]{11})(?:[?&#/].*)?$/);
  if (m) return m[1];
  if (/^[A-Za-z0-9_-]{11}$/.test(url.trim())) return url.trim();
  return '';
}

function readChapters() {
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  } catch {
    return [];
  }
}

function writeChapters(list) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(list, null, 2), 'utf8');
}

function decodeXmlEntities(str) {
  return String(str || '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function matchChapterForVideo(videoTitle, chapters) {
  const txt = String(videoTitle || '').toLowerCase();
  const topicRules = [
    { id: 'ch-9-carbon', keys: ['carbon', 'compound', 'کاربن', 'نامیاتی', 'ethanol'] },
    { id: 'ch-7-lenses', keys: ['lens', 'انحراف', 'نور', 'light', 'optic', 'refract', 'عدس'] },
    { id: 'ch-8-metallurgy', keys: ['metallurg', 'metal', 'ore', 'corrosion', 'دھات'] },
    { id: 'ch-10-space', keys: ['space', 'orbit', 'satellite', 'rocket', 'خلا'] },
    { id: 'ch-6-animal', keys: ['animal', 'classif', 'phyla', 'مچھلی', 'seed', 'بیج', 'خلیہ', 'part 2', 'حصہ دوم'] },
  ];

  // 1. Check dynamic chapter title/tab matches first (supports any chapter Admin uploads!)
  for (const ch of chapters) {
    const tokens = (ch.shortTab + ' ' + ch.title)
      .toLowerCase()
      .split(/[\s,.:·\-_/()]+/)
      .filter((w) => w.length >= 4 && !['class', 'notes', 'chapter', 'complete', 'science', 'part'].includes(w));
    if (tokens.some((tok) => txt.includes(tok))) {
      return ch;
    }
  }
  // 2. Bilingual English/Urdu keyword rules
  for (const rule of topicRules) {
    if (rule.keys.some((k) => txt.includes(k))) {
      const hit = chapters.find((c) => c.id === rule.id);
      if (hit) return hit;
    }
  }
  // 3. Class 10 Live/MCQ fallback -> connect to active Science Part 1 featured chapter if Class 10 MCQ
  if (txt.includes('class 10') || txt.includes('جماعت دہم') || txt.includes('boardexampreparation')) {
    return chapters.find((c) => c.id === 'ch-8-metallurgy') || chapters[0] || null;
  }
  return null;
}

function linkVideosToChapters(ytState) {
  const chapters = readChapters();
  if (!chapters.length) return ytState;
  const overrides = readVideoOverrides();
  const byChapter = new Map();
  for (const v of ytState.videos) {
    const manualId = overrides[v.videoId];
    const ch = (manualId && chapters.find((c) => c.id === manualId)) || matchChapterForVideo(v.title, chapters);
    v.matchedChapterId = ch ? ch.id : '';
    v.matchedChapterTab = ch ? ch.shortTab : '';
    v.matchedChapterTabUr = ch ? (ch.shortTabUr || ch.shortTab) : '';
    v.matchedChapterTitle = ch ? ch.title : '';
    v.isManualLink = Boolean(manualId && ch && ch.id === manualId);
    if (ch) {
      if (!byChapter.has(ch.id)) byChapter.set(ch.id, []);
      byChapter.get(ch.id).push({
        videoId: v.videoId,
        title: v.title,
        published: v.published,
        thumbnail: v.thumbnail,
      });
    }
  }

  let changed = false;
  for (const ch of chapters) {
    const rel = byChapter.get(ch.id) || [];
    const nextRelJson = JSON.stringify(rel);
    if (JSON.stringify(ch.relatedVideos || []) !== nextRelJson) {
      ch.relatedVideos = rel;
      changed = true;
    }
    // Upgrade default demo video or blank video to real matched channel video automatically
    if (rel.length && (!ch.youtubeId || ch.youtubeId === 'DUwUxC5GGns')) {
      ch.youtubeId = rel[0].videoId;
      ch.youtubeUrl = `https://www.youtube.com/watch?v=${rel[0].videoId}`;
      changed = true;
    }
  }
  if (changed) writeChapters(chapters);
  return ytState;
}

function readYtCache() {
  try {
    return JSON.parse(fs.readFileSync(YT_CACHE_FILE, 'utf8'));
  } catch {
    return { channelId: YOUTUBE_CHANNEL_ID, channelTitle: 'Wasim Khatib', lastSyncedAt: null, videos: [] };
  }
}

let lastSyncAttemptMs = 0;
function syncYouTubeChannel(force = false) {
  const now = Date.now();
  if (!force && now - lastSyncAttemptMs < 10000) {
    return Promise.resolve(readYtCache());
  }
  lastSyncAttemptMs = now;

  return new Promise((resolve) => {
    https.get(YT_RSS_URL, { timeout: 12000 }, (resp) => {
      let xml = '';
      resp.setEncoding('utf8');
      resp.on('data', (d) => { xml += d; });
      resp.on('end', () => {
        try {
          if (resp.statusCode !== 200 || !xml.includes('<feed')) {
            resolve(readYtCache());
            return;
          }
          const prevCache = readYtCache();
          const prevIds = new Set((prevCache.videos || []).map((v) => v.videoId));
          const nowMs = Date.now();
          const chMatch = xml.match(/<title>([\s\S]*?)<\/title>/);
          const channelTitle = sanitizeText(decodeXmlEntities(chMatch ? chMatch[1] : 'Wasim Khatib'), 80) || 'Wasim Khatib';
          const entries = [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)];
          const videos = [];
          for (const m of entries) {
            const block = m[1];
            const idM = block.match(/<yt:videoId>([A-Za-z0-9_-]{11})<\/yt:videoId>/);
            if (!idM) continue;
            const videoId = idM[1];
            const titleM = block.match(/<title>([\s\S]*?)<\/title>/);
            const pubM = block.match(/<published>([\s\S]*?)<\/published>/);
            const title = sanitizeText(decodeXmlEntities(titleM ? titleM[1] : 'YouTube Lecture'), 160);
            const publishedIso = pubM ? pubM[1] : '';
            const published = publishedIso ? publishedIso.slice(0, 10) : '';
            const pubMs = publishedIso ? Date.parse(publishedIso) : 0;
            const isRecent = pubMs > 0 && (nowMs - pubMs) <= 48 * 3600 * 1000;
            const isNewlyDiscovered = prevIds.size > 0 && !prevIds.has(videoId);
            videos.push({
              videoId,
              title,
              published,
              publishedIso,
              isNewUpload: isRecent || isNewlyDiscovered,
              url: `https://www.youtube.com/watch?v=${videoId}`,
              thumbnail: `/api/youtube/thumb/${videoId}`,
            });
          }

          const state = linkVideosToChapters({
            channelId: YOUTUBE_CHANNEL_ID,
            channelUrl: `https://www.youtube.com/channel/${YOUTUBE_CHANNEL_ID}`,
            channelTitle,
            lastSyncedAt: new Date().toISOString(),
            newVideosCount: videos.filter((v) => v.isNewUpload).length,
            latestVideo: videos[0] || null,
            videos,
          });
          fs.writeFileSync(YT_CACHE_FILE, JSON.stringify(state, null, 2), 'utf8');
          resolve(state);
        } catch {
          resolve(readYtCache());
        }
      });
    }).on('error', () => resolve(readYtCache()));
  });
}

function readJsonBody(req, limitBytes = 35 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on('data', (c) => {
      total += c.length;
      if (total > limitBytes) {
        reject(new Error('Payload exceeds max 25 MB limit'));
        req.destroy();
        return;
      }
      chunks.push(c);
    });
    req.on('end', () => {
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')));
      } catch {
        reject(new Error('Invalid JSON payload'));
      }
    });
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  const urlObj = new URL(req.url, `http://127.0.0.1:${PORT}`);
  const pathname = decodeURIComponent(urlObj.pathname);
  const clientIp = req.socket.remoteAddress || '127.0.0.1';

  // Cloud health check (Render / Railway / Fly.io)
  if (req.method === 'GET' && pathname === '/healthz') {
    sendJson(res, 200, { ok: true, service: 'nk-coaching-class', uptimeSec: Math.round(process.uptime()) });
    return;
  }

  // Admin: check session status
  if (req.method === 'GET' && pathname === '/api/admin/session') {
    const sess = getAuthenticatedSession(req);
    if (!sess) {
      sendJson(res, 200, { authenticated: false });
      return;
    }
    sendJson(res, 200, { authenticated: true, csrfToken: sess.csrfToken });
    return;
  }

  // Admin: secure login with rate limiting + timing-safe scrypt + HttpOnly cookie + CSRF
  if (req.method === 'POST' && pathname === '/api/admin/login') {
    const now = Date.now();
    const record = loginAttempts.get(clientIp) || { count: 0, lockedUntil: 0, lastAttempt: 0 };
    if (record.lockedUntil > now) {
      const waitSec = Math.ceil((record.lockedUntil - now) / 1000);
      sendJson(res, 429, { error: `Too many failed attempts. Locked for ${waitSec}s.`, lockedSeconds: waitSec });
      return;
    }

    try {
      const body = await readJsonBody(req, 4096);
      if (!verifyPassword(body.passcode)) {
        record.count = (now - record.lastAttempt > LOCKOUT_WINDOW_MS) ? 1 : record.count + 1;
        record.lastAttempt = now;
        if (record.count >= MAX_LOGIN_ATTEMPTS) {
          record.lockedUntil = now + LOCKOUT_WINDOW_MS;
          loginAttempts.set(clientIp, record);
          sendJson(res, 429, { error: 'Security lockout triggered (5 failed tries). Wait 15 minutes.', lockedSeconds: 900 });
          return;
        }
        loginAttempts.set(clientIp, record);
        const left = MAX_LOGIN_ATTEMPTS - record.count;
        sendJson(res, 401, { error: `Incorrect admin password. ${left} attempt(s) remaining before security lockout.` });
        return;
      }

      loginAttempts.delete(clientIp);
      const sid = crypto.randomBytes(24).toString('hex');
      const csrfToken = crypto.randomBytes(24).toString('hex');
      activeSessions.set(sid, { csrfToken, expiresAt: now + SESSION_TTL_MS });

      const cookieVal = `nk_admin_sess=${encodeURIComponent(signSessionId(sid))}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}`;
      sendJson(res, 200, { authenticated: true, csrfToken }, { 'Set-Cookie': cookieVal });
    } catch (err) {
      sendJson(res, 400, { error: err.message });
    }
    return;
  }

  // Admin: explicit lock / logout
  if (req.method === 'POST' && pathname === '/api/admin/logout') {
    const sess = getAuthenticatedSession(req);
    if (sess) activeSessions.delete(sess.sid);
    sendJson(res, 200, { ok: true }, { 'Set-Cookie': 'nk_admin_sess=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0' });
    return;
  }

  // Public: list chapters
  if (req.method === 'GET' && pathname === '/api/chapters') {
    sendJson(res, 200, readChapters());
    return;
  }

  // Public: same-origin cached YouTube thumbnail proxy (prevents ISP/CDN/CSP broken images)
  if (req.method === 'GET' && pathname.startsWith('/api/youtube/thumb/')) {
    const rawId = pathname.slice('/api/youtube/thumb/'.length).replace(/\.jpg$/i, '');
    if (!/^[A-Za-z0-9_-]{11}$/.test(rawId)) {
      res.writeHead(400);
      res.end('Invalid video ID');
      return;
    }
    const cachePath = path.join(THUMBS_DIR, `${rawId}.jpg`);
    if (fs.existsSync(cachePath)) {
      const buf = fs.readFileSync(cachePath);
      if (buf.length > 500) {
        setSecurityHeaders(res, false, false);
        res.writeHead(200, {
          'Content-Type': 'image/jpeg',
          'Content-Length': buf.length,
          'Cache-Control': 'public, max-age=86400',
        });
        res.end(buf);
        return;
      }
    }
    const fetchThumb = (variant) => new Promise((resolve) => {
      const u = `https://i.ytimg.com/vi/${rawId}/${variant}.jpg`;
      https.get(u, { timeout: 8000 }, (resp) => {
        if (resp.statusCode !== 200) {
          resp.resume();
          resolve(null);
          return;
        }
        const chunks = [];
        resp.on('data', (c) => chunks.push(c));
        resp.on('end', () => {
          const buf = Buffer.concat(chunks);
          resolve(buf.length > 500 ? buf : null);
        });
      }).on('error', () => resolve(null));
    });
    let imgBuf = await fetchThumb('mqdefault');
    if (!imgBuf) imgBuf = await fetchThumb('hqdefault');
    if (imgBuf) {
      try { fs.writeFileSync(cachePath, imgBuf); } catch {}
      setSecurityHeaders(res, false, false);
      res.writeHead(200, {
        'Content-Type': 'image/jpeg',
        'Content-Length': imgBuf.length,
        'Cache-Control': 'public, max-age=86400',
      });
      res.end(imgBuf);
      return;
    }
    res.writeHead(404);
    res.end('Thumbnail unavailable');
    return;
  }

  // Public: get synced YouTube channel videos & chapter connections (auto-refreshes if >30s stale)
  if (req.method === 'GET' && pathname === '/api/youtube/videos') {
    const cache = readYtCache();
    const ageMs = cache.lastSyncedAt ? (Date.now() - Date.parse(cache.lastSyncedAt)) : Infinity;
    if (!cache.videos.length || ageMs > 30000) {
      const fresh = await syncYouTubeChannel(true);
      sendJson(res, 200, fresh);
      return;
    }
    sendJson(res, 200, cache);
    return;
  }

  // Public: trigger live RSS check immediately for newly uploaded channel videos
  if (req.method === 'POST' && pathname === '/api/youtube/sync') {
    const fresh = await syncYouTubeChannel(false);
    sendJson(res, 200, fresh);
    return;
  }

  // Admin-only + CSRF: manual 1-click pairing of any YouTube video to any Chapter
  if (req.method === 'POST' && pathname === '/api/youtube/link') {
    const sess = requireAdminAndCsrf(req, res);
    if (!sess) return;
    try {
      const body = await readJsonBody(req, 4096);
      const videoId = extractYouTubeId(body.videoId);
      const chapterId = sanitizeText(body.chapterId || '', 64);
      if (!videoId) {
        sendJson(res, 400, { error: 'Valid YouTube videoId required.' });
        return;
      }
      const overrides = readVideoOverrides();
      if (!chapterId) {
        delete overrides[videoId];
      } else {
        overrides[videoId] = chapterId;
      }
      writeJsonFile(VIDEO_LINKS_FILE, overrides);
      const updatedYt = linkVideosToChapters(readYtCache());
      writeJsonFile(YT_CACHE_FILE, updatedYt);
      sendJson(res, 200, { ok: true, youtube: updatedYt, chapters: readChapters() });
    } catch (err) {
      sendJson(res, 400, { error: err.message });
    }
    return;
  }

  // Public (rate-limited): Submit private student inquiry/doubt (stored server-side only)
  if (req.method === 'POST' && pathname === '/api/inquiries') {
    const now = Date.now();
    const rec = inquiryRateMap.get(clientIp) || { count: 0, resetAt: now + 15 * 60 * 1000 };
    if (now > rec.resetAt) { rec.count = 0; rec.resetAt = now + 15 * 60 * 1000; }
    if (rec.count >= 6) {
      sendJson(res, 429, { error: 'Too many messages sent. Please wait a few minutes.' });
      return;
    }
    rec.count += 1;
    inquiryRateMap.set(clientIp, rec);

    try {
      const body = await readJsonBody(req, 8192);
      const studentName = sanitizeText(body.studentName, 80);
      const classLevel = sanitizeText(body.classLevel || 'Class 10', 30);
      const topic = sanitizeText(body.topic || 'Doubt', 40);
      const message = sanitizeText(body.message, 600);
      const replyHint = sanitizeText(body.replyHint || '', 80);
      if (!studentName || !message) {
        sendJson(res, 400, { error: 'Name and question/message are required.' });
        return;
      }
      const list = readJsonArray(INQUIRIES_FILE);
      const item = {
        id: 'inq-' + crypto.randomBytes(5).toString('hex'),
        studentName,
        classLevel,
        topic,
        message,
        replyHint,
        createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
      };
      list.unshift(item);
      writeJsonFile(INQUIRIES_FILE, list);
      sendJson(res, 201, { ok: true, id: item.id });
    } catch (err) {
      sendJson(res, 400, { error: err.message });
    }
    return;
  }

  // Admin-only: read or delete private student inquiries
  if (req.method === 'GET' && pathname === '/api/inquiries') {
    const sess = getAuthenticatedSession(req);
    if (!sess) {
      sendJson(res, 401, { error: 'Admin authentication required.' });
      return;
    }
    sendJson(res, 200, readJsonArray(INQUIRIES_FILE));
    return;
  }
  if (req.method === 'DELETE' && pathname.startsWith('/api/inquiries/')) {
    const sess = requireAdminAndCsrf(req, res);
    if (!sess) return;
    const id = pathname.replace('/api/inquiries/', '');
    const list = readJsonArray(INQUIRIES_FILE).filter((x) => x.id !== id);
    writeJsonFile(INQUIRIES_FILE, list);
    sendJson(res, 200, { ok: true, remaining: list.length });
    return;
  }

  // Admin-only + CSRF: reply & optionally publish anonymized Q&A to public doubt board
  if (req.method === 'POST' && pathname.startsWith('/api/inquiries/') && pathname.endsWith('/reply')) {
    const sess = requireAdminAndCsrf(req, res);
    if (!sess) return;
    const id = pathname.slice('/api/inquiries/'.length, -'/reply'.length);
    try {
      const body = await readJsonBody(req, 8192);
      const replyText = sanitizeText(body.replyText || '', 600);
      const isPublic = Boolean(body.isPublic);
      const list = readJsonArray(INQUIRIES_FILE);
      const idx = list.findIndex((x) => x.id === id);
      if (idx === -1) {
        sendJson(res, 404, { error: 'Inquiry not found.' });
        return;
      }
      list[idx].replyText = replyText;
      list[idx].isPublic = isPublic && Boolean(replyText);
      list[idx].repliedAt = new Date().toISOString().slice(0, 16).replace('T', ' ');
      writeJsonFile(INQUIRIES_FILE, list);
      sendJson(res, 200, { ok: true, item: list[idx] });
    } catch (err) {
      sendJson(res, 400, { error: err.message });
    }
    return;
  }

  // Public: anonymized published student doubts & Nasreen Miss answers
  if (req.method === 'GET' && pathname === '/api/faqs') {
    const list = readJsonArray(INQUIRIES_FILE)
      .filter((x) => x.isPublic && x.replyText)
      .map((x) => ({
        id: x.id,
        classLevel: x.classLevel,
        topic: x.topic,
        question: x.message,
        answer: x.replyText,
        repliedAt: x.repliedAt || x.createdAt,
      }));
    sendJson(res, 200, list);
    return;
  }

  // Public: fetch flashcards for a chapter (or all)
  if (req.method === 'GET' && pathname === '/api/flashcards') {
    const all = readFlashcards();
    const cid = urlObj.searchParams.get('chapterId');
    sendJson(res, 200, cid ? (all[cid] || []) : all);
    return;
  }

  // Admin-only + CSRF: add flashcard to a chapter
  if (req.method === 'POST' && pathname === '/api/flashcards') {
    const sess = requireAdminAndCsrf(req, res);
    if (!sess) return;
    try {
      const body = await readJsonBody(req, 8192);
      const chapterId = sanitizeText(body.chapterId, 64);
      const front = sanitizeText(body.front, 200);
      const back = sanitizeText(body.back, 320);
      const frontUr = sanitizeText(body.frontUr || '', 200);
      const backUr = sanitizeText(body.backUr || '', 320);
      if (!chapterId || !front || !back) {
        sendJson(res, 400, { error: 'Chapter, front, and back are required.' });
        return;
      }
      const all = readFlashcards();
      if (!Array.isArray(all[chapterId])) all[chapterId] = [];
      all[chapterId].push({ front, back, frontUr, backUr });
      writeJsonFile(FLASHCARDS_FILE, all);
      sendJson(res, 201, { ok: true, items: all[chapterId] });
    } catch (err) {
      sendJson(res, 400, { error: err.message });
    }
    return;
  }

  // Admin-only: 1-click full JSON backup export
  if (req.method === 'GET' && pathname === '/api/admin/backup') {
    const sess = getAuthenticatedSession(req);
    if (!sess) {
      sendJson(res, 401, { error: 'Admin authentication required.' });
      return;
    }
    const bundle = {
      exportedAt: new Date().toISOString(),
      platform: 'N,K_Coaching_Class BY = Nasreen Miss',
      chapters: readChapters(),
      quizzes: readQuizzes(),
      flashcards: readFlashcards(),
      inquiries: readJsonArray(INQUIRIES_FILE),
      timetable: readTimetable(),
      toppers: readToppers(),
      homework: readHomework(),
      homeworkSubmissions: readJsonArray(HW_SUBS_FILE),
      videoLinks: readVideoOverrides(),
      notice: readNotice(),
      youtubeCache: readYtCache(),
    };
    const stamp = new Date().toISOString().slice(0, 10);
    setSecurityHeaders(res, true, false);
    res.writeHead(200, {
      'Content-Type': 'application/json; charset=utf-8',
      'Content-Disposition': `attachment; filename="nk-coaching-backup-${stamp}.json"`,
    });
    res.end(JSON.stringify(bundle, null, 2));
    return;
  }

  // Public: Batch Timetable
  if (req.method === 'GET' && pathname === '/api/timetable') {
    sendJson(res, 200, readTimetable());
    return;
  }
  if (req.method === 'POST' && pathname === '/api/timetable') {
    const sess = requireAdminAndCsrf(req, res);
    if (!sess) return;
    try {
      const body = await readJsonBody(req, 16384);
      const rows = Array.isArray(body.rows) ? body.rows.slice(0, 12).map((r, i) => ({
        id: sanitizeText(r.id || `tt-${i + 1}`, 32),
        batch: sanitizeText(r.batch, 80),
        days: sanitizeText(r.days, 40),
        time: sanitizeText(r.time, 40),
        note: sanitizeText(r.note || '', 80),
      })).filter((r) => r.batch && r.time) : [];
      writeJsonFile(TIMETABLE_FILE, rows);
      sendJson(res, 200, rows);
    } catch (err) {
      sendJson(res, 400, { error: err.message });
    }
    return;
  }

  // Public & Admin: Board Toppers Showcase
  if (req.method === 'GET' && pathname === '/api/toppers') {
    sendJson(res, 200, readToppers());
    return;
  }
  if (req.method === 'POST' && pathname === '/api/toppers') {
    const sess = requireAdminAndCsrf(req, res);
    if (!sess) return;
    try {
      const body = await readJsonBody(req, 4096);
      const name = sanitizeText(body.name, 50);
      const year = sanitizeText(body.year || '2026 SSC', 25);
      const score = sanitizeText(body.score, 40);
      const note = sanitizeText(body.note || '', 70);
      if (!name || !score) {
        sendJson(res, 400, { error: 'Student name/initials and score are required.' });
        return;
      }
      const list = readToppers();
      list.unshift({ id: 'top-' + crypto.randomBytes(4).toString('hex'), name, year, score, note });
      writeJsonFile(TOPPERS_FILE, list);
      sendJson(res, 201, list);
    } catch (err) {
      sendJson(res, 400, { error: err.message });
    }
    return;
  }
  if (req.method === 'DELETE' && pathname.startsWith('/api/toppers/')) {
    const sess = requireAdminAndCsrf(req, res);
    if (!sess) return;
    const id = pathname.slice('/api/toppers/'.length);
    const list = readToppers().filter((t) => t.id !== id);
    writeJsonFile(TOPPERS_FILE, list);
    sendJson(res, 200, list);
    return;
  }

  // Public & Admin: Weekly Homework & Private Submissions
  if (req.method === 'GET' && pathname === '/api/homework') {
    sendJson(res, 200, readHomework());
    return;
  }
  if (req.method === 'POST' && pathname === '/api/homework') {
    const sess = requireAdminAndCsrf(req, res);
    if (!sess) return;
    try {
      const body = await readJsonBody(req, 8192);
      const hw = {
        title: sanitizeText(body.title, 120),
        titleUr: sanitizeText(body.titleUr || '', 120),
        instructions: sanitizeText(body.instructions, 600),
        dueDate: sanitizeText(body.dueDate || 'Next Sunday', 40),
      };
      if (!hw.title || !hw.instructions) {
        sendJson(res, 400, { error: 'Homework title and instructions are required.' });
        return;
      }
      writeJsonFile(HOMEWORK_FILE, hw);
      sendJson(res, 200, hw);
    } catch (err) {
      sendJson(res, 400, { error: err.message });
    }
    return;
  }
  if (req.method === 'POST' && pathname === '/api/homework/submit') {
    const now = Date.now();
    const rec = inquiryRateMap.get(clientIp) || { count: 0, resetAt: now + 15 * 60 * 1000 };
    if (now > rec.resetAt) { rec.count = 0; rec.resetAt = now + 15 * 60 * 1000; }
    if (rec.count >= 10) {
      sendJson(res, 429, { error: 'Too many submissions. Please wait a few minutes.' });
      return;
    }
    rec.count += 1;
    inquiryRateMap.set(clientIp, rec);
    try {
      const body = await readJsonBody(req, 8192);
      const studentName = sanitizeText(body.studentName, 80);
      const classLevel = sanitizeText(body.classLevel || 'Class 10', 30);
      const answerText = sanitizeText(body.answerText, 800);
      if (!studentName || !answerText) {
        sendJson(res, 400, { error: 'Name and homework answer are required.' });
        return;
      }
      const subs = readJsonArray(HW_SUBS_FILE);
      subs.unshift({
        id: 'hw-' + crypto.randomBytes(4).toString('hex'),
        studentName,
        classLevel,
        answerText,
        submittedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
      });
      writeJsonFile(HW_SUBS_FILE, subs);
      sendJson(res, 201, { ok: true });
    } catch (err) {
      sendJson(res, 400, { error: err.message });
    }
    return;
  }
  if (req.method === 'GET' && pathname === '/api/homework/submissions') {
    const sess = getAuthenticatedSession(req);
    if (!sess) {
      sendJson(res, 401, { error: 'Admin authentication required.' });
      return;
    }
    sendJson(res, 200, readJsonArray(HW_SUBS_FILE));
    return;
  }
  if (req.method === 'DELETE' && pathname.startsWith('/api/homework/submissions/')) {
    const sess = requireAdminAndCsrf(req, res);
    if (!sess) return;
    const id = pathname.slice('/api/homework/submissions/'.length);
    const subs = readJsonArray(HW_SUBS_FILE).filter((s) => s.id !== id);
    writeJsonFile(HW_SUBS_FILE, subs);
    sendJson(res, 200, { ok: true });
    return;
  }

  // Public: fetch interactive MCQs for a chapter (or all)
  if (req.method === 'GET' && pathname === '/api/quizzes') {
    const all = readQuizzes();
    const cid = urlObj.searchParams.get('chapterId');
    sendJson(res, 200, cid ? (all[cid] || []) : all);
    return;
  }

  // Admin-only + CSRF: add MCQ to a chapter
  if (req.method === 'POST' && pathname === '/api/quizzes') {
    const sess = requireAdminAndCsrf(req, res);
    if (!sess) return;
    try {
      const body = await readJsonBody(req, 16384);
      const chapterId = sanitizeText(body.chapterId, 64);
      const q = sanitizeText(body.q, 320);
      const qUr = sanitizeText(body.qUr || '', 320);
      const options = Array.isArray(body.options) ? body.options.slice(0, 4).map((o) => sanitizeText(o, 140)) : [];
      const optionsUr = Array.isArray(body.optionsUr) ? body.optionsUr.slice(0, 4).map((o) => sanitizeText(o, 140)) : [];
      const correctIndex = Math.max(0, Math.min(3, Number(body.correctIndex) || 0));
      const explanation = sanitizeText(body.explanation || '', 300);
      const explanationUr = sanitizeText(body.explanationUr || '', 300);
      if (!chapterId || !q || options.length < 4 || options.some((o) => !o)) {
        sendJson(res, 400, { error: 'Chapter, question, and all 4 options are required.' });
        return;
      }
      const all = readQuizzes();
      if (!Array.isArray(all[chapterId])) all[chapterId] = [];
      all[chapterId].push({ q, qUr, options, optionsUr, correctIndex, explanation, explanationUr });
      writeJsonFile(QUIZZES_FILE, all);
      sendJson(res, 201, { ok: true, count: all[chapterId].length, items: all[chapterId] });
    } catch (err) {
      sendJson(res, 400, { error: err.message });
    }
    return;
  }

  // Admin-only + CSRF: delete MCQ by chapterId and index
  if (req.method === 'DELETE' && pathname.startsWith('/api/quizzes/')) {
    const sess = requireAdminAndCsrf(req, res);
    if (!sess) return;
    const parts = pathname.replace('/api/quizzes/', '').split('/');
    const cid = parts[0];
    const idx = Number(parts[1]);
    const all = readQuizzes();
    if (!cid || !Array.isArray(all[cid]) || Number.isNaN(idx) || idx < 0 || idx >= all[cid].length) {
      sendJson(res, 404, { error: 'Quiz question not found.' });
      return;
    }
    all[cid].splice(idx, 1);
    writeJsonFile(QUIZZES_FILE, all);
    sendJson(res, 200, { ok: true, items: all[cid] });
    return;
  }

  // Admin-only: Privacy-safe download & revision insights
  if (req.method === 'GET' && pathname === '/api/analytics') {
    const sess = getAuthenticatedSession(req);
    if (!sess) {
      sendJson(res, 401, { error: 'Admin authentication required.' });
      return;
    }
    const chapters = readChapters();
    const quizzes = readQuizzes();
    const totalDownloads = chapters.reduce((acc, c) => acc + (Number(c.downloads) || 0), 0);
    const totalMcqs = Object.values(quizzes).reduce((acc, arr) => acc + (Array.isArray(arr) ? arr.length : 0), 0);
    const ranked = chapters
      .map((c) => ({
        id: c.id,
        shortTab: c.shortTab,
        title: c.title,
        classGroup: c.classGroup || 'Class 10',
        downloads: Number(c.downloads) || 0,
        mcqCount: Array.isArray(quizzes[c.id]) ? quizzes[c.id].length : 0,
      }))
      .sort((a, b) => b.downloads - a.downloads);
    sendJson(res, 200, { totalDownloads, totalMcqs, chaptersCount: chapters.length, ranked });
    return;
  }

  // Admin-only: upload PDF (magic byte verified) + YouTube video URL
  if (req.method === 'POST' && pathname === '/api/chapters') {
    const sess = requireAdminAndCsrf(req, res);
    if (!sess) return;

    try {
      const body = await readJsonBody(req, 35 * 1024 * 1024);
      const title = sanitizeText(body.title, 120);
      const shortTab = sanitizeText(body.shortTab || title.slice(0, 14), 18);
      const category = sanitizeText(body.category || 'SCIENCE · CHAPTER NOTES', 60).toUpperCase();
      const summary = sanitizeText(body.summary || 'Prepared by Nasreen Miss · Structured board notes PDF & video explanation.', 400);
      const titleUr = sanitizeText(body.titleUr || '', 150);
      const shortTabUr = sanitizeText(body.shortTabUr || '', 24);
      const summaryUr = sanitizeText(body.summaryUr || '', 450);
      const allowedClasses = new Set(['Class 10', 'Class 9', 'Urdu & Prep', 'PYQs & Formulas']);
      const classGroup = allowedClasses.has(body.classGroup) ? body.classGroup : 'Class 10';
      const allowedIcons = new Set(['metallurgy', 'carbon', 'lenses', 'space', 'bio']);
      const iconType = allowedIcons.has(body.iconType) ? body.iconType : 'metallurgy';

      if (!title || !body.pdfBase64) {
        sendJson(res, 400, { error: 'Chapter title and valid PDF file are required.' });
        return;
      }

      const rawBase64 = String(body.pdfBase64).replace(/^data:application\/pdf[^,]*;base64,/, '').replace(/^data:[^;]+;base64,/, '');
      const pdfBuf = Buffer.from(rawBase64, 'base64');

      // Security checks: size <= 25MB and real %PDF- magic header verification
      if (pdfBuf.length < 20 || pdfBuf.length > 25 * 1024 * 1024) {
        sendJson(res, 400, { error: 'PDF file must be between 20 bytes and 25 MB.' });
        return;
      }
      if (pdfBuf.subarray(0, 5).toString('ascii') !== '%PDF-') {
        sendJson(res, 400, { error: 'Security rejection: Uploaded file does not have a valid %PDF- signature.' });
        return;
      }

      const safeBase = sanitizeText(body.pdfName || 'Chapter_Notes', 70)
        .replace(/[^A-Za-z0-9._-]/g, '_')
        .replace(/\.pdf$/i, '') || 'Chapter_Notes';
      const safeName = `${safeBase}_${Date.now()}.pdf`;
      const savePath = path.join(PDF_DIR, safeName);
      if (!savePath.startsWith(PDF_DIR)) {
        sendJson(res, 400, { error: 'Invalid filename.' });
        return;
      }
      fs.writeFileSync(savePath, pdfBuf);

      const ytId = extractYouTubeId(body.youtubeUrl);
      if (body.youtubeUrl && !ytId) {
        try { fs.unlinkSync(savePath); } catch {}
        sendJson(res, 400, { error: 'Invalid YouTube video URL. Only official youtube.com / youtu.be links are allowed.' });
        return;
      }

      const chapters = readChapters();
      const newChapter = {
        id: 'ch-' + crypto.randomBytes(6).toString('hex'),
        shortTab,
        shortTabUr,
        category,
        classGroup,
        title,
        titleUr,
        summary,
        summaryUr,
        youtubeUrl: ytId ? `https://www.youtube.com/watch?v=${ytId}` : '',
        youtubeId: ytId,
        pdfName: safeName,
        pdfPath: `/uploads/pdfs/${safeName}`,
        pages: Math.max(1, Math.round(pdfBuf.length / 8000)),
        sizeLabel: `${Math.max(1, Math.round(pdfBuf.length / 1024))} KB · PDF`,
        iconType,
        createdAt: new Date().toISOString().slice(0, 10),
      };
      chapters.unshift(newChapter);
      writeChapters(chapters);
      const synced = linkVideosToChapters(readYtCache());
      fs.writeFileSync(YT_CACHE_FILE, JSON.stringify(synced, null, 2), 'utf8');
      const updated = readChapters().find((c) => c.id === newChapter.id) || newChapter;
      sendJson(res, 201, updated);
    } catch (err) {
      sendJson(res, 500, { error: err.message || 'Upload failed' });
    }
    return;
  }

  // Public & Admin: Live Notice / Exam Countdown Banner
  if (req.method === 'GET' && pathname === '/api/notice') {
    sendJson(res, 200, readNotice());
    return;
  }
  if (req.method === 'POST' && pathname === '/api/notice') {
    const sess = requireAdminAndCsrf(req, res);
    if (!sess) return;
    try {
      const body = await readJsonBody(req, 4096);
      const next = {
        active: Boolean(body.active),
        textEn: sanitizeText(body.textEn || '', 180),
        textUr: sanitizeText(body.textUr || '', 180),
        examDate: sanitizeText(body.examDate || '', 20),
      };
      writeJsonFile(NOTICE_FILE, next);
      sendJson(res, 200, next);
    } catch (err) {
      sendJson(res, 400, { error: err.message });
    }
    return;
  }

  // Admin-only + CSRF: Edit existing chapter without losing download count or links
  if (req.method === 'PATCH' && pathname.startsWith('/api/chapters/')) {
    const sess = requireAdminAndCsrf(req, res);
    if (!sess) return;
    const id = pathname.replace('/api/chapters/', '');
    try {
      const body = await readJsonBody(req, 35 * 1024 * 1024);
      const chapters = readChapters();
      const ch = chapters.find((c) => c.id === id);
      if (!ch) {
        sendJson(res, 404, { error: 'Chapter not found' });
        return;
      }
      if (body.title) ch.title = sanitizeText(body.title, 120);
      if (body.shortTab) ch.shortTab = sanitizeText(body.shortTab, 18);
      if (body.titleUr !== undefined) ch.titleUr = sanitizeText(body.titleUr, 150);
      if (body.shortTabUr !== undefined) ch.shortTabUr = sanitizeText(body.shortTabUr, 24);
      if (body.category) ch.category = sanitizeText(body.category, 60).toUpperCase();
      if (body.summary !== undefined) ch.summary = sanitizeText(body.summary, 400);
      if (body.summaryUr !== undefined) ch.summaryUr = sanitizeText(body.summaryUr, 450);

      const allowedClasses = new Set(['Class 10', 'Class 9', 'Urdu & Prep', 'PYQs & Formulas']);
      if (allowedClasses.has(body.classGroup)) ch.classGroup = body.classGroup;
      const allowedIcons = new Set(['metallurgy', 'carbon', 'lenses', 'space', 'bio']);
      if (allowedIcons.has(body.iconType)) ch.iconType = body.iconType;

      if (body.youtubeUrl !== undefined) {
        if (!body.youtubeUrl.trim()) {
          ch.youtubeUrl = '';
          ch.youtubeId = '';
        } else {
          const ytId = extractYouTubeId(body.youtubeUrl);
          if (!ytId) {
            sendJson(res, 400, { error: 'Invalid YouTube URL.' });
            return;
          }
          ch.youtubeId = ytId;
          ch.youtubeUrl = `https://www.youtube.com/watch?v=${ytId}`;
        }
      }

      if (body.pdfBase64) {
        const rawBase64 = String(body.pdfBase64).replace(/^data:application\/pdf[^,]*;base64,/, '').replace(/^data:[^;]+;base64,/, '');
        const pdfBuf = Buffer.from(rawBase64, 'base64');
        if (pdfBuf.length < 20 || pdfBuf.length > 25 * 1024 * 1024 || pdfBuf.subarray(0, 5).toString('ascii') !== '%PDF-') {
          sendJson(res, 400, { error: 'Replacement PDF must be valid (%PDF- signature, <= 25 MB).' });
          return;
        }
        const safeBase = sanitizeText(body.pdfName || ch.pdfName || 'Chapter_Notes', 70)
          .replace(/[^A-Za-z0-9._-]/g, '_')
          .replace(/\.pdf$/i, '') || 'Chapter_Notes';
        const safeName = `${safeBase}_${Date.now()}.pdf`;
        const savePath = path.join(PDF_DIR, safeName);
        fs.writeFileSync(savePath, pdfBuf);
        if (ch.pdfName) {
          const oldPath = path.join(PDF_DIR, path.basename(ch.pdfName));
          if (oldPath.startsWith(PDF_DIR) && fs.existsSync(oldPath)) {
            try { fs.unlinkSync(oldPath); } catch {}
          }
        }
        ch.pdfName = safeName;
        ch.pdfPath = `/uploads/pdfs/${safeName}`;
        ch.sizeLabel = `${Math.max(1, Math.round(pdfBuf.length / 1024))} KB · PDF`;
      }

      writeChapters(chapters);
      const synced = linkVideosToChapters(readYtCache());
      writeJsonFile(YT_CACHE_FILE, synced);
      const updated = readChapters().find((c) => c.id === id) || ch;
      sendJson(res, 200, updated);
    } catch (err) {
      sendJson(res, 500, { error: err.message || 'Update failed' });
    }
    return;
  }

  // Admin-only: delete chapter
  if (req.method === 'DELETE' && pathname.startsWith('/api/chapters/')) {
    const sess = requireAdminAndCsrf(req, res);
    if (!sess) return;

    const id = pathname.replace('/api/chapters/', '');
    const chapters = readChapters();
    const target = chapters.find((c) => c.id === id);
    if (!target) {
      sendJson(res, 404, { error: 'Chapter not found' });
      return;
    }
    const filtered = chapters.filter((c) => c.id !== id);
    if (target.pdfName) {
      const p = path.join(PDF_DIR, path.basename(target.pdfName));
      if (p.startsWith(PDF_DIR) && fs.existsSync(p)) {
        try { fs.unlinkSync(p); } catch {}
      }
    }
    writeChapters(filtered);
    sendJson(res, 200, { ok: true, remaining: filtered.length });
    return;
  }

  // Public PDF download with nosniff + strict path containment
  if (req.method === 'GET' && pathname.startsWith('/uploads/pdfs/')) {
    const fname = path.basename(pathname);
    const fpath = path.join(PDF_DIR, fname);
    if (fpath.startsWith(PDF_DIR) && fs.existsSync(fpath) && fs.statSync(fpath).isFile()) {
      const forceDl = urlObj.searchParams.get('download') === '1';
      if (forceDl) {
        try {
          const chapters = readChapters();
          const hit = chapters.find((c) => path.basename(c.pdfName || '') === fname);
          if (hit) {
            hit.downloads = (Number(hit.downloads) || 0) + 1;
            writeChapters(chapters);
          }
        } catch {}
      }
      setSecurityHeaders(res, false, true, forceDl);
      const headers = { 'Content-Type': 'application/pdf' };
      if (forceDl) headers['Content-Disposition'] = `attachment; filename="${fname.replace(/"/g, '')}"`;
      else headers['Content-Disposition'] = `inline; filename="${fname.replace(/"/g, '')}"`;
      res.writeHead(200, headers);
      fs.createReadStream(fpath).pipe(res);
      return;
    }
  }

  // Static files
  const rel = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
  const filePath = path.normalize(path.join(PUBLIC_DIR, rel));
  if (!filePath.startsWith(PUBLIC_DIR) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    setSecurityHeaders(res, false, false);
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not found');
    return;
  }
  const ext = path.extname(filePath).toLowerCase();
  setSecurityHeaders(res, false, false);
  const staticHeaders = { 'Content-Type': MIME[ext] || 'application/octet-stream' };
  if (rel === 'sw.js') {
    staticHeaders['Cache-Control'] = 'no-cache, no-store, must-revalidate';
  }
  res.writeHead(200, staticHeaders);
  fs.createReadStream(filePath).pipe(res);
});

server.listen(PORT, HOST, () => {
  console.log(`Hardened N,K_Coaching_Class server running at http://127.0.0.1:${PORT}`);
  syncYouTubeChannel(true).then((s) => console.log(`Synced ${s.videos.length} YouTube videos from ${s.channelTitle}`));
  setInterval(() => syncYouTubeChannel(true), 60 * 1000);
});
