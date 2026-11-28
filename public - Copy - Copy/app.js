// N,K_Coaching_Class BY = Nasreen Miss
// Hardened Frontend: Zero client-side secrets, HttpOnly session cookie + CSRF token, XSS escaping, Privacy-Enhanced YouTube embeds

let chapters = [];
let activeChapterId = null;
let activeFilter = 'All';
let currentLang = localStorage.getItem('nk_lang') === 'ur' ? 'ur' : 'en';
let knownVideoIds = new Set();
let editingChapterId = null;
let revisedChapters = new Set(JSON.parse(localStorage.getItem('nk_revised_chapters') || '[]'));
let noticeState = { active: false, textEn: '', textUr: '', examDate: '' };
let deferredPrompt = null;
let adminUnlocked = false;
let csrfToken = '';
let selectedPdfFile = null;

const I18N = {
  en: {
    nav_subjects: 'Subjects',
    nav_notes: 'Chapter Notes',
    nav_videos: 'YouTube Channel',
    btn_upload_notes: 'Upload Notes',
    hero_eyebrow: 'N,K_COACHING_CLASS · BY NASREEN MISS',
    badge_new: 'NEW UPLOAD',
    hero_title_html: 'Master and download <span class="mint-gradient">chapter notes</span> fast',
    hero_sub: 'Access structured board-exam PDFs and synced YouTube video explanations curated by Nasreen Miss with unmistakable speed and clarity.',
    cta_download_notes: 'Download Notes',
    cta_watch_video: 'Watch Video',
    hub_eyebrow: 'CHAPTER NOTES & LECTURES',
    hub_title_html: 'Our chapter <span class="mint-text">resources</span>',
    filter_all: 'All Chapters',
    filter_c10: 'Class 10',
    filter_c9: 'Class 9',
    filter_urdu: 'Urdu & Prep',
    filter_pyq: 'PYQs & Formulas',
    btn_dl_pdf: 'Download pdf',
    btn_preview_pdf: 'Preview PDF',
    btn_quiz: 'Practice Quiz 📝',
    btn_flashcards: '⚡ Flashcards',
    btn_share_ch: '🔗 Share',
    btn_mock_test: '🎯 15-Min Board Mock Test',
    faq_badge: 'ANSWERS BY NASREEN MISS',
    faq_title: 'Common Student Doubts Answered',
    btn_save_offline: '📦 Save All Notes Offline',
    tt_badge: 'COACHING SCHEDULE',
    tt_title: 'Weekly Class Timetable',
    hw_badge: 'ASSIGNMENT & PRACTICE',
    top_badge: 'PROVEN BOARD RESULTS',
    top_title: 'Our Board Toppers & Achievers',
    btn_watch_yt: 'Watch YouTube Video',
    yt_eyebrow: 'AUTO-SYNCED YOUTUBE CHANNEL · UCmMf68mOuzpRhnD631aa6Yg',
    yt_heading_pre: 'Latest Uploads from',
    yt_sync_btn: '↻ Sync New Videos',
    yt_open_ch: 'Open YouTube Channel ↗',
    chal_eyebrow: 'STUDY CHALLENGES',
    card1_p: 'No easy way to gather clean chapter PDFs, reactions, and labeled diagrams in one organized study hub before tests.',
    card2_p: 'No simple link connecting written chapter definitions directly with clear Urdu & English YouTube video walkthroughs.',
    card3_p: 'No direct teacher-curated revision path highlighting exact board-exam answers prepared by Nasreen Miss.',
    resp_eyebrow: 'OUR RESPONSE',
    resp_sub: 'Every chapter notes PDF is structured neatly alongside step-by-step YouTube video lessons. Download offline anytime or revise live before your exams.',
    found_eyebrow: 'ACADEMIC FOUNDATION',
    dark_banner_html: 'We built our clarity in<br><span class="mint-text">science &amp; board coaching</span>',
    bento_pill: '🏫 N,K_COACHING_CLASS · NASREEN MISS',
    bento_copy: 'Focused board preparation is our proving ground. By pairing downloadable PDF summaries with clear Urdu & English YouTube explanations, Nasreen Miss helps students achieve top marks effortlessly.',
    btn_wa_miss: 'WhatsApp Miss',
    btn_gmail: 'Gmail Inquiries',
    btn_admin_up: 'Admin Upload',
    stat1: 'Free downloadable chapter PDFs',
    stat2: 'Years teaching board Science & Urdu',
    stat3: 'Student concept clarity score',
    stat4: 'Synced YouTube & written notes',
    mob_eyebrow: '📱 LEARN ANYWHERE',
    mob_title_html: 'Notes ready on <span class="mint-gradient">desktop &amp; phone</span>',
    mob_sub: 'Study anytime across desktop and mobile. Download board-ready chapter PDFs, watch synced YouTube lessons, or unlock Admin Studio to publish new notes.',
    btn_open_admin: 'Open Admin Studio',
    k1_html: '<span class="kw">You\'re</span> <span class="kw">expected</span> <span class="kw">to</span> <span class="kw">score</span> <span class="kw kw-mint">high,</span> <span class="kw kw-mint">accurate</span> <span class="kw">marks,</span> <span class="kw">but</span> <span class="kw">scattered</span> <span class="kw">textbooks</span> <span class="kw">can\'t</span> <span class="kw">deliver</span> <span class="kw kw-mint">exam-ready</span> <span class="kw">clarity</span>',
    k2_html: '<span class="kw">N,K_Coaching_Class</span> <span class="kw">gives</span> <span class="kw">students</span> <span class="kw">the</span> <span class="kw kw-mint">guidance</span> <span class="kw kw-mint">of</span> <span class="kw kw-mint">Nasreen</span> <span class="kw kw-mint">Miss,</span> <span class="kw">so</span> <span class="kw">you</span> <span class="kw">master</span> <span class="kw">chapters</span> <span class="kw kw-mint">quicker</span> <span class="kw kw-mint">than</span> <span class="kw kw-mint">ever</span>',
    watch_btn: '▶ Watch',
    notes_suffix: 'Notes',
    link_pdf: '+ Link PDF',
    conn_vids: 'CONNECTED YOUTUBE CHANNEL LECTURES',
    axis_low: 'LOW',
    axis_mastery: 'CONCEPT MASTERY',
    axis_high: 'HIGH',
    axis_few: 'FEW',
    axis_chapters: 'CHAPTERS MASTERED',
    axis_all: 'ALL CHAPTERS',
    m_basics: 'Basics',
    m_diagrams: 'Diagrams',
    m_pdf: 'PDF Notes',
    m_yt: 'YouTube',
    m_num: 'Numericals',
    m_rev: 'Revision',
    m_top: 'Top Score',
    phone_sub: 'Chapter Notes',
    ask_badge: 'PRIVATE INQUIRY · NO PHONE OR EMAIL EXPOSED',
    ask_title: 'Ask Nasreen Miss (Doubts & Coaching Admissions)',
    ask_sub: 'Send a chapter question or admission request privately. Only Nasreen Miss can read your message inside Admin Studio.',
    ask_name_lbl: 'Student Name *',
    ask_class_lbl: 'Class / Medium',
    ask_topic_lbl: 'Topic',
    ask_msg_lbl: 'Your Question or Message *',
    ask_reply_lbl: 'Optional Contact / Roll No. (Private to Miss Only)',
    ask_submit_btn: 'Send Privately to Nasreen Miss',
    v0: 'Concept overview,<br>syllabus map',
    v1: 'Chapter notes<br>&amp; PDF study',
    v2: 'Formula &amp;<br>diagram focus',
    v3: 'YouTube video<br>revision',
    v4: 'Board Exam<br>95%+ Mastery',
  },
  ur: {
    nav_subjects: 'مضامین',
    nav_notes: 'اسباق کے نوٹس',
    nav_videos: 'یوٹیوب چینل',
    btn_upload_notes: 'نوٹس اپلوڈ کریں',
    hero_eyebrow: 'این کے کوچنگ کلاس · نسرین مس کی زیرِ نگرانی',
    badge_new: 'نیا اپلوڈ',
    hero_title_html: 'تمام اسباق کے <span class="mint-gradient">نوٹس اور ویڈیوز</span> تیزی سے ڈاؤن لوڈ کریں',
    hero_sub: 'نسرین مس کے تیار کردہ بورڈ امتحان کے مکمل پی ڈی ایف نوٹس اور یوٹیوب ویڈیو اسباق ایک ہی جگہ حاصل کریں۔',
    cta_download_notes: 'نوٹس ڈاؤن لوڈ کریں',
    cta_watch_video: 'ویڈیو لیکچر دیکھیں',
    hub_eyebrow: 'اسباق کے پی ڈی ایف اور ویڈیو لیکچرز',
    hub_title_html: 'ہمارے تعلیمی <span class="mint-text">نوٹس اور وسائل</span>',
    filter_all: 'تمام اسباق',
    filter_c10: 'جماعت دہم',
    filter_c9: 'جماعت نہم',
    filter_urdu: 'اردو اور تیاری',
    filter_pyq: 'سابقہ پرچے و فارمولے',
    btn_dl_pdf: 'پی ڈی ایف ڈاؤن لوڈ',
    btn_preview_pdf: 'پی ڈی ایف دیکھیں',
    btn_quiz: 'مشق کوئز 📝',
    btn_flashcards: '⚡ فلیش کارڈز',
    btn_share_ch: '🔗 شیئر کریں',
    btn_mock_test: '🎯 15 منٹ بورڈ موک ٹیسٹ',
    faq_badge: 'نسرین مس کے جوابات',
    faq_title: 'طلباء کے اہم سوالات اور جوابات',
    btn_save_offline: '📦 تمام نوٹس آف لائن محفوظ کریں',
    tt_badge: 'کوچنگ ٹائم ٹیبل',
    tt_title: 'ہفتہ وار کلاس ٹائم ٹیبل',
    hw_badge: 'ہفتہ وار ہوم ورک',
    top_badge: 'بورڈ امتحانات کے شاندار نتائج',
    top_title: 'ہمارے نمایاں طلباء اور ٹاپرز',
    btn_watch_yt: 'یوٹیوب ویڈیو دیکھیں',
    yt_eyebrow: 'خودکار یوٹیوب چینل فیڈ · UCmMf68mOuzpRhnD631aa6Yg',
    yt_heading_pre: 'تازہ ترین اپلوڈ شدہ ویڈیوز:',
    yt_sync_btn: '↻ نئی ویڈیوز چیک کریں',
    yt_open_ch: 'یوٹیوب چینل کھولیں ↗',
    chal_eyebrow: 'طلباء کو درپیش مسائل',
    card1_p: 'امتحان سے پہلے صاف پی ڈی ایف نوٹس، کیمیائی مساوات اور خاکے ایک منظم جگہ پر ملنا مشکل ہوتا ہے۔',
    card2_p: 'تحریری نوٹس اور آسان پاکستانی اردو و انگریزی ویڈیو وضاحت کے درمیان براہِ راست ربط موجود نہیں ہوتا۔',
    card3_p: 'نسرین مس کی رہنمائی میں بورڈ امتحان کے اہم سوالات کی منظم دہرائی کا واضح راستہ میسر نہ ہونا۔',
    resp_eyebrow: 'ہمارا حل',
    resp_sub: 'ہر سبق کے پی ڈی ایف نوٹس اور مرحلہ وار یوٹیوب لیکچرز ایک ساتھ دستیاب ہیں۔ آف لائن ڈاؤن لوڈ کریں یا امتحان سے پہلے فوراً دہرائیں۔',
    found_eyebrow: 'تعلیمی معیار',
    dark_banner_html: 'سائنس اور بورڈ امتحان میں<br><span class="mint-text">واضح کامیابی کی بنیاد</span>',
    bento_pill: '🏫 این کے کوچنگ کلاس · نسرین مس',
    bento_copy: 'بورڈ امتحانات کی بہترین تیاری ہمارا مقصد ہے۔ ڈاؤن لوڈ کے قابل پی ڈی ایف خلاصے اور اردو و انگریزی یوٹیوب لیکچرز کے ذریعے نسرین مس طلباء کو نمایاں کامیابی دلاتی ہیں۔',
    btn_wa_miss: 'واٹس ایپ (نسرین مس)',
    btn_gmail: 'جی میل رابطہ',
    btn_admin_up: 'ایڈمن اپلوڈ',
    stat1: 'مفت ڈاؤن لوڈ پی ڈی ایف نوٹس',
    stat2: 'سالہ سائنس و اردو تدریسی تجربہ',
    stat3: 'طلباء کے تصورات کی وضاحت کا معیار',
    stat4: 'یوٹیوب لیکچرز اور تحریری نوٹس',
    mob_eyebrow: '📱 ہر جگہ مطالعہ کریں',
    mob_title_html: 'اب تمام نوٹس <span class="mint-gradient">کمپیوٹر اور موبائل</span> پر دستیاب',
    mob_sub: 'کمپیوٹر اور موبائل پر کسی بھی وقت مطالعہ کریں۔ اسباق کے پی ڈی ایف نوٹس ڈاؤن لوڈ کریں، یوٹیوب لیکچرز دیکھیں، یا ایڈمن اسٹوڈیو سے نئے نوٹس شائع کریں۔',
    btn_open_admin: 'ایڈمن اسٹوڈیو کھولیں',
    k1_html: '<span class="kw">امتحان</span> <span class="kw">میں</span> <span class="kw kw-mint">اعلیٰ</span> <span class="kw kw-mint">اور</span> <span class="kw kw-mint">بہترین</span> <span class="kw">نمبر</span> <span class="kw">لانے</span> <span class="kw">کی</span> <span class="kw">توقع</span> <span class="kw">ہوتی</span> <span class="kw">ہے،</span> <span class="kw">مگر</span> <span class="kw">بکھری</span> <span class="kw">کتابیں</span> <span class="kw kw-mint">واضح</span> <span class="kw kw-mint">تیاری</span> <span class="kw">نہیں</span> <span class="kw">دیتیں</span>',
    k2_html: '<span class="kw">این</span> <span class="kw">کے</span> <span class="kw">کوچنگ</span> <span class="kw">کلاس</span> <span class="kw">ہر</span> <span class="kw">طالبِ علم</span> <span class="kw">کو</span> <span class="kw kw-mint">نسرین</span> <span class="kw kw-mint">مس</span> <span class="kw">کی</span> <span class="kw">رہنمائی</span> <span class="kw">دیتا</span> <span class="kw">ہے</span> <span class="kw">تاکہ</span> <span class="kw">آپ</span> <span class="kw kw-mint">تیزی</span> <span class="kw kw-mint">سے</span> <span class="kw">کامیاب</span> <span class="kw">ہوں</span>',
    watch_btn: '▶ دیکھیں',
    notes_suffix: 'نوٹس',
    link_pdf: '+ پی ڈی ایف جوڑیں',
    conn_vids: 'اس سبق سے جڑے یوٹیوب لیکچرز',
    axis_low: 'ابتدائی',
    axis_mastery: 'مضبوط تیاری',
    axis_high: 'اعلیٰ',
    axis_few: 'چند',
    axis_chapters: 'مکمل اسباق',
    axis_all: 'تمام اسباق',
    m_basics: 'بنیادی',
    m_diagrams: 'خاکے',
    m_pdf: 'پی ڈی ایف',
    m_yt: 'یوٹیوب',
    m_num: 'حسابی سوالات',
    m_rev: 'دہرائی',
    m_top: 'بہترین نمبر',
    phone_sub: 'اسباق کے نوٹس',
    ask_badge: 'نجی پیغام · فون یا ای میل ظاہر نہیں ہوتا',
    ask_title: 'نسرین مس سے پوچھیں (سوالات اور داخلہ)',
    ask_sub: 'اپنا تعلیمی سوال یا کوچنگ داخلے کی درخواست خفیہ طور پر بھیجیں۔ صرف نسرین مس ایڈمن پینل میں پڑھ سکتی ہیں۔',
    ask_name_lbl: 'طالبِ علم کا نام *',
    ask_class_lbl: 'جماعت / میڈیم',
    ask_topic_lbl: 'موضوع',
    ask_msg_lbl: 'آپ کا سوال یا پیغام *',
    ask_reply_lbl: 'رول نمبر یا جواب کا ذریعہ (صرف مس کے لیے)',
    ask_submit_btn: 'نسرین مس کو خفیہ بھیجیں',
    v0: 'بنیادی تصور<br>اور نصاب',
    v1: 'اسباق کے<br>پی ڈی ایف نوٹس',
    v2: 'فارمولے اور<br>سائنسی خاکے',
    v3: 'یوٹیوب ویڈیو<br>دہرائی',
    v4: 'بورڈ امتحان<br>95%+ کامیابی',
  }
};

function chTitle(ch) { return (currentLang === 'ur' && ch.titleUr) ? ch.titleUr : ch.title; }
function chSummary(ch) { return (currentLang === 'ur' && ch.summaryUr) ? ch.summaryUr : ch.summary; }
function chTab(ch) { return (currentLang === 'ur' && ch.shortTabUr) ? ch.shortTabUr : ch.shortTab; }

function t(key) {
  return (I18N[currentLang] && I18N[currentLang][key]) || I18N.en[key] || '';
}

function applyLanguage(lang) {
  currentLang = lang === 'ur' ? 'ur' : 'en';
  localStorage.setItem('nk_lang', currentLang);
  document.documentElement.lang = currentLang;
  document.body.classList.toggle('lang-ur', currentLang === 'ur');

  document.querySelectorAll('.lang-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.lang === currentLang);
  });

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const k = el.getAttribute('data-i18n');
    if (k === 'mob_sub') {
      el.innerHTML = t(k);
    } else if (t(k)) {
      el.textContent = t(k);
    }
  });

  const htmlMap = [
    ['heroTitle', 'hero_title_html'],
    ['hubTitle', 'hub_title_html'],
    ['darkBannerTitle', 'dark_banner_html'],
    ['mobTitle', 'mob_title_html'],
    ['kineticHeadline1', 'k1_html'],
    ['kineticHeadline2', 'k2_html'],
  ];
  for (const [id, key] of htmlMap) {
    const el = document.getElementById(id);
    if (el) el.innerHTML = t(key);
  }
  for (let i = 0; i <= 4; i++) {
    const vn = document.getElementById('vNode' + i);
    if (vn) vn.innerHTML = t('v' + i);
  }

  renderAll();
  renderYouTubeFeed();
  updateScrollScrubbing();
}

function getFilteredChapters() {
  if (activeFilter === 'All') return chapters;
  return chapters.filter((c) => (c.classGroup || 'Class 10') === activeFilter);
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const ISO_SVGS = {
  metallurgy: (lg = false) => `
    <svg width="${lg ? 260 : 66}" height="${lg ? 190 : 48}" viewBox="0 0 120 90" fill="none">
      <ellipse cx="60" cy="76" rx="44" ry="9" fill="rgba(54,249,174,0.12)"/>
      <polygon points="32,48 60,34 88,48 60,62" fill="#e6f0ec" stroke="#22c789" stroke-width="1.5"/>
      <polygon points="32,48 60,62 60,76 32,62" fill="#233a30"/>
      <polygon points="88,48 60,62 60,76 88,62" fill="#172720"/>
      <polygon points="44,38 60,30 76,38 60,46" fill="#36f9ae"/>
      <polygon points="44,38 60,46 60,55 44,47" fill="#1d9e6d"/>
      <polygon points="76,38 60,46 60,55 76,47" fill="#136e4b"/>
      <circle cx="88" cy="24" r="4" fill="#36f9ae"/>
    </svg>`,
  carbon: (lg = false) => `
    <svg width="${lg ? 260 : 66}" height="${lg ? 190 : 48}" viewBox="0 0 120 90" fill="none">
      <ellipse cx="60" cy="76" rx="40" ry="8" fill="rgba(54,249,174,0.12)"/>
      <line x1="40" y1="54" x2="60" y2="30" stroke="#22c789" stroke-width="2.2"/>
      <line x1="82" y1="54" x2="60" y2="30" stroke="#22c789" stroke-width="2.2"/>
      <line x1="40" y1="54" x2="82" y2="54" stroke="#85a294" stroke-width="2"/>
      <line x1="60" y1="30" x2="60" y2="66" stroke="#85a294" stroke-width="2"/>
      <circle cx="60" cy="30" r="10" fill="#1d2f27" stroke="#36f9ae" stroke-width="2"/>
      <circle cx="40" cy="54" r="8" fill="#e8f3ee" stroke="#22c789" stroke-width="1.5"/>
      <circle cx="82" cy="54" r="8" fill="#e8f3ee" stroke="#22c789" stroke-width="1.5"/>
      <circle cx="60" cy="66" r="7" fill="#36f9ae"/>
    </svg>`,
  lenses: (lg = false) => `
    <svg width="${lg ? 260 : 66}" height="${lg ? 190 : 48}" viewBox="0 0 120 90" fill="none">
      <ellipse cx="60" cy="76" rx="40" ry="8" fill="rgba(54,249,174,0.12)"/>
      <line x1="16" y1="36" x2="58" y2="36" stroke="#36f9ae" stroke-width="1.8"/>
      <line x1="16" y1="54" x2="58" y2="54" stroke="#36f9ae" stroke-width="1.8"/>
      <line x1="58" y1="36" x2="104" y2="45" stroke="#36f9ae" stroke-width="1.8"/>
      <line x1="58" y1="54" x2="104" y2="45" stroke="#36f9ae" stroke-width="1.8"/>
      <path d="M60 16 C73 32 73 58 60 74 C47 58 47 32 60 16 Z" fill="rgba(54,249,174,0.28)" stroke="#22c789" stroke-width="2"/>
      <circle cx="104" cy="45" r="4" fill="#36f9ae"/>
    </svg>`,
  space: (lg = false) => `
    <svg width="${lg ? 260 : 66}" height="${lg ? 190 : 48}" viewBox="0 0 120 90" fill="none">
      <ellipse cx="60" cy="52" rx="44" ry="18" stroke="rgba(54,249,174,0.4)" stroke-dasharray="4 4"/>
      <path d="M60 18 L70 46 L60 62 L50 46 Z" fill="#ecf5f0" stroke="#22c789" stroke-width="1.6"/>
      <polygon points="50,46 40,58 52,55" fill="#36f9ae"/>
      <polygon points="70,46 80,58 68,55" fill="#36f9ae"/>
      <circle cx="60" cy="36" r="4" fill="#172820"/>
    </svg>`,
  bio: (lg = false) => `
    <svg width="${lg ? 260 : 66}" height="${lg ? 190 : 48}" viewBox="0 0 120 90" fill="none">
      <ellipse cx="60" cy="76" rx="40" ry="8" fill="rgba(54,249,174,0.12)"/>
      <rect x="44" y="22" width="32" height="14" rx="4" fill="#172921" stroke="#36f9ae" stroke-width="1.5"/>
      <path d="M60 36 V48 M34 48 H86 M34 48 V56 M86 48 V56 M60 48 V56" stroke="#22c789" stroke-width="1.8"/>
      <rect x="22" y="56" width="24" height="13" rx="3" fill="#e6f2ec" stroke="#22c789"/>
      <rect x="48" y="56" width="24" height="13" rx="3" fill="#36f9ae"/>
      <rect x="74" y="56" width="24" height="13" rx="3" fill="#e6f2ec" stroke="#22c789"/>
    </svg>`
};

function getIsoSvg(type, lg = false) {
  return (ISO_SVGS[type] || ISO_SVGS.metallurgy)(lg);
}

function showToast(msg) {
  const box = document.getElementById('toastBox');
  box.textContent = msg;
  box.hidden = false;
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => { box.hidden = true; }, 3500);
}

function extractYouTubeId(url) {
  if (!url) return '';
  const m = String(url).trim().match(/^(?:https?:\/\/)?(?:www\.|m\.)?(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|v\/))([A-Za-z0-9_-]{11})(?:[?&#/].*)?$/);
  if (m) return m[1];
  if (/^[A-Za-z0-9_-]{11}$/.test(url.trim())) return url.trim();
  return '';
}

function syncAdminModalView() {
  document.getElementById('adminAuthView').hidden = adminUnlocked;
  document.getElementById('adminStudioView').hidden = !adminUnlocked;
  document.getElementById('fpDeleteBtn').hidden = !adminUnlocked;
}

async function checkAdminSession() {
  try {
    const res = await fetch('/api/admin/session', { credentials: 'same-origin' });
    if (res.ok) {
      const data = await res.json();
      adminUnlocked = Boolean(data.authenticated);
      csrfToken = data.csrfToken || '';
    } else {
      adminUnlocked = false;
      csrfToken = '';
    }
  } catch {
    adminUnlocked = false;
    csrfToken = '';
  }
  syncAdminModalView();
}

async function fetchChapters() {
  try {
    const res = await fetch('/api/chapters', { credentials: 'same-origin' });
    if (res.ok) {
      chapters = await res.json();
    }
  } catch {
    showToast('Cannot connect to server. Run node server.js cleanly.');
  }
  if (!activeChapterId && chapters.length) activeChapterId = chapters[0].id;
  renderAll();
}

function renderAll() {
  renderIsoStrip();
  renderFolderTabs();
  renderActivePanel();
  renderMiniGrid();
  renderPhonePreview();
  renderAdminManageList();
  renderProgressStrip();
  renderNoticeBar();
  document.getElementById('chapterCount').textContent = chapters.length;
}

function renderProgressStrip() {
  const total = chapters.length;
  const done = chapters.filter((c) => revisedChapters.has(c.id)).length;
  const pct = total ? Math.round((done / total) * 100) : 0;
  const lbl = document.getElementById('progLabel');
  const pctEl = document.getElementById('progPct');
  const fill = document.getElementById('progFill');
  if (lbl) {
    lbl.textContent = currentLang === 'ur'
      ? `آپ کی دہرائی کی پیشرفت: ${total} میں سے ${done} اسباق مکمل`
      : `Your Revision Progress: ${done} / ${total} Chapters Revised`;
  }
  if (pctEl) pctEl.textContent = `${pct}%`;
  if (fill) fill.style.width = `${pct}%`;
}

function renderIsoStrip() {
  const strip = document.getElementById('isoStrip');
  const cards = chapters.slice(0, 6);
  strip.innerHTML = cards.map((ch) => `
    <div class="iso-card ${ch.id === activeChapterId ? 'active' : ''}" data-select="${escapeHtml(ch.id)}">
      ${getIsoSvg(ch.iconType, false)}
      <div class="iso-card-label">${escapeHtml(ch.shortTab)}</div>
    </div>
  `).join('');

  strip.querySelectorAll('.iso-card').forEach((el) => {
    el.addEventListener('click', () => {
      activeChapterId = el.dataset.select;
      renderAll();
      document.getElementById('chapters-hub').scrollIntoView({ behavior: 'smooth' });
    });
  });
}

function renderFolderTabs() {
  const list = getFilteredChapters();
  if (list.length && !list.some((c) => c.id === activeChapterId)) {
    activeChapterId = list[0].id;
  }
  const tabsEl = document.getElementById('folderTabs');
  if (!list.length) {
    tabsEl.innerHTML = `<button class="folder-tab active" role="tab">No chapters in ${escapeHtml(activeFilter)}</button>`;
    return;
  }
  tabsEl.innerHTML = list.map((ch) => `
    <button class="folder-tab ${ch.id === activeChapterId ? 'active' : ''}" role="tab" data-tab="${escapeHtml(ch.id)}">
      ${escapeHtml(chTab(ch))}
    </button>
  `).join('');

  tabsEl.querySelectorAll('.folder-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeChapterId = btn.dataset.tab;
      hideVideoPlayer();
      renderAll();
    });
  });
}

function renderActivePanel() {
  const list = getFilteredChapters();
  const ch = list.find((c) => c.id === activeChapterId) || list[0] || chapters[0];
  if (!ch) return;
  activeChapterId = ch.id;

  document.getElementById('fpCategory').textContent = `${ch.classGroup || 'Class 10'} · ${ch.category}`;
  document.getElementById('fpTitle').textContent = chTitle(ch);
  document.getElementById('fpDesc').textContent = chSummary(ch);
  const dlCount = Number(ch.downloads) || 0;
  document.getElementById('fpMeta').textContent = currentLang === 'ur'
    ? `${ch.pdfName} · ${ch.sizeLabel} · ${dlCount} ڈاؤن لوڈز`
    : `${ch.pdfName} · ${ch.sizeLabel} · ${dlCount} downloads`;

  const dlBtn = document.getElementById('fpDownloadBtn');
  dlBtn.href = `${ch.pdfPath}?download=1`;
  dlBtn.setAttribute('download', ch.pdfName);
  dlBtn.onclick = () => {
    ch.downloads = (Number(ch.downloads) || 0) + 1;
    showToast(`Downloading ${ch.pdfName}...`);
    setTimeout(() => renderActivePanel(), 400);
  };

  const previewBtn = document.getElementById('fpPreviewPdfBtn');
  previewBtn.onclick = () => openPdfPreview(ch);

  const quizBtn = document.getElementById('fpQuizBtn');
  if (quizBtn) quizBtn.onclick = () => openChapterQuiz(ch);

  const flashBtn = document.getElementById('fpFlashcardsBtn');
  if (flashBtn) flashBtn.onclick = () => openFlashcards(ch);

  const shareBtn = document.getElementById('fpShareBtn');
  if (shareBtn) shareBtn.onclick = () => shareChapter(ch);

  const revBtn = document.getElementById('fpMarkRevisedBtn');
  if (revBtn) {
    const isDone = revisedChapters.has(ch.id);
    revBtn.classList.toggle('done', isDone);
    revBtn.textContent = isDone
      ? (currentLang === 'ur' ? '✓ دہرائی مکمل' : '✓ Revised')
      : (currentLang === 'ur' ? '○ مکمل نشان لگائیں' : '○ Mark Revised');
    revBtn.onclick = () => {
      if (revisedChapters.has(ch.id)) revisedChapters.delete(ch.id);
      else revisedChapters.add(ch.id);
      localStorage.setItem('nk_revised_chapters', JSON.stringify([...revisedChapters]));
      renderActivePanel();
      renderMiniGrid();
      renderProgressStrip();
    };
  }

  const watchBtn = document.getElementById('fpWatchVideoBtn');
  watchBtn.disabled = !ch.youtubeId;
  watchBtn.style.opacity = ch.youtubeId ? '1' : '0.45';
  watchBtn.onclick = () => openVideoPlayer(ch);

  const delBtn = document.getElementById('fpDeleteBtn');
  delBtn.hidden = !adminUnlocked;
  delBtn.onclick = () => deleteChapter(ch.id);

  const connBox = document.getElementById('fpConnectedVids');
  const rel = Array.isArray(ch.relatedVideos) ? ch.relatedVideos : [];
  if (rel.length) {
    connBox.hidden = false;
    connBox.innerHTML = `
      <div class="fp-conn-label">${escapeHtml(t('conn_vids'))} (${rel.length}):</div>
      <div class="fp-conn-chips">
        ${rel.map((v) => `<button class="fp-conn-chip" data-vid="${escapeHtml(v.videoId)}" data-vtitle="${escapeHtml(v.title)}" title="${escapeHtml(v.title)}">▶ ${escapeHtml(v.title)}</button>`).join('')}
      </div>
    `;
    connBox.querySelectorAll('.fp-conn-chip').forEach((btn) => {
      btn.addEventListener('click', () => playSpecificYouTube(btn.dataset.vid, btn.dataset.vtitle));
    });
  } else {
    connBox.hidden = true;
    connBox.innerHTML = '';
  }

  const visualWrap = document.getElementById('fpVisualWrap');
  visualWrap.innerHTML = `
    ${getIsoSvg(ch.iconType, true)}
    ${ch.youtubeId ? `<button class="stage-play-overlay" id="stageQuickPlay">▶ Play YouTube Lecture</button>` : `<span style="font-size:0.78rem;color:#62756b;">PDF Notes Ready for Download</span>`}
  `;
  const quickPlay = document.getElementById('stageQuickPlay');
  if (quickPlay) quickPlay.onclick = () => openVideoPlayer(ch);
}

function openPdfPreview(ch) {
  document.getElementById('fpVisualWrap').hidden = true;
  document.getElementById('fpQuizWrap').hidden = true;
  document.getElementById('fpPlayerWrap').hidden = false;
  document.getElementById('fpPlayerTitle').textContent = `PDF Preview · ${ch.pdfName}`;
  const mount = document.getElementById('fpIframeMount');
  mount.className = 'iframe-ratio fp-pdf-frame';
  mount.innerHTML = `<iframe src="${escapeHtml(ch.pdfPath)}#toolbar=1" title="PDF Preview: ${escapeHtml(ch.title)}"></iframe>`;
}

async function openChapterQuiz(ch) {
  const visual = document.getElementById('fpVisualWrap');
  const player = document.getElementById('fpPlayerWrap');
  const quizWrap = document.getElementById('fpQuizWrap');
  document.getElementById('fpIframeMount').innerHTML = '';
  visual.hidden = true;
  player.hidden = true;
  quizWrap.hidden = false;
  quizWrap.innerHTML = `<div style="padding:20px;text-align:center;color:#4a6054;">Loading MCQs...</div>`;

  let items = [];
  try {
    const res = await fetch(`/api/quizzes?chapterId=${encodeURIComponent(ch.id)}`);
    if (res.ok) items = await res.json();
  } catch {}

  if (!items.length) {
    quizWrap.innerHTML = `
      <div class="quiz-head"><span>${escapeHtml(chTab(ch))}</span><button class="fp-close-vid" id="quizCloseEmpty">✕ Close</button></div>
      <p style="color:#455b4f;font-size:0.9rem;">No MCQs added for this chapter yet. Admin can add MCQs inside Admin Studio → Quiz Editor.</p>`;
    document.getElementById('quizCloseEmpty').onclick = hideVideoPlayer;
    return;
  }

  let idx = 0;
  let score = 0;
  let answered = false;

  function renderQ() {
    if (idx >= items.length) {
      const pct = Math.round((score / items.length) * 100);
      quizWrap.innerHTML = `
        <div class="quiz-head"><span>${escapeHtml(chTab(ch))}</span><span class="quiz-score-pill">${score}/${items.length} (${pct}%)</span></div>
        <h4 class="quiz-q">${currentLang === 'ur' ? `بہترین! آپ نے ${items.length} میں سے ${score} درست جواب دیے` : `Quiz Complete! You scored ${score} out of ${items.length} (${pct}%)`}</h4>
        <div class="quiz-foot">
          <button class="fp-quiz-btn" id="quizRestartBtn">${currentLang === 'ur' ? 'دوبارہ شروع کریں' : 'Restart Quiz'}</button>
          <button class="fp-close-vid" id="quizDoneCloseBtn">${currentLang === 'ur' ? 'بند کریں' : 'Back to Illustration'}</button>
        </div>`;
      document.getElementById('quizRestartBtn').onclick = () => { idx = 0; score = 0; answered = false; renderQ(); };
      document.getElementById('quizDoneCloseBtn').onclick = hideVideoPlayer;
      return;
    }

    const item = items[idx];
    const qText = (currentLang === 'ur' && item.qUr) ? item.qUr : item.q;
    const opts = (currentLang === 'ur' && Array.isArray(item.optionsUr) && item.optionsUr.length === 4 && item.optionsUr[0]) ? item.optionsUr : item.options;
    const expText = (currentLang === 'ur' && item.explanationUr) ? item.explanationUr : item.explanation;

    quizWrap.innerHTML = `
      <div class="quiz-head">
        <span>Q ${idx + 1} / ${items.length} · ${escapeHtml(chTab(ch))}</span>
        <span class="quiz-score-pill">${currentLang === 'ur' ? 'اسکور' : 'Score'}: ${score}/${items.length}</span>
      </div>
      <h4 class="quiz-q">${escapeHtml(qText)}</h4>
      <div class="quiz-opts">
        ${opts.map((o, oi) => `<button type="button" class="quiz-opt" data-opt="${oi}">${escapeHtml(o)}</button>`).join('')}
      </div>
      <div class="quiz-exp" id="quizExpBox" hidden>${escapeHtml(expText || '')}</div>
      <div class="quiz-foot">
        <button type="button" class="fp-close-vid" id="quizCloseBtn">${currentLang === 'ur' ? '✕ بند کریں' : '✕ Close Quiz'}</button>
        <button type="button" class="fp-quiz-btn" id="quizNextBtn" hidden>${idx + 1 < items.length ? (currentLang === 'ur' ? 'اگلا سوال →' : 'Next Question →') : (currentLang === 'ur' ? 'نتیجہ دیکھیں' : 'See Result')}</button>
      </div>`;

    document.getElementById('quizCloseBtn').onclick = hideVideoPlayer;
    quizWrap.querySelectorAll('.quiz-opt').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (answered) return;
        answered = true;
        const picked = Number(btn.dataset.opt);
        if (picked === item.correctIndex) score += 1;
        quizWrap.querySelectorAll('.quiz-opt').forEach((b, bi) => {
          b.disabled = true;
          if (bi === item.correctIndex) b.classList.add('is-correct');
          else if (bi === picked) b.classList.add('is-wrong');
        });
        if (expText) document.getElementById('quizExpBox').hidden = false;
        document.getElementById('quizNextBtn').hidden = false;
      });
    });
    document.getElementById('quizNextBtn').onclick = () => { idx += 1; answered = false; renderQ(); };
  }
  renderQ();
}

function shareChapter(ch) {
  const shareUrl = `${window.location.origin}${window.location.pathname}?ch=${encodeURIComponent(ch.id)}`;
  const text = `${chTitle(ch)} — Notes, Quiz & Video | N,K_Coaching_Class BY = Nasreen Miss\n${shareUrl}`;
  if (navigator.share) {
    navigator.share({ title: chTitle(ch), text, url: shareUrl }).catch(() => {});
    return;
  }
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(shareUrl).then(() => {
      showToast(currentLang === 'ur' ? 'سبق کا لنک کاپی ہو گیا! واٹس ایپ پر شیئر کریں' : 'Chapter link copied! Paste in WhatsApp group.');
    }).catch(() => {
      window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
    });
  } else {
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  }
}

async function openFlashcards(ch) {
  const visual = document.getElementById('fpVisualWrap');
  const player = document.getElementById('fpPlayerWrap');
  const quizWrap = document.getElementById('fpQuizWrap');
  document.getElementById('fpIframeMount').innerHTML = '';
  visual.hidden = true;
  player.hidden = true;
  quizWrap.hidden = false;
  quizWrap.innerHTML = `<div style="padding:20px;text-align:center;color:#4a6054;">Loading Flashcards...</div>`;

  let cards = [];
  try {
    const res = await fetch(`/api/flashcards?chapterId=${encodeURIComponent(ch.id)}`);
    if (res.ok) cards = await res.json();
  } catch {}

  if (!cards.length) {
    quizWrap.innerHTML = `
      <div class="quiz-head"><span>⚡ ${escapeHtml(chTab(ch))}</span><button class="fp-close-vid" id="fcCloseEmpty">✕ Close</button></div>
      <p style="color:#455b4f;font-size:0.9rem;">No flashcards added for this chapter yet.</p>`;
    document.getElementById('fcCloseEmpty').onclick = hideVideoPlayer;
    return;
  }

  let idx = 0;
  let flipped = false;

  function renderCard() {
    const card = cards[idx];
    const frontTxt = (currentLang === 'ur' && card.frontUr) ? card.frontUr : card.front;
    const backTxt = (currentLang === 'ur' && card.backUr) ? card.backUr : card.back;
    quizWrap.innerHTML = `
      <div class="quiz-head">
        <span>⚡ ${escapeHtml(chTab(ch))} · ${idx + 1} / ${cards.length}</span>
        <button type="button" class="fp-close-vid" id="fcCloseBtn">${currentLang === 'ur' ? '✕ بند کریں' : '✕ Close'}</button>
      </div>
      <div class="flashcard-box ${flipped ? 'flipped' : ''}" id="flashcardStage" role="button" tabindex="0">
        <div class="flash-tag">${flipped ? (currentLang === 'ur' ? 'جواب / فارمولا' : 'ANSWER / FORMULA') : (currentLang === 'ur' ? 'سوال / تصور (جواب کے لیے ٹیپ کریں)' : 'CONCEPT (TAP TO FLIP)')}</div>
        <div class="flash-main">${escapeHtml(flipped ? backTxt : frontTxt)}</div>
        <div class="flash-tap">${flipped ? (currentLang === 'ur' ? 'واپس پلٹنے کے لیے ٹیپ کریں' : 'Tap to flip back') : (currentLang === 'ur' ? 'جواب دیکھنے کے لیے ٹیپ کریں' : 'Tap card to reveal answer')}</div>
      </div>
      <div class="quiz-foot">
        <button type="button" class="fp-close-vid" id="fcPrevBtn" ${idx === 0 ? 'disabled' : ''}>← ${currentLang === 'ur' ? 'پچھلا' : 'Prev'}</button>
        <button type="button" class="fp-quiz-btn" id="fcNextBtn">${idx + 1 < cards.length ? (currentLang === 'ur' ? 'اگلا →' : 'Next →') : (currentLang === 'ur' ? 'دوبارہ شروع' : 'Restart')}</button>
      </div>`;
    document.getElementById('fcCloseBtn').onclick = hideVideoPlayer;
    const stage = document.getElementById('flashcardStage');
    stage.onclick = () => { flipped = !flipped; renderCard(); };
    document.getElementById('fcPrevBtn').onclick = () => { if (idx > 0) { idx -= 1; flipped = false; renderCard(); } };
    document.getElementById('fcNextBtn').onclick = () => { idx = idx + 1 < cards.length ? idx + 1 : 0; flipped = false; renderCard(); };
  }

  renderCard();
  if (window.innerWidth <= 960) quizWrap.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

let mockTimerId = null;
async function startBoardMockTest() {
  const hub = document.getElementById('chapters-hub');
  if (hub) hub.scrollIntoView({ behavior: 'smooth' });
  const visual = document.getElementById('fpVisualWrap');
  const player = document.getElementById('fpPlayerWrap');
  const quizWrap = document.getElementById('fpQuizWrap');
  document.getElementById('fpIframeMount').innerHTML = '';
  visual.hidden = true;
  player.hidden = true;
  quizWrap.hidden = false;
  if (mockTimerId) { clearInterval(mockTimerId); mockTimerId = null; }

  let allObj = {};
  try {
    const res = await fetch('/api/quizzes');
    if (res.ok) allObj = await res.json();
  } catch {}

  const pool = [];
  for (const [cid, arr] of Object.entries(allObj)) {
    if (!Array.isArray(arr)) continue;
    const ch = chapters.find((c) => c.id === cid);
    const label = ch ? chTab(ch) : cid;
    arr.forEach((q) => pool.push({ ...q, chapterId: cid, chapterLabel: label }));
  }
  if (!pool.length) {
    quizWrap.innerHTML = `<div class="quiz-head"><span>🎯 Board Mock Test</span><button class="fp-close-vid" id="mockEmptyClose">✕ Close</button></div><p>No MCQs available yet.</p>`;
    document.getElementById('mockEmptyClose').onclick = hideVideoPlayer;
    return;
  }

  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const questions = pool.slice(0, Math.min(20, pool.length));
  let idx = 0;
  let score = 0;
  let answered = false;
  let secondsLeft = 15 * 60;
  const topicStats = {};

  function finishMock(timedOut = false) {
    if (mockTimerId) { clearInterval(mockTimerId); mockTimerId = null; }
    const pct = Math.round((score / questions.length) * 100);
    const grade = pct >= 90 ? 'A+ Distinction' : pct >= 75 ? 'A First Class' : pct >= 60 ? 'B Good' : 'Needs Revision';
    const breakdownRows = Object.entries(topicStats).map(([lbl, st]) => {
      const ok = st.right === st.total;
      return `<div class="mock-topic-row"><span>${escapeHtml(lbl)}</span><strong style="color:${ok ? '#0e744c' : '#b42323'};">${st.right} / ${st.total}</strong></div>`;
    }).join('');
    quizWrap.innerHTML = `
      <div class="quiz-head">
        <span>🎯 N,K_Coaching_Class · ${timedOut ? 'Time Up!' : 'Mock Test Result'}</span>
        <span class="quiz-score-pill">${score}/${questions.length} (${pct}%)</span>
      </div>
      <h4 class="quiz-q">${escapeHtml(grade)} · ${new Date().toLocaleDateString()}</h4>
      <div class="mock-breakdown">${breakdownRows}</div>
      <div class="quiz-foot" style="flex-wrap:wrap;">
        <button type="button" class="fp-quiz-btn" id="mockPrintBtn">🖨️ Print / Save Score Card</button>
        <button type="button" class="fp-close-vid" id="mockRetryBtn">↻ New Mock Test</button>
        <button type="button" class="fp-close-vid" id="mockCloseDone">✕ Close</button>
      </div>`;
    document.getElementById('mockPrintBtn').onclick = () => window.print();
    document.getElementById('mockRetryBtn').onclick = () => startBoardMockTest();
    document.getElementById('mockCloseDone').onclick = hideVideoPlayer;
  }

  function renderMockQ() {
    if (idx >= questions.length) {
      finishMock(false);
      return;
    }
    const item = questions[idx];
    const qText = (currentLang === 'ur' && item.qUr) ? item.qUr : item.q;
    const opts = (currentLang === 'ur' && Array.isArray(item.optionsUr) && item.optionsUr.length === 4 && item.optionsUr[0]) ? item.optionsUr : item.options;
    const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
    const secs = String(secondsLeft % 60).padStart(2, '0');
    quizWrap.innerHTML = `
      <div class="quiz-head">
        <span>🎯 Mock Q ${idx + 1}/${questions.length} · ${escapeHtml(item.chapterLabel)}</span>
        <span class="mock-timer-pill" id="mockTimerPill">⏱ ${mins}:${secs}</span>
      </div>
      <h4 class="quiz-q">${escapeHtml(qText)}</h4>
      <div class="quiz-opts">
        ${opts.map((o, oi) => `<button type="button" class="quiz-opt" data-opt="${oi}">${escapeHtml(o)}</button>`).join('')}
      </div>
      <div class="quiz-foot">
        <button type="button" class="fp-close-vid" id="mockQuitBtn">✕ Exit Test</button>
        <button type="button" class="fp-quiz-btn" id="mockNextBtn" hidden>${idx + 1 < questions.length ? 'Next Question →' : 'Finish & See Score Card'}</button>
      </div>`;
    document.getElementById('mockQuitBtn').onclick = () => {
      if (mockTimerId) { clearInterval(mockTimerId); mockTimerId = null; }
      hideVideoPlayer();
    };
    quizWrap.querySelectorAll('.quiz-opt').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (answered) return;
        answered = true;
        const picked = Number(btn.dataset.opt);
        if (!topicStats[item.chapterLabel]) topicStats[item.chapterLabel] = { right: 0, total: 0 };
        topicStats[item.chapterLabel].total += 1;
        if (picked === item.correctIndex) {
          score += 1;
          topicStats[item.chapterLabel].right += 1;
        }
        quizWrap.querySelectorAll('.quiz-opt').forEach((b, bi) => {
          b.disabled = true;
          if (bi === item.correctIndex) b.classList.add('is-correct');
          else if (bi === picked) b.classList.add('is-wrong');
        });
        document.getElementById('mockNextBtn').hidden = false;
      });
    });
    document.getElementById('mockNextBtn').onclick = () => { idx += 1; answered = false; renderMockQ(); };
  }

  mockTimerId = setInterval(() => {
    secondsLeft -= 1;
    const pill = document.getElementById('mockTimerPill');
    if (pill) {
      const m = String(Math.floor(Math.max(0, secondsLeft) / 60)).padStart(2, '0');
      const s = String(Math.max(0, secondsLeft) % 60).padStart(2, '0');
      pill.textContent = `⏱ ${m}:${s}`;
    }
    if (secondsLeft <= 0) finishMock(true);
  }, 1000);

  renderMockQ();
  if (window.innerWidth <= 960) quizWrap.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function openVideoPlayer(ch) {
  const safeId = extractYouTubeId(ch.youtubeId);
  if (!safeId) {
    showToast('No YouTube video attached to this chapter yet.');
    return;
  }
  playSpecificYouTube(safeId, ch.title);
}

function playSpecificYouTube(videoId, titleText) {
  const safeId = extractYouTubeId(videoId);
  if (!safeId) return;
  document.getElementById('fpVisualWrap').hidden = true;
  document.getElementById('fpQuizWrap').hidden = true;
  document.getElementById('fpPlayerWrap').hidden = false;
  document.getElementById('fpPlayerTitle').textContent = titleText || 'YouTube Lecture';
  const mount = document.getElementById('fpIframeMount');
  mount.className = 'iframe-ratio';
  // Privacy-enhanced YouTube nocookie embed + strict allow policy
  mount.innerHTML = `
    <iframe
      src="https://www.youtube-nocookie.com/embed/${escapeHtml(safeId)}?autoplay=1&rel=0"
      title="${escapeHtml(titleText || 'YouTube Lecture')}"
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
      referrerpolicy="strict-origin-when-cross-origin"
      allowfullscreen>
    </iframe>`;
  const stage = document.getElementById('fpRightStage');
  if (stage && window.innerWidth <= 960) {
    stage.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
}

function hideVideoPlayer() {
  document.getElementById('fpVisualWrap').hidden = false;
  document.getElementById('fpPlayerWrap').hidden = true;
  document.getElementById('fpQuizWrap').hidden = true;
  const mount = document.getElementById('fpIframeMount');
  mount.className = 'iframe-ratio';
  mount.innerHTML = '';
}

function renderMiniGrid() {
  const list = getFilteredChapters();
  const grid = document.getElementById('chaptersMiniGrid');
  grid.innerHTML = list.map((ch) => `
    <div class="mini-card ${ch.id === activeChapterId ? 'active' : ''}">
      <div>
        <div class="mini-cat">${escapeHtml(ch.classGroup || 'Class 10')} · ${escapeHtml(ch.category)}</div>
        <div class="mini-title">${escapeHtml(ch.title)}</div>
      </div>
      <div class="mini-foot">
        <button class="mini-btn" data-open="${escapeHtml(ch.id)}">Open Chapter</button>
        <a class="mini-btn mini-btn-dl" href="${escapeHtml(ch.pdfPath)}?download=1" download="${escapeHtml(ch.pdfName)}">PDF ↓</a>
      </div>
    </div>
  `).join('');

  grid.querySelectorAll('[data-open]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeChapterId = btn.dataset.open;
      hideVideoPlayer();
      renderAll();
      document.getElementById('chapters-hub').scrollIntoView({ behavior: 'smooth' });
    });
  });
}

function renderPhonePreview() {
  const el = document.getElementById('phoneNotesPreview');
  el.innerHTML = chapters.slice(0, 4).map((ch) => `
    <a class="phone-item" href="${escapeHtml(ch.pdfPath)}?download=1" download="${escapeHtml(ch.pdfName)}">
      <strong>${escapeHtml(ch.shortTab)}</strong>
      <span>PDF ↓</span>
    </a>
  `).join('');
}

function renderAdminManageList() {
  const list = document.getElementById('adminManageList');
  list.innerHTML = chapters.map((ch) => `
    <div class="manage-row" style="gap:8px;flex-wrap:wrap;">
      <div style="flex:1;min-width:180px;">
        <strong>${escapeHtml(ch.title)}</strong>
        <div style="font-size:0.74rem;color:#7f968a;">${escapeHtml(ch.pdfName)} · ${Number(ch.downloads) || 0} dl · ${ch.youtubeId ? 'YT: ' + escapeHtml(ch.youtubeId) : 'PDF Only'}</div>
      </div>
      <div style="display:flex;gap:6px;">
        <button type="button" class="fp-edit-btn" data-edit="${escapeHtml(ch.id)}">Edit</button>
        <button type="button" class="fp-delete-btn" data-del="${escapeHtml(ch.id)}">Delete</button>
      </div>
    </div>
  `).join('');

  list.querySelectorAll('[data-edit]').forEach((btn) => {
    btn.addEventListener('click', () => startEditChapter(btn.dataset.edit));
  });
  list.querySelectorAll('[data-del]').forEach((btn) => {
    btn.addEventListener('click', () => deleteChapter(btn.dataset.del));
  });
}

function startEditChapter(id) {
  const ch = chapters.find((c) => c.id === id);
  if (!ch) return;
  editingChapterId = ch.id;
  document.getElementById('inTitle').value = ch.title || '';
  document.getElementById('inShortTab').value = ch.shortTab || '';
  document.getElementById('inTitleUr').value = ch.titleUr || '';
  document.getElementById('inShortTabUr').value = ch.shortTabUr || '';
  document.getElementById('inCategory').value = ch.category || '';
  document.getElementById('inClassGroup').value = ch.classGroup || 'Class 10';
  document.getElementById('inIconType').value = ch.iconType || 'metallurgy';
  document.getElementById('inSummary').value = ch.summary || '';
  document.getElementById('inSummaryUr').value = ch.summaryUr || '';
  document.getElementById('inYoutubeUrl').value = ch.youtubeUrl || '';
  document.getElementById('inYoutubeUrl').dispatchEvent(new Event('input'));
  selectedPdfFile = null;
  document.getElementById('dzLabel').innerHTML = `Editing: keeping <strong>${escapeHtml(ch.pdfName)}</strong> (or drop new PDF to replace)`;
  document.getElementById('publishBtn').textContent = 'Save Chapter Changes';
  document.getElementById('uploadStatusMsg').textContent = 'Editing mode active — download count & links preserved.';
  document.getElementById('admPaneUpload').scrollIntoView({ behavior: 'smooth' });
}

async function deleteChapter(id) {
  if (!adminUnlocked || !csrfToken) {
    openAdminModal();
    return;
  }
  try {
    const res = await fetch(`/api/chapters/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      credentials: 'same-origin',
      headers: { 'X-CSRF-Token': csrfToken },
    });
    if (res.status === 401 || res.status === 403) {
      adminUnlocked = false;
      csrfToken = '';
      syncAdminModalView();
      showToast('Admin session expired. Please unlock again.');
      return;
    }
    if (!res.ok) throw new Error('Delete failed');
    chapters = chapters.filter((c) => c.id !== id);
    if (activeChapterId === id) activeChapterId = chapters[0]?.id || null;
    renderAll();
    showToast('Chapter deleted permanently.');
  } catch (err) {
    showToast(err.message || 'Could not delete chapter.');
  }
}

// Continuous Scroll-Scrubbed Kinetic Text Illumination
function updateScrollScrubbing() {
  const vh = window.innerHeight || 800;
  document.querySelectorAll('.kinetic-headline').forEach((headline) => {
    const rect = headline.getBoundingClientRect();
    const words = headline.querySelectorAll('.kw');
    const raw = (vh * 0.85 - rect.top) / (vh * 0.55);
    const progress = Math.max(0, Math.min(1, raw));
    const litCount = Math.round(progress * words.length);
    words.forEach((w, idx) => w.classList.toggle('lit', idx < litCount));
  });

  const curve = document.getElementById('curveStage');
  if (curve && !curve.classList.contains('drawn')) {
    const cr = curve.getBoundingClientRect();
    if (cr.top < vh * 0.82) curve.classList.add('drawn');
  }
}

// Interactive V-Model nodes
document.querySelectorAll('.v-node').forEach((node) => {
  const captions = [
    'Step 1 active · Structured board chapter roadmap by Nasreen Miss',
    'Step 2 active · Download structured PDF notes & watch synced YouTube concepts',
    'Step 3 active · High-yield reactions, formulas & labeled scientific diagrams',
    'Step 4 active · Bilingual YouTube lectures linked directly to every chapter'
  ];
  node.addEventListener('click', () => {
    document.querySelectorAll('.v-node').forEach((n) => n.classList.remove('is-active'));
    node.classList.add('is-active');
    document.getElementById('vCaption').textContent = captions[Number(node.dataset.vstep)] || captions[1];
  });
});

// Admin Lock & Modal Controls (Always goes to Admin Lock screen unless session verified!)
const adminModal = document.getElementById('adminModal');
async function openAdminModal() {
  await checkAdminSession();
  adminModal.hidden = false;
  if (!adminUnlocked) {
    const passInput = document.getElementById('adminPassInput');
    passInput.value = '';
    setTimeout(() => passInput.focus(), 40);
  }
}
function closeAdminModal() { adminModal.hidden = true; }

document.getElementById('openAdminBtn').onclick = openAdminModal;
document.getElementById('adminDoorBtn').onclick = openAdminModal;
document.getElementById('quickAddChapterBtn').onclick = openAdminModal;
document.getElementById('bentoAdminBtn').onclick = openAdminModal;
document.getElementById('footerAdminBtn').onclick = openAdminModal;
document.getElementById('closeAdminBtn').onclick = closeAdminModal;
adminModal.addEventListener('click', (e) => { if (e.target === adminModal) closeAdminModal(); });

// Server-Verified Admin Authentication
document.getElementById('adminLoginForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const passEl = document.getElementById('adminPassInput');
  const errEl = document.getElementById('authErrorMsg');
  const unlockBtn = document.getElementById('adminUnlockBtn');
  errEl.hidden = true;
  unlockBtn.disabled = true;

  try {
    const res = await fetch('/api/admin/login', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ passcode: passEl.value.trim() }),
    });
    const data = await res.json();
    passEl.value = '';
    if (!res.ok) {
      errEl.textContent = data.error || 'Authentication failed.';
      errEl.hidden = false;
      return;
    }
    adminUnlocked = true;
    csrfToken = data.csrfToken;
    syncAdminModalView();
    loadAdminExtras();
    showToast('Security Verified · Admin Studio Unlocked');
  } catch {
    errEl.textContent = 'Server unavailable. Start server.js to verify Admin Password.';
    errEl.hidden = false;
  } finally {
    unlockBtn.disabled = false;
  }
});

document.getElementById('adminLockBtn').onclick = async () => {
  try {
    await fetch('/api/admin/logout', { method: 'POST', credentials: 'same-origin' });
  } catch {}
  adminUnlocked = false;
  csrfToken = '';
  syncAdminModalView();
  showToast('Admin Session Locked Safely');
};

// Drag & Drop PDF Input (client pre-check + server magic-byte check)
const pdfInput = document.getElementById('inPdfFile');
const dropzone = document.getElementById('pdfDropzone');
function handleFileSelect(file) {
  if (!file) return;
  if (!file.name.toLowerCase().endsWith('.pdf') && file.type !== 'application/pdf') {
    showToast('Only valid .PDF files are permitted.');
    return;
  }
  if (file.size > 25 * 1024 * 1024) {
    showToast('Maximum PDF file size is 25 MB.');
    return;
  }
  selectedPdfFile = file;
  document.getElementById('dzLabel').textContent = `✓ Selected: ${file.name}`;
  document.getElementById('dzSub').textContent = `${Math.max(1, Math.round(file.size / 1024))} KB · Verified PDF ready to upload`;
}
pdfInput.addEventListener('change', (e) => handleFileSelect(e.target.files[0]));
dropzone.addEventListener('dragover', (e) => { e.preventDefault(); dropzone.classList.add('dragover'); });
dropzone.addEventListener('dragleave', () => dropzone.classList.remove('dragover'));
dropzone.addEventListener('drop', (e) => {
  e.preventDefault();
  dropzone.classList.remove('dragover');
  if (e.dataTransfer.files[0]) handleFileSelect(e.dataTransfer.files[0]);
});

document.getElementById('inYoutubeUrl').addEventListener('input', (e) => {
  const ytId = extractYouTubeId(e.target.value);
  const box = document.getElementById('ytPreviewBox');
  if (ytId) {
    box.hidden = false;
    document.getElementById('ytThumbImg').src = `/api/youtube/thumb/${encodeURIComponent(ytId)}`;
    document.getElementById('ytIdLabel').textContent = `Verified Video ID: ${ytId}`;
  } else {
    box.hidden = true;
  }
});

// Publish Chapter with Authenticated Cookie + CSRF Header
document.getElementById('uploadChapterForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!adminUnlocked || !csrfToken) {
    showToast('Session locked. Enter Admin Password first.');
    openAdminModal();
    return;
  }
  if (!selectedPdfFile && !editingChapterId) {
    showToast('Please select or drag & drop a PDF file first.');
    return;
  }

  const statusEl = document.getElementById('uploadStatusMsg');
  statusEl.textContent = editingChapterId ? 'Saving chapter changes...' : 'Verifying PDF signature & publishing...';

  let dataUrl = '';
  if (selectedPdfFile) {
    dataUrl = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(selectedPdfFile);
    });
  }

  const payload = {
    title: document.getElementById('inTitle').value.trim(),
    shortTab: document.getElementById('inShortTab').value.trim(),
    titleUr: document.getElementById('inTitleUr').value.trim(),
    shortTabUr: document.getElementById('inShortTabUr').value.trim(),
    category: document.getElementById('inCategory').value.trim(),
    classGroup: document.getElementById('inClassGroup').value,
    iconType: document.getElementById('inIconType').value,
    summary: document.getElementById('inSummary').value.trim(),
    summaryUr: document.getElementById('inSummaryUr').value.trim(),
    youtubeUrl: document.getElementById('inYoutubeUrl').value.trim(),
  };
  if (selectedPdfFile && dataUrl) {
    payload.pdfName = selectedPdfFile.name;
    payload.pdfBase64 = dataUrl;
  }

  try {
    const isEdit = Boolean(editingChapterId);
    const url = isEdit ? `/api/chapters/${encodeURIComponent(editingChapterId)}` : '/api/chapters';
    const res = await fetch(url, {
      method: isEdit ? 'PATCH' : 'POST',
      credentials: 'same-origin',
      headers: {
        'Content-Type': 'application/json',
        'X-CSRF-Token': csrfToken,
      },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (res.status === 401 || res.status === 403) {
      adminUnlocked = false;
      csrfToken = '';
      syncAdminModalView();
      statusEl.textContent = '';
      showToast(data.error || 'Session expired. Re-enter password.');
      return;
    }
    if (!res.ok) {
      statusEl.textContent = data.error || 'Upload rejected.';
      return;
    }

    if (isEdit) {
      const idx = chapters.findIndex((c) => c.id === editingChapterId);
      if (idx >= 0) chapters[idx] = data;
      editingChapterId = null;
      document.getElementById('publishBtn').textContent = 'Publish PDF & YouTube Video';
    } else {
      chapters.unshift(data);
    }
    activeChapterId = data.id;
    e.target.reset();
    selectedPdfFile = null;
    document.getElementById('dzLabel').innerHTML = 'Click to browse or drag &amp; drop a <strong>.PDF</strong> file here';
    document.getElementById('dzSub').textContent = 'Saved on server & downloadable immediately by students';
    document.getElementById('ytPreviewBox').hidden = true;
    statusEl.textContent = '';

    renderAll();
    closeAdminModal();
    document.getElementById('chapters-hub').scrollIntoView({ behavior: 'smooth' });
    showToast(isEdit ? 'Chapter updated cleanly!' : 'Securely published! Students can now download PDF & watch video.');
  } catch {
    statusEl.textContent = 'Network/server error while uploading.';
  }
});

// Search Drawer & Hero Watch Button
document.getElementById('searchToggleBtn').onclick = () => {
  const dr = document.getElementById('searchDrawer');
  dr.hidden = !dr.hidden;
  if (!dr.hidden) document.getElementById('chapterSearchInput').focus();
};

document.getElementById('chapterSearchInput').addEventListener('input', (e) => {
  const q = e.target.value.trim().toLowerCase();
  const res = document.getElementById('searchResults');
  if (!q) { res.innerHTML = ''; return; }
  const matches = chapters.filter((c) => (c.title + c.category + c.shortTab).toLowerCase().includes(q));
  res.innerHTML = matches.map((m) => `<button class="search-chip" data-pick="${escapeHtml(m.id)}">${escapeHtml(m.shortTab)} · ${escapeHtml(m.title)}</button>`).join('');
  res.querySelectorAll('[data-pick]').forEach((b) => {
    b.onclick = () => {
      activeChapterId = b.dataset.pick;
      document.getElementById('searchDrawer').hidden = true;
      renderAll();
      document.getElementById('chapters-hub').scrollIntoView({ behavior: 'smooth' });
    };
  });
});

document.getElementById('heroWatchBtn').onclick = () => {
  const ch = chapters.find((c) => c.id === activeChapterId) || chapters[0];
  if (ch) {
    openVideoPlayer(ch);
    document.getElementById('chapters-hub').scrollIntoView({ behavior: 'smooth' });
  }
};
document.getElementById('fpCloseVidBtn').onclick = hideVideoPlayer;

document.querySelectorAll('.filter-pill').forEach((pill) => {
  pill.addEventListener('click', () => {
    document.querySelectorAll('.filter-pill').forEach((p) => p.classList.remove('active'));
    pill.classList.add('active');
    activeFilter = pill.dataset.filter || 'All';
    hideVideoPlayer();
    renderAll();
  });
});

document.querySelectorAll('[data-jump]').forEach((a) => {
  a.addEventListener('click', () => {
    activeChapterId = a.dataset.jump;
    renderAll();
  });
});

const io = new IntersectionObserver((entries) => {
  entries.forEach((ent) => {
    if (ent.isIntersecting) ent.target.classList.add('visible');
  });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal-up').forEach((el) => io.observe(el));

window.addEventListener('scroll', updateScrollScrubbing, { passive: true });

let ytChannelState = { channelTitle: 'Wasim Khatib', videos: [], lastSyncedAt: null };

async function fetchYouTubeChannel(forceSync = false) {
  try {
    const endpoint = forceSync ? '/api/youtube/sync' : '/api/youtube/videos';
    const method = forceSync ? 'POST' : 'GET';
    const res = await fetch(endpoint, { method, credentials: 'same-origin' });
    if (res.ok) {
      const nextState = await res.json();
      const incomingIds = (nextState.videos || []).map((v) => v.videoId);
      const newlyFound = knownVideoIds.size > 0
        ? (nextState.videos || []).filter((v) => !knownVideoIds.has(v.videoId))
        : [];
      incomingIds.forEach((id) => knownVideoIds.add(id));
      ytChannelState = nextState;
      renderYouTubeFeed();
      if (newlyFound.length) {
        await fetchChapters();
        showToast(currentLang === 'ur'
          ? `نئی یوٹیوب ویڈیو اپلوڈ ہوئی: ${newlyFound[0].title}`
          : `New YouTube video uploaded: ${newlyFound[0].title}`);
      } else if (forceSync) {
        await fetchChapters();
        showToast(currentLang === 'ur'
          ? `${ytChannelState.channelTitle} سے ${ytChannelState.videos.length} ویڈیوز اپڈیٹ ہو گئیں`
          : `Synced ${ytChannelState.videos.length} videos from ${ytChannelState.channelTitle}`);
      }
    }
  } catch {}
}

function renderYouTubeFeed() {
  const nameEl = document.getElementById('ytChannelName');
  const metaEl = document.getElementById('ytSyncMeta');
  const gridEl = document.getElementById('ytVideosGrid');
  const heroNewPill = document.getElementById('heroNewUploadPill');
  const heroNewText = document.getElementById('heroNewUploadText');
  const spotlightBox = document.getElementById('ytSpotlightBox');
  if (!gridEl) return;

  nameEl.textContent = ytChannelState.channelTitle || 'Wasim Khatib';
  const syncedTime = ytChannelState.lastSyncedAt
    ? new Date(ytChannelState.lastSyncedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : 'Just now';
  const newCount = (ytChannelState.videos || []).filter((v) => v.isNewUpload).length;
  metaEl.textContent = currentLang === 'ur'
    ? `${ytChannelState.videos.length} تازہ ویڈیوز منسلک · ہر منٹ خودکار چیک (آخری اپڈیٹ: ${syncedTime})`
    : `${ytChannelState.videos.length} latest lectures synced (${newCount} new) · Auto-checks every 60s (Last: ${syncedTime})`;

  const newest = (ytChannelState.videos || [])[0];
  if (newest && heroNewPill && heroNewText) {
    heroNewPill.hidden = false;
    heroNewText.textContent = newest.title;
    heroNewPill.onclick = () => {
      if (newest.matchedChapterId) {
        activeChapterId = newest.matchedChapterId;
        renderAll();
      }
      playSpecificYouTube(newest.videoId, newest.title);
      document.getElementById('chapters-hub').scrollIntoView({ behavior: 'smooth' });
    };
  }

  if (spotlightBox && newest) {
    spotlightBox.hidden = false;
    spotlightBox.innerHTML = `
      <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
        <span class="new-badge">${t('badge_new')}</span>
        <strong style="font-size:0.9rem;">${escapeHtml(newest.title)}</strong>
        <span style="font-size:0.75rem;color:#8fa69a;">(${escapeHtml(newest.published || 'Recent')})</span>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button class="mini-btn mini-btn-dl" id="spotlightWatchBtn">${t('watch_btn')}</button>
        ${newest.matchedChapterId ? `<button class="yt-chap-link" id="spotlightChapBtn">📄 ${escapeHtml(newest.matchedChapterTab)} ${t('notes_suffix')}</button>` : ''}
      </div>
    `;
    const sw = document.getElementById('spotlightWatchBtn');
    if (sw) sw.onclick = () => {
      if (newest.matchedChapterId) { activeChapterId = newest.matchedChapterId; renderAll(); }
      playSpecificYouTube(newest.videoId, newest.title);
      document.getElementById('chapters-hub').scrollIntoView({ behavior: 'smooth' });
    };
    const sc = document.getElementById('spotlightChapBtn');
    if (sc) sc.onclick = () => {
      activeChapterId = newest.matchedChapterId;
      hideVideoPlayer();
      renderAll();
      document.getElementById('chapters-hub').scrollIntoView({ behavior: 'smooth' });
    };
  }

  gridEl.innerHTML = (ytChannelState.videos || []).map((v, idx) => {
    const linked = Boolean(v.matchedChapterId);
    const showNew = v.isNewUpload || idx === 0;
    return `
      <article class="yt-vid-card">
        <div class="yt-thumb-wrap" data-play-vid="${escapeHtml(v.videoId)}" data-play-title="${escapeHtml(v.title)}" data-ch-id="${escapeHtml(v.matchedChapterId || '')}">
          <img src="/api/youtube/thumb/${encodeURIComponent(v.videoId)}" alt="${escapeHtml(v.title)}" loading="lazy" />
          ${showNew ? `<span class="yt-new-badge">${t('badge_new')}</span>` : ''}
          <div class="yt-thumb-play">
            <span class="yt-date-pill">${escapeHtml(v.published || 'New')}</span>
            <span class="yt-play-badge">▶</span>
          </div>
        </div>
        <div class="yt-vid-body">
          <div class="yt-vid-title">${escapeHtml(v.title)}</div>
          <div class="yt-vid-foot">
            <button class="mini-btn" data-play-vid="${escapeHtml(v.videoId)}" data-play-title="${escapeHtml(v.title)}" data-ch-id="${escapeHtml(v.matchedChapterId || '')}">${t('watch_btn')}</button>
            ${linked
              ? `<button class="yt-chap-link" data-jump-chap="${escapeHtml(v.matchedChapterId)}">📄 ${escapeHtml(v.matchedChapterTab)} ${t('notes_suffix')}</button>`
              : `<button class="yt-chap-link unlinked" data-attach-vid="${escapeHtml(v.url)}" data-attach-title="${escapeHtml(v.title)}">${t('link_pdf')}</button>`
            }
          </div>
        </div>
      </article>
    `;
  }).join('');

  gridEl.querySelectorAll('[data-play-vid]').forEach((el) => {
    el.addEventListener('click', () => {
      if (el.dataset.chId) {
        activeChapterId = el.dataset.chId;
        renderAll();
      }
      playSpecificYouTube(el.dataset.playVid, el.dataset.playTitle);
      document.getElementById('chapters-hub').scrollIntoView({ behavior: 'smooth' });
    });
  });

  gridEl.querySelectorAll('[data-jump-chap]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeChapterId = btn.dataset.jumpChap;
      hideVideoPlayer();
      renderAll();
      document.getElementById('chapters-hub').scrollIntoView({ behavior: 'smooth' });
    });
  });

  gridEl.querySelectorAll('[data-attach-vid]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.getElementById('inYoutubeUrl').value = btn.dataset.attachVid || '';
      document.getElementById('inYoutubeUrl').dispatchEvent(new Event('input'));
      document.getElementById('inTitle').value = btn.dataset.attachTitle || '';
      openAdminModal();
    });
  });
}

const syncBtn = document.getElementById('ytSyncNowBtn');
if (syncBtn) syncBtn.onclick = () => fetchYouTubeChannel(true);

document.querySelectorAll('.lang-btn').forEach((btn) => {
  btn.addEventListener('click', () => applyLanguage(btn.dataset.lang));
});

// Private "Ask Nasreen Miss" Form Submission
const askForm = document.getElementById('askMissForm');
if (askForm) {
  askForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const st = document.getElementById('inqStatusMsg');
    st.textContent = currentLang === 'ur' ? 'پیغام بھیجا جا رہا ہے...' : 'Sending privately...';
    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentName: document.getElementById('inqName').value.trim(),
          classLevel: document.getElementById('inqClass').value,
          topic: document.getElementById('inqTopic').value,
          message: document.getElementById('inqMsg').value.trim(),
          replyHint: document.getElementById('inqReply').value.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        st.textContent = data.error || 'Could not send.';
        return;
      }
      askForm.reset();
      st.textContent = currentLang === 'ur'
        ? '✓ آپ کا پیغام نسرین مس کو خفیہ طور پر موصول ہو گیا ہے!'
        : '✓ Sent privately! Only Nasreen Miss can view this in Admin Studio.';
      showToast(currentLang === 'ur' ? 'پیغام نسرین مس کو بھیج دیا گیا!' : 'Message sent privately to Nasreen Miss!');
    } catch {
      st.textContent = 'Connection error. Please try again.';
    }
  });
}

// Admin Studio 5-Tab Switcher
document.querySelectorAll('.admin-tab-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.admin-tab-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    const tab = btn.dataset.admTab;
    document.getElementById('admPaneUpload').hidden = tab !== 'upload';
    document.getElementById('admPaneVideos').hidden = tab !== 'videos';
    document.getElementById('admPaneQuiz').hidden = tab !== 'quiz';
    document.getElementById('admPaneInsights').hidden = tab !== 'insights';
    document.getElementById('admPaneNotice').hidden = tab !== 'notice';
    document.getElementById('admPaneSchool').hidden = tab !== 'school';
    document.getElementById('admPaneInquiries').hidden = tab !== 'inquiries';
    if (tab === 'videos') renderAdminVideoPairs();
    if (tab === 'quiz') loadAdminQuizPane();
    if (tab === 'insights') loadAdminInsights();
    if (tab === 'notice') populateNoticeForm();
    if (tab === 'school') loadAdminSchoolPane();
    if (tab === 'inquiries') loadAdminInquiries();
  });
});

async function loadAdminExtras() {
  if (!adminUnlocked) return;
  renderAdminVideoPairs();
  await loadAdminInquiries();
  await loadAdminInsights();
}

async function loadAdminQuizPane() {
  const sel = document.getElementById('qzChapterSelect');
  if (!sel) return;
  const prev = sel.value;
  sel.innerHTML = chapters.map((c) => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.shortTab)} · ${escapeHtml(c.title)}</option>`).join('');
  if (prev && chapters.some((c) => c.id === prev)) sel.value = prev;
  await renderAdminQuizList();
  sel.onchange = renderAdminQuizList;
}

async function renderAdminQuizList() {
  const sel = document.getElementById('qzChapterSelect');
  const list = document.getElementById('adminQuizList');
  if (!sel || !list || !sel.value) return;
  try {
    const res = await fetch(`/api/quizzes?chapterId=${encodeURIComponent(sel.value)}`);
    const items = res.ok ? await res.json() : [];
    if (!items.length) {
      list.innerHTML = '<div style="color:#859b8f;font-size:0.84rem;">No questions in this chapter yet.</div>';
      return;
    }
    list.innerHTML = items.map((q, idx) => `
      <div class="manage-row">
        <div>
          <strong>Q${idx + 1}: ${escapeHtml(q.q)}</strong>
          <div style="font-size:0.74rem;color:#82998d;">Ans: ${escapeHtml(q.options[q.correctIndex] || '')}</div>
        </div>
        <button type="button" class="fp-delete-btn" data-del-q="${idx}">Delete</button>
      </div>
    `).join('');
    list.querySelectorAll('[data-del-q]').forEach((b) => {
      b.onclick = async () => {
        const dr = await fetch(`/api/quizzes/${encodeURIComponent(sel.value)}/${b.dataset.delQ}`, {
          method: 'DELETE',
          credentials: 'same-origin',
          headers: { 'X-CSRF-Token': csrfToken },
        });
        if (dr.ok) { await renderAdminQuizList(); showToast('MCQ deleted.'); }
      };
    });
  } catch {}
}

const addQuizForm = document.getElementById('addQuizForm');
if (addQuizForm) {
  addQuizForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const st = document.getElementById('qzStatusMsg');
    const payload = {
      chapterId: document.getElementById('qzChapterSelect').value,
      q: document.getElementById('qzQuestion').value.trim(),
      qUr: document.getElementById('qzQuestionUr').value.trim(),
      options: [0, 1, 2, 3].map((i) => document.getElementById('qzOpt' + i).value.trim()),
      correctIndex: Number(document.getElementById('qzCorrectIdx').value),
      explanation: document.getElementById('qzExp').value.trim(),
    };
    const res = await fetch('/api/quizzes', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': csrfToken },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) { st.textContent = data.error || 'Error'; return; }
    addQuizForm.reset();
    st.textContent = '✓ MCQ added!';
    await renderAdminQuizList();
    showToast('MCQ added to chapter quiz!');
  });
}

async function loadAdminInsights() {
  if (!adminUnlocked) return;
  const kpiBox = document.getElementById('insightsKpis');
  const rankBox = document.getElementById('insightsRankList');
  if (!kpiBox || !rankBox) return;
  try {
    const res = await fetch('/api/analytics', { credentials: 'same-origin' });
    if (!res.ok) return;
    const data = await res.json();
    kpiBox.innerHTML = `
      <div class="ins-kpi"><strong>${data.totalDownloads}</strong><span>Total PDF Downloads</span></div>
      <div class="ins-kpi"><strong>${data.chaptersCount}</strong><span>Published Chapters</span></div>
      <div class="ins-kpi"><strong>${data.totalMcqs}</strong><span>Board Practice MCQs</span></div>
    `;
    const maxDl = Math.max(1, ...data.ranked.map((r) => r.downloads));
    rankBox.innerHTML = data.ranked.map((r) => `
      <div class="manage-row" style="flex-direction:column;align-items:stretch;">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <strong>${escapeHtml(r.shortTab)} · <span style="font-weight:400;color:#93ab9f;">${escapeHtml(r.classGroup)}</span></strong>
          <span style="color:var(--mint);font-weight:700;">${r.downloads} downloads · ${r.mcqCount} MCQs</span>
        </div>
        <div class="ins-bar-track"><div class="ins-bar-fill" style="width:${Math.round((r.downloads / maxDl) * 100)}%"></div></div>
      </div>
    `).join('');
  } catch {}
}

function renderAdminVideoPairs() {
  const list = document.getElementById('adminVideoPairList');
  if (!list) return;
  const vids = ytChannelState.videos || [];
  list.innerHTML = vids.map((v) => `
    <div class="manage-row" style="gap:10px;flex-wrap:wrap;">
      <div style="flex:1;min-width:200px;">
        <strong>${escapeHtml(v.title)}</strong>
        <div style="font-size:0.72rem;color:#82998d;">${escapeHtml(v.videoId)} · ${escapeHtml(v.published)} ${v.isManualLink ? '· Manual Link' : ''}</div>
      </div>
      <select class="pair-select" data-pair-vid="${escapeHtml(v.videoId)}">
        <option value="">Auto-Match / Unlinked</option>
        ${chapters.map((ch) => `<option value="${escapeHtml(ch.id)}" ${v.matchedChapterId === ch.id ? 'selected' : ''}>${escapeHtml(ch.shortTab)} (${escapeHtml(ch.classGroup || 'Class 10')})</option>`).join('')}
      </select>
    </div>
  `).join('');

  list.querySelectorAll('[data-pair-vid]').forEach((sel) => {
    sel.addEventListener('change', async () => {
      try {
        const res = await fetch('/api/youtube/link', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': csrfToken },
          body: JSON.stringify({ videoId: sel.dataset.pairVid, chapterId: sel.value }),
        });
        const data = await res.json();
        if (res.ok) {
          ytChannelState = data.youtube;
          chapters = data.chapters;
          renderAll();
          renderYouTubeFeed();
          showToast(sel.value ? 'Video connected to chapter!' : 'Manual link cleared.');
        } else {
          showToast(data.error || 'Could not update link.');
        }
      } catch {
        showToast('Network error updating link.');
      }
    });
  });
}

async function loadAdminInquiries() {
  if (!adminUnlocked) return;
  const list = document.getElementById('adminInquiriesList');
  const cnt = document.getElementById('inqCount');
  try {
    const res = await fetch('/api/inquiries', { credentials: 'same-origin' });
    if (!res.ok) return;
    const items = await res.json();
    if (cnt) cnt.textContent = items.length;
    if (!list) return;
    if (!items.length) {
      list.innerHTML = '<div style="color:#859b8f;font-size:0.84rem;padding:10px 0;">No student messages yet.</div>';
      return;
    }
    list.innerHTML = items.map((item) => `
      <div class="inq-card">
        <div class="inq-meta">
          <span><strong>${escapeHtml(item.studentName)}</strong> · ${escapeHtml(item.classLevel)} · ${escapeHtml(item.topic)}</span>
          <div style="display:flex;align-items:center;gap:8px;">
            <span style="color:#859b8f;">${escapeHtml(item.createdAt)}</span>
            <button type="button" class="fp-delete-btn" data-del-inq="${escapeHtml(item.id)}">Delete</button>
          </div>
        </div>
        <div class="inq-body">${escapeHtml(item.message)}</div>
        ${item.replyHint ? `<div style="margin-top:6px;font-size:0.75rem;color:#93ab9f;">Reply info: ${escapeHtml(item.replyHint)}</div>` : ''}
        <div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
          <input type="text" class="pair-select" style="flex:1;min-width:180px;" data-reply-input="${escapeHtml(item.id)}" value="${escapeHtml(item.replyText || '')}" placeholder="Write Nasreen Miss reply..." />
          <button type="button" class="fp-edit-btn" data-pub-inq="${escapeHtml(item.id)}">${item.isPublic ? '✓ Published Q&A' : 'Publish Q&A'}</button>
        </div>
      </div>
    `).join('');

    list.querySelectorAll('[data-pub-inq]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = btn.dataset.pubInq;
        const inp = list.querySelector(`[data-reply-input="${id}"]`);
        const replyText = inp ? inp.value.trim() : '';
        if (!replyText) {
          showToast('Write a reply first before publishing.');
          return;
        }
        const resRep = await fetch(`/api/inquiries/${encodeURIComponent(id)}/reply`, {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': csrfToken },
          body: JSON.stringify({ replyText, isPublic: true }),
        });
        if (resRep.ok) {
          await loadAdminInquiries();
          await fetchPublicFaqs();
          showToast('Reply saved & published anonymously on Doubt Board!');
        }
      });
    });

    list.querySelectorAll('[data-del-inq]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const resDel = await fetch(`/api/inquiries/${encodeURIComponent(btn.dataset.delInq)}`, {
          method: 'DELETE',
          credentials: 'same-origin',
          headers: { 'X-CSRF-Token': csrfToken },
        });
        if (resDel.ok) {
          await loadAdminInquiries();
          showToast('Inquiry deleted.');
        }
      });
    });
  } catch {}
}

async function fetchNotice() {
  try {
    const res = await fetch('/api/notice');
    if (res.ok) {
      noticeState = await res.json();
      renderNoticeBar();
    }
  } catch {}
}

function renderNoticeBar() {
  const bar = document.getElementById('topNoticeBar');
  const txt = document.getElementById('noticeText');
  const cd = document.getElementById('noticeCountdown');
  if (!bar || !txt) return;
  const msg = (currentLang === 'ur' && noticeState.textUr) ? noticeState.textUr : noticeState.textEn;
  if (!noticeState.active || !msg) {
    bar.hidden = true;
    return;
  }
  bar.hidden = false;
  txt.textContent = msg;
  if (noticeState.examDate && cd) {
    const days = Math.ceil((Date.parse(noticeState.examDate) - Date.now()) / (24 * 3600 * 1000));
    if (days >= 0) {
      cd.hidden = false;
      cd.textContent = currentLang === 'ur' ? `امتحان میں ${days} دن باقی` : `${days} days to Board Exam`;
    } else {
      cd.hidden = true;
    }
  } else if (cd) {
    cd.hidden = true;
  }
}

function populateNoticeForm() {
  const act = document.getElementById('notActive');
  if (!act) return;
  act.checked = Boolean(noticeState.active);
  document.getElementById('notTextEn').value = noticeState.textEn || '';
  document.getElementById('notTextUr').value = noticeState.textUr || '';
  document.getElementById('notExamDate').value = noticeState.examDate || '';
}

const noticeForm = document.getElementById('noticeForm');
if (noticeForm) {
  noticeForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const st = document.getElementById('notStatusMsg');
    const res = await fetch('/api/notice', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': csrfToken },
      body: JSON.stringify({
        active: document.getElementById('notActive').checked,
        textEn: document.getElementById('notTextEn').value.trim(),
        textUr: document.getElementById('notTextUr').value.trim(),
        examDate: document.getElementById('notExamDate').value,
      }),
    });
    if (res.ok) {
      noticeState = await res.json();
      renderNoticeBar();
      st.textContent = '✓ Notice saved live!';
      showToast('Live Notice Banner updated!');
    }
  });
}

// PWA Install Prompt, Service Worker Registration & Automatic Update Banner
function showAppUpdateBanner(waitingWorker) {
  const banner = document.getElementById('appUpdateBanner');
  const txt = document.getElementById('appUpdateText');
  const btn = document.getElementById('appUpdateNowBtn');
  const dismiss = document.getElementById('appUpdateDismissBtn');
  if (!banner || !btn) return;
  if (txt) {
    txt.textContent = currentLang === 'ur'
      ? '✨ ویب سائٹ کی نئی اپڈیٹ دستیاب ہے!'
      : '✨ New website update available!';
  }
  btn.textContent = currentLang === 'ur' ? '↻ ابھی اپڈیٹ کریں' : '↻ Update Now';
  banner.hidden = false;
  btn.onclick = () => {
    btn.disabled = true;
    if (waitingWorker) {
      waitingWorker.postMessage({ type: 'SKIP_WAITING' });
    } else {
      window.location.reload();
    }
  };
  if (dismiss) dismiss.onclick = () => { banner.hidden = true; };
}

if ('serviceWorker' in navigator) {
  let refreshing = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (refreshing) return;
    refreshing = true;
    window.location.reload();
  });

  navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' }).then((reg) => {
    if (reg.waiting) {
      showAppUpdateBanner(reg.waiting);
    }
    reg.addEventListener('updatefound', () => {
      const nw = reg.installing;
      if (!nw) return;
      nw.addEventListener('statechange', () => {
        if (nw.state === 'installed' && navigator.serviceWorker.controller) {
          showAppUpdateBanner(reg.waiting || nw);
        }
      });
    });
    // Check for new website updates on tab focus & every 60s
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') reg.update().catch(() => {});
    });
    setInterval(() => reg.update().catch(() => {}), 60000);
  }).catch(() => {});
}
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;
  const btn = document.getElementById('pwaInstallBtn');
  if (btn) {
    btn.hidden = false;
    btn.onclick = async () => {
      if (!deferredPrompt) return;
      deferredPrompt.prompt();
      await deferredPrompt.userChoice;
      deferredPrompt = null;
      btn.hidden = true;
    };
  }
});

async function fetchPublicFaqs() {
  const wrap = document.getElementById('publicFaqWrap');
  const list = document.getElementById('publicFaqList');
  if (!wrap || !list) return;
  try {
    const res = await fetch('/api/faqs');
    if (!res.ok) return;
    const items = await res.json();
    if (!items.length) {
      wrap.hidden = true;
      return;
    }
    wrap.hidden = false;
    list.innerHTML = items.map((f) => `
      <div class="faq-item">
        <div class="faq-meta">${escapeHtml(f.classLevel)} · ${escapeHtml(f.topic)} · ${escapeHtml(f.repliedAt)}</div>
        <div class="faq-q">Q: ${escapeHtml(f.question)}</div>
        <div class="faq-a"><strong>Nasreen Miss:</strong> ${escapeHtml(f.answer)}</div>
      </div>
    `).join('');
  } catch {}
}

let timetableState = [];
let toppersState = [];
let homeworkState = { title: '', titleUr: '', instructions: '', dueDate: '' };

async function saveAllNotesOffline() {
  const btn = document.getElementById('saveOfflinePackBtn');
  const txt = document.getElementById('offlineStatusTxt');
  if (!('caches' in window)) {
    showToast('Offline cache is not supported in this browser mode.');
    return;
  }
  if (btn) btn.disabled = true;
  try {
    const cache = await caches.open('nk-offline-pack-v1');
    const urls = [
      '/', '/index.html', '/styles.css', '/app.js', '/manifest.json', '/icon.svg',
      '/api/chapters', '/api/quizzes', '/api/flashcards', '/api/timetable', '/api/toppers', '/api/homework', '/api/faqs', '/api/notice',
    ];
    chapters.forEach((c) => {
      if (c.pdfPath) urls.push(c.pdfPath);
      urls.push(`/api/quizzes?chapterId=${encodeURIComponent(c.id)}`);
      urls.push(`/api/flashcards?chapterId=${encodeURIComponent(c.id)}`);
    });
    let done = 0;
    for (const u of urls) {
      try {
        const r = await fetch(u);
        if (r && r.ok) await cache.put(u, r);
      } catch {}
      done += 1;
      if (txt) txt.textContent = `Saving offline... (${done}/${urls.length})`;
    }
    if (txt) txt.textContent = currentLang === 'ur' ? '✓ تمام نوٹس اور کوئز آف لائن محفوظ ہو گئے!' : `✓ Saved ${chapters.length} PDFs, Quizzes & Flashcards Offline!`;
    if (btn) btn.textContent = currentLang === 'ur' ? '✓ آف لائن محفوظ' : '✓ Saved Offline';
    showToast(currentLang === 'ur' ? 'تمام نوٹس آف لائن مطالعہ کے لیے محفوظ ہو گئے!' : 'All Notes, Quizzes & Flashcards saved for offline study!');
  } catch {
    showToast('Could not save offline pack.');
  } finally {
    if (btn) btn.disabled = false;
  }
}

async function fetchTimetable() {
  try {
    const r = await fetch('/api/timetable');
    if (r.ok) { timetableState = await r.json(); renderTimetable(); }
  } catch {}
}
function renderTimetable() {
  const el = document.getElementById('timetableGrid');
  if (!el) return;
  el.innerHTML = timetableState.map((t) => `
    <div class="tt-row">
      <div>
        <div class="tt-batch">${escapeHtml(t.batch)}</div>
        ${t.note ? `<div class="tt-note">${escapeHtml(t.note)}</div>` : ''}
      </div>
      <div class="tt-time-pill">${escapeHtml(t.days)} · ${escapeHtml(t.time)}</div>
    </div>
  `).join('');
}

async function fetchToppers() {
  try {
    const r = await fetch('/api/toppers');
    if (r.ok) { toppersState = await r.json(); renderToppers(); }
  } catch {}
}
function renderToppers() {
  const el = document.getElementById('toppersGrid');
  if (!el) return;
  el.innerHTML = toppersState.map((t) => `
    <div class="topper-card">
      <div class="topper-score">${escapeHtml(t.score)}</div>
      <div class="topper-name">${escapeHtml(t.name)} · ${escapeHtml(t.year)}</div>
      ${t.note ? `<div class="topper-meta">${escapeHtml(t.note)}</div>` : ''}
    </div>
  `).join('');
}

async function fetchHomework() {
  try {
    const r = await fetch('/api/homework');
    if (r.ok) { homeworkState = await r.json(); renderHomework(); }
  } catch {}
}
function renderHomework() {
  const titleEl = document.getElementById('hwPublicTitle');
  const descEl = document.getElementById('hwPublicDesc');
  const dueEl = document.getElementById('hwDuePill');
  if (titleEl) titleEl.textContent = (currentLang === 'ur' && homeworkState.titleUr) ? homeworkState.titleUr : (homeworkState.title || 'Weekly Homework');
  if (descEl) descEl.textContent = homeworkState.instructions || '';
  if (dueEl) dueEl.textContent = `Due: ${homeworkState.dueDate || 'Next Sunday'}`;
}

const hwSubForm = document.getElementById('homeworkSubmitForm');
if (hwSubForm) {
  hwSubForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const st = document.getElementById('hwSubStatus');
    st.textContent = 'Submitting...';
    try {
      const r = await fetch('/api/homework/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentName: document.getElementById('hwSubName').value.trim(),
          classLevel: document.getElementById('hwSubClass').value,
          answerText: document.getElementById('hwSubAnswer').value.trim(),
        }),
      });
      if (r.ok) {
        hwSubForm.reset();
        st.textContent = '✓ Homework submitted privately to Nasreen Miss!';
        showToast('Homework submitted!');
      } else {
        const d = await r.json();
        st.textContent = d.error || 'Could not submit.';
      }
    } catch { st.textContent = 'Network error.'; }
  });
}

async function loadAdminSchoolPane() {
  if (!adminUnlocked) return;
  document.getElementById('hwAdmTitle').value = homeworkState.title || '';
  document.getElementById('hwAdmTitleUr').value = homeworkState.titleUr || '';
  document.getElementById('hwAdmInst').value = homeworkState.instructions || '';
  document.getElementById('hwAdmDue').value = homeworkState.dueDate || '';

  // Load submissions
  const subList = document.getElementById('adminHwSubsList');
  try {
    const r = await fetch('/api/homework/submissions', { credentials: 'same-origin' });
    if (r.ok && subList) {
      const subs = await r.json();
      subList.innerHTML = subs.length ? subs.map((s) => `
        <div class="inq-card">
          <div class="inq-meta">
            <span><strong>${escapeHtml(s.studentName)}</strong> · ${escapeHtml(s.classLevel)}</span>
            <div style="display:flex;gap:8px;align-items:center;">
              <span style="color:#859b8f;">${escapeHtml(s.submittedAt)}</span>
              <button type="button" class="fp-delete-btn" data-del-hw="${escapeHtml(s.id)}">Delete</button>
            </div>
          </div>
          <div class="inq-body">${escapeHtml(s.answerText)}</div>
        </div>
      `).join('') : '<div style="color:#859b8f;font-size:0.82rem;">No homework submissions yet.</div>';
      subList.querySelectorAll('[data-del-hw]').forEach((b) => {
        b.onclick = async () => {
          await fetch(`/api/homework/submissions/${encodeURIComponent(b.dataset.delHw)}`, {
            method: 'DELETE', credentials: 'same-origin', headers: { 'X-CSRF-Token': csrfToken }
          });
          loadAdminSchoolPane();
        };
      });
    }
  } catch {}

  // Toppers list
  const topList = document.getElementById('adminToppersList');
  if (topList) {
    topList.innerHTML = toppersState.map((t) => `
      <div class="manage-row">
        <span><strong>${escapeHtml(t.name)}</strong> · ${escapeHtml(t.score)} (${escapeHtml(t.year)})</span>
        <button type="button" class="fp-delete-btn" data-del-top="${escapeHtml(t.id)}">Delete</button>
      </div>
    `).join('');
    topList.querySelectorAll('[data-del-top]').forEach((b) => {
      b.onclick = async () => {
        const res = await fetch(`/api/toppers/${encodeURIComponent(b.dataset.delTop)}`, {
          method: 'DELETE', credentials: 'same-origin', headers: { 'X-CSRF-Token': csrfToken }
        });
        if (res.ok) { toppersState = await res.json(); renderToppers(); loadAdminSchoolPane(); }
      };
    });
  }

  // Timetable editable rows
  const ttList = document.getElementById('adminTimetableList');
  if (ttList) {
    ttList.innerHTML = timetableState.map((t, i) => `
      <div class="manage-row" style="flex-wrap:wrap;gap:6px;" data-tt-idx="${i}">
        <input type="text" class="pair-select" style="flex:1;min-width:140px;" data-tt-f="batch" value="${escapeHtml(t.batch)}" />
        <input type="text" class="pair-select" style="width:110px;" data-tt-f="days" value="${escapeHtml(t.days)}" />
        <input type="text" class="pair-select" style="width:140px;" data-tt-f="time" value="${escapeHtml(t.time)}" />
        <input type="text" class="pair-select" style="flex:1;min-width:120px;" data-tt-f="note" value="${escapeHtml(t.note || '')}" />
      </div>
    `).join('');
  }
}

const hwAdmForm = document.getElementById('homeworkAdminForm');
if (hwAdmForm) {
  hwAdmForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const r = await fetch('/api/homework', {
      method: 'POST', credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': csrfToken },
      body: JSON.stringify({
        title: document.getElementById('hwAdmTitle').value.trim(),
        titleUr: document.getElementById('hwAdmTitleUr').value.trim(),
        instructions: document.getElementById('hwAdmInst').value.trim(),
        dueDate: document.getElementById('hwAdmDue').value.trim(),
      }),
    });
    if (r.ok) {
      homeworkState = await r.json();
      renderHomework();
      document.getElementById('hwAdmStatus').textContent = '✓ Homework updated!';
      showToast('Weekly homework updated!');
    }
  });
}

const addTopForm = document.getElementById('addTopperForm');
if (addTopForm) {
  addTopForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const r = await fetch('/api/toppers', {
      method: 'POST', credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': csrfToken },
      body: JSON.stringify({
        name: document.getElementById('topName').value.trim(),
        score: document.getElementById('topScore').value.trim(),
        year: document.getElementById('topYear').value.trim(),
        note: document.getElementById('topNote').value.trim(),
      }),
    });
    if (r.ok) {
      toppersState = await r.json();
      renderToppers();
      addTopForm.reset();
      loadAdminSchoolPane();
      showToast('Topper added!');
    }
  });
}

const saveTtBtn = document.getElementById('saveTimetableBtn');
if (saveTtBtn) {
  saveTtBtn.onclick = async () => {
    const rows = [...document.querySelectorAll('#adminTimetableList [data-tt-idx]')].map((row, idx) => ({
      id: `tt-${idx + 1}`,
      batch: row.querySelector('[data-tt-f="batch"]').value.trim(),
      days: row.querySelector('[data-tt-f="days"]').value.trim(),
      time: row.querySelector('[data-tt-f="time"]').value.trim(),
      note: row.querySelector('[data-tt-f="note"]').value.trim(),
    }));
    const r = await fetch('/api/timetable', {
      method: 'POST', credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': csrfToken },
      body: JSON.stringify({ rows }),
    });
    if (r.ok) {
      timetableState = await r.json();
      renderTimetable();
      showToast('Batch timetable saved!');
    }
  };
}

window.addEventListener('load', async () => {
  applyLanguage(currentLang);
  await checkAdminSession();
  await fetchNotice();
  await fetchChapters();
  const offBtn = document.getElementById('saveOfflinePackBtn');
  if (offBtn) offBtn.onclick = saveAllNotesOffline;
  await fetchTimetable();
  await fetchToppers();
  await fetchHomework();
  const deepCh = new URLSearchParams(window.location.search).get('ch');
  if (deepCh && chapters.some((c) => c.id === deepCh)) {
    activeChapterId = deepCh;
    renderAll();
    const hub = document.getElementById('chapters-hub');
    if (hub) setTimeout(() => hub.scrollIntoView({ behavior: 'smooth' }), 150);
  }
  const mockBtn = document.getElementById('startMockTestBtn');
  if (mockBtn) mockBtn.onclick = () => startBoardMockTest();
  await fetchPublicFaqs();
  await fetchYouTubeChannel(false);
  if (adminUnlocked) loadAdminExtras();
  updateScrollScrubbing();
  // Poll every 30s so newly uploaded YouTube videos immediately show on the live site
  setInterval(async () => {
    await fetchYouTubeChannel(false);
    await fetchChapters();
  }, 30000);
});
