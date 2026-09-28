/*!
 * Zeenah · زينة — Islamic seasonal decorations for any website
 * https://github.com/HusseinBenz/zeenah · MIT licence
 *
 * Drop it in with one tag:
 *   <script src="zeenah.js" defer></script>
 *
 * On an ordinary day it reads the Hijri date, finds nothing to celebrate
 * and stops: no stylesheet, no DOM nodes, no timers except one wake-up
 * at midnight. On an occasion it loads zeenah.css (next to this file) and
 * adds a handful of SVG pieces animated with CSS transforms only.
 */
(function (root) {
  'use strict';

  var doc = root.document;
  var SCRIPT = doc && doc.currentScript;
  var STORE = 'zeenah-seen';

  /* ------------------------------------------------------------------
   * Occasions. Hijri months are 1-12 (1 = Muharram, 9 = Ramadan).
   * `from`/`to` are day numbers; `priority` decides who wins when two
   * occasions overlap (the last ten nights beat Ramadan, Eid beats the
   * White Days, anything beats a Friday).
   * ------------------------------------------------------------------ */
  var OCCASIONS = {
    ramadan: {
      hijri: { month: 9, from: 1, to: 30 }, theme: 'ramadan', priority: 50, on: true,
      title: { en: 'Ramadan', ar: 'رمضان' },
      greeting: { en: 'Ramadan Mubarak', ar: 'رمضان مبارك' },
      sub: { en: 'May it be a month of mercy and forgiveness', ar: 'شهر الرحمة والمغفرة' }
    },
    lastTen: {
      hijri: { month: 9, from: 21, to: 30 }, theme: 'nights', priority: 60, on: true,
      title: { en: 'The last ten nights', ar: 'العشر الأواخر' },
      greeting: { en: 'The last ten nights', ar: 'العشر الأواخر' },
      sub: { en: 'Seek Laylat al-Qadr in the odd nights', ar: 'تحرَّوا ليلة القدر في الوتر' }
    },
    eidFitr: {
      hijri: { month: 10, from: 1, to: 3 }, theme: 'eid', priority: 90, on: true,
      title: { en: 'Eid al-Fitr', ar: 'عيد الفطر' },
      greeting: { en: 'Eid Mubarak', ar: 'عيد مبارك' },
      sub: { en: 'Taqabbal Allāhu minnā wa minkum', ar: 'تقبَّل الله منا ومنكم' }
    },
    dhulHijjah: {
      hijri: { month: 12, from: 1, to: 8 }, theme: 'hajj', priority: 55, on: true,
      title: { en: 'First ten days of Dhul Ḥijjah', ar: 'العشر الأوائل من ذي الحجة' },
      greeting: { en: 'The best ten days', ar: 'خير أيام الدنيا' },
      sub: { en: 'The first ten days of Dhul Ḥijjah', ar: 'العشر الأوائل من ذي الحجة' }
    },
    arafah: {
      hijri: { month: 12, from: 9, to: 9 }, theme: 'hajj', priority: 80, on: true,
      title: { en: 'Day of ʿArafah', ar: 'يوم عرفة' },
      greeting: { en: 'The Day of ʿArafah', ar: 'يوم عرفة' },
      sub: { en: 'The best of supplications is on the Day of ʿArafah', ar: 'خير الدعاء دعاء يوم عرفة' }
    },
    eidAdha: {
      hijri: { month: 12, from: 10, to: 13 }, theme: 'eid', priority: 90, on: true,
      title: { en: 'Eid al-Adha', ar: 'عيد الأضحى' },
      greeting: { en: 'Eid Mubarak', ar: 'عيد مبارك' },
      sub: { en: 'Taqabbal Allāhu minnā wa minkum', ar: 'تقبَّل الله منا ومنكم' }
    },
    newYear: {
      hijri: { month: 1, from: 1, to: 1 }, theme: 'newyear', priority: 70, on: true,
      title: { en: 'Hijri New Year', ar: 'رأس السنة الهجرية' },
      greeting: { en: 'A blessed new Hijri year', ar: 'عام هجري مبارك' },
      sub: { en: '{year} AH', ar: '{year} هـ' }
    },
    ashura: {
      hijri: { month: 1, from: 10, to: 10 }, theme: 'calm', priority: 70, on: true,
      title: { en: 'ʿĀshūrāʾ', ar: 'عاشوراء' },
      greeting: { en: 'The Day of ʿĀshūrāʾ', ar: 'يوم عاشوراء' },
      sub: { en: 'A day of fasting and gratitude', ar: 'يوم صيام وشكر' }
    },
    whiteDays: {
      hijri: { month: 0, from: 13, to: 15 }, theme: 'fullmoon', priority: 20, on: false,
      title: { en: 'The White Days', ar: 'الأيام البيض' },
      greeting: { en: 'The White Days', ar: 'الأيام البيض' },
      sub: { en: 'Fasting the 13th, 14th and 15th', ar: 'صيام الثالث عشر والرابع عشر والخامس عشر' }
    },
    midShaban: {
      hijri: { month: 8, from: 15, to: 15 }, theme: 'calm', priority: 40, on: false,
      title: { en: 'Mid-Shaʿbān', ar: 'النصف من شعبان' },
      greeting: { en: 'Mid-Shaʿbān', ar: 'ليلة النصف من شعبان' },
      sub: { en: 'Ramadan is near', ar: 'رمضان على الأبواب' }
    },
    israMiraj: {
      hijri: { month: 7, from: 27, to: 27 }, theme: 'calm', priority: 40, on: false,
      title: { en: 'Al-Isrāʾ wal-Miʿrāj', ar: 'الإسراء والمعراج' },
      greeting: { en: 'Al-Isrāʾ wal-Miʿrāj', ar: 'الإسراء والمعراج' },
      sub: { en: 'The Night Journey', ar: 'سبحان الذي أسرى بعبده ليلًا' }
    },
    mawlid: {
      hijri: { month: 3, from: 12, to: 12 }, theme: 'calm', priority: 40, on: false,
      title: { en: 'Mawlid', ar: 'المولد النبوي' },
      greeting: { en: 'Ṣallū ʿalā an-Nabī ﷺ', ar: 'صلُّوا على النبي ﷺ' },
      sub: { en: '12 Rabīʿ al-Awwal', ar: '١٢ ربيع الأول' }
    },
    friday: {
      weekday: 5, theme: 'friday', priority: 10, on: false,
      title: { en: 'Friday', ar: 'الجمعة' },
      greeting: { en: 'Jumuʿah Mubarak', ar: 'جمعة مباركة' },
      sub: { en: 'Don’t forget Sūrat al-Kahf', ar: 'لا تنسَ قراءة سورة الكهف' }
    }
  };

  /* Which pieces each theme draws, and how many of the repeated ones. */
  var THEMES = {
    ramadan:  { pieces: ['lanterns', 'moon', 'stars', 'banner'], lanterns: 5, stars: 10 },
    nights:   { pieces: ['lanterns', 'moon', 'stars', 'banner'], lanterns: 5, stars: 22 },
    eid:      { pieces: ['garland', 'confetti', 'banner'], stars: 0, confetti: 18 },
    hajj:     { pieces: ['border', 'moon', 'stars', 'banner'], stars: 8 },
    newyear:  { pieces: ['garland', 'moon', 'stars', 'banner'], stars: 10 },
    calm:     { pieces: ['border', 'stars', 'banner'], stars: 10 },
    fullmoon: { pieces: ['moon', 'stars', 'banner'], stars: 8, full: true },
    friday:   { pieces: ['border', 'banner'] }
  };

  var DEFAULTS = {
    occasions: null,        // { ramadan: true, friday: false, eidFitr: { greeting: {...} } }
    only: null,             // ['ramadan', 'eidFitr'] — enable exactly these
    custom: [],             // your own occasions, same shape as OCCASIONS
    calendar: 'islamic-umalqura', // or 'islamic-civil', 'islamic-tbla', 'islamic'
    offset: 0,              // shift the Hijri date by ±days to match local moon sighting
    eveningStart: 0,        // hour (e.g. 18) after which the next Hijri day begins; 0 = off
    lang: 'auto',           // 'auto' | 'en' | 'ar' | 'both'
    pieces: null,           // force a set of pieces for every occasion
    banner: 'bottom',       // 'bottom' | 'top' | false
    bannerOnce: true,       // show the greeting once per occasion per visitor
    bannerAutoHide: 12,     // seconds; 0 keeps it until closed
    mode: 'absolute',       // 'absolute' scrolls away with the page, 'fixed' stays
    top: 0,                 // px offset, e.g. the height of a fixed header
    zIndex: 9990,
    scale: 1,
    density: 'normal',      // 'low' | 'normal' | 'high'
    animate: true,
    pauseAfter: 0,          // seconds after which animations freeze; 0 = never
    colors: null,           // { gold: '#...', glow: '#...', c1: ..., c2: ..., c3: ..., c4: ... }
    css: 'auto',            // 'auto' loads zeenah.css next to the script, a URL, or false
    preview: true,          // allow ?zeenah=<occasion> and ?zeenah-date=YYYY-MM-DD
    date: null,             // pretend today is this date (Date or 'YYYY-MM-DD')
    force: null,            // always show this occasion id
    onShow: null            // function (occasion) {}
  };

  /* ------------------------------------------------------------------
   * Hijri date
   * ------------------------------------------------------------------ */
  var fmtCache = {};
  function intlFormatter(cal) {
    if (fmtCache[cal] !== undefined) return fmtCache[cal];
    var f = null;
    try {
      f = new Intl.DateTimeFormat('en-u-ca-' + cal + '-nu-latn', { day: 'numeric', month: 'numeric', year: 'numeric' });
      var y = +((f.formatToParts(new Date(2024, 0, 1, 12)).filter(function (p) { return p.type === 'year'; })[0] || {}).value);
      if (!(y > 1400 && y < 1600)) f = null; // unknown calendars silently fall back to Gregorian
    } catch (e) { f = null; }
    return (fmtCache[cal] = f);
  }

  // Tabular (civil) Islamic calendar, used when Intl lacks Hijri support.
  function tabular(d) {
    var y = d.getFullYear(), m = d.getMonth() + 1, day = d.getDate();
    var a = Math.floor((14 - m) / 12), y2 = y + 4800 - a, m2 = m + 12 * a - 3;
    var jdn = day + Math.floor((153 * m2 + 2) / 5) + 365 * y2 + Math.floor(y2 / 4) - Math.floor(y2 / 100) + Math.floor(y2 / 400) - 32045;
    var l = jdn - 1948440 + 10632, n = Math.floor((l - 1) / 10631);
    l = l - 10631 * n + 354;
    var j = Math.floor((10985 - l) / 5316) * Math.floor((50 * l) / 17719) + Math.floor(l / 5670) * Math.floor((43 * l) / 15238);
    l = l - Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) + Math.floor(j / 16) * Math.floor((15238 * j) / 43) + 29;
    var mo = Math.floor((24 * l) / 709);
    return { year: 30 * n + j - 30, month: mo, day: l - Math.floor((709 * mo) / 24) };
  }

  function addDays(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12); }

  function hijri(date, cfg) {
    cfg = cfg || {};
    var d = addDays(date || new Date(), +cfg.offset || 0);
    var f = intlFormatter(cfg.calendar || DEFAULTS.calendar);
    if (!f) return tabular(d);
    var out = {};
    f.formatToParts(d).forEach(function (p) { if (p.type === 'year' || p.type === 'month' || p.type === 'day') out[p.type] = parseInt(p.value, 10); });
    return out;
  }

  /* ------------------------------------------------------------------
   * Config
   * ------------------------------------------------------------------ */
  function assign(t) {
    for (var i = 1; i < arguments.length; i++) {
      var s = arguments[i];
      if (s) for (var k in s) if (Object.prototype.hasOwnProperty.call(s, k) && s[k] !== undefined) t[k] = s[k];
    }
    return t;
  }

  function parseValue(v) {
    if (v === 'true' || v === '') return true;
    if (v === 'false') return false;
    if (/^-?\d+(\.\d+)?$/.test(v)) return +v;
    return v;
  }

  // <script src="zeenah.js" data-only="ramadan,eidFitr" data-offset="-1" data-lang="ar">
  function scriptConfig() {
    var out = {};
    if (!SCRIPT || !SCRIPT.dataset) return out;
    var ds = SCRIPT.dataset;
    for (var k in ds) {
      if (k === 'only' || k === 'pieces') out[k] = ds[k].split(/[\s,]+/).filter(Boolean);
      else if (k === 'enable' || k === 'disable') {
        out.occasions = out.occasions || {};
        ds[k].split(/[\s,]+/).filter(Boolean).forEach(function (id) { out.occasions[id] = k === 'enable'; });
      } else out[k] = parseValue(ds[k]);
    }
    return out;
  }

  function buildOccasions(cfg) {
    var list = [], id, o;
    var over = cfg.occasions || {};
    for (id in OCCASIONS) list.push(assign({ id: id }, OCCASIONS[id]));
    (cfg.custom || []).forEach(function (c, i) { list.push(assign({ id: c.id || 'custom' + i, priority: 30, theme: 'calm', on: true }, c)); });
    return list.map(function (occ) {
      o = over[occ.id];
      if (o === true || o === false) occ.on = o;
      else if (o && typeof o === 'object') { assign(occ, o); if (o.enabled !== undefined) occ.on = !!o.enabled; else occ.on = true; }
      if (cfg.only) occ.on = cfg.only.indexOf(occ.id) > -1;
      return occ;
    });
  }

  function inRange(n, from, to) { return n >= from && n <= (to == null ? from : to); }

  function matches(occ, date, h) {
    if (occ.weekday != null) {
      var wd = [].concat(occ.weekday);
      if (wd.indexOf(date.getDay()) < 0) return false;
    }
    if (occ.hijri) {
      var hm = occ.hijri;
      if (hm.month && hm.month !== h.month) return false;
      if (hm.from != null && !inRange(h.day, hm.from, hm.to)) return false;
    }
    if (occ.gregorian) {
      var g = occ.gregorian;
      if (g.month && g.month !== date.getMonth() + 1) return false;
      if (g.from != null && !inRange(date.getDate(), g.from, g.to)) return false;
    }
    return !!(occ.weekday != null || occ.hijri || occ.gregorian);
  }

  // The occasion (if any) for a date. Friday and other weekday rules use the
  // civil date; Hijri rules use the Hijri date, optionally from the evening.
  function find(date, cfg, occs) {
    var hDate = cfg.eveningStart && date.getHours() >= cfg.eveningStart ? addDays(date, 1) : date;
    var h = hijri(hDate, cfg);
    var best = null;
    occs.forEach(function (o) {
      if (o.on && matches(o, date, h) && (!best || o.priority > best.priority)) best = o;
    });
    return best ? assign({ hijriDate: h }, best) : null;
  }

  /* ------------------------------------------------------------------
   * Drawing
   * ------------------------------------------------------------------ */
  var NS = 'http://www.w3.org/2000/svg';
  var STAR8 = 'M11 0L7.78 3.22L7.78 7.78L3.22 7.78L0 11L-3.22 7.78L-7.78 7.78L-7.78 3.22L-11 0L-7.78 -3.22L-7.78 -7.78L-3.22 -7.78L0 -11L3.22 -7.78L7.78 -7.78L7.78 -3.22Z';
  var STAR5 = 'M0 -11L2.6 -3.6L10.5 -3.4L4.2 1.4L6.5 9L0 4.5L-6.5 9L-4.2 1.4L-10.5 -3.4L-2.6 -3.6Z';

  // One shared sprite; every repeated piece is a <use>, so ten lanterns cost
  // ten tiny nodes, not ten copies of the drawing.
  var SPRITE =
    '<svg xmlns="' + NS + '" width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>' +
    // Colours come through CSS variables set on each <use>, so every lantern
    // can have its own glass without its own copy of the drawing.
    '<symbol id="zh-lantern" viewBox="0 0 40 96">' +
      '<circle cx="20" cy="4" r="3" fill="none" style="stroke:var(--zh-metal)" stroke-width="1.6"/>' +
      '<path d="M20 7L28 16H12Z" style="fill:var(--zh-metal)"/>' +
      '<path d="M9 16h22v4H9z" style="fill:var(--zh-metal)"/>' +
      '<path d="M10 20h20l5 11v25l-5 11H10L5 56V31z" style="fill:var(--glass,var(--zh-c1))"/>' +
      '<ellipse cx="20" cy="45" rx="8" ry="15" style="fill:var(--zh-flame)" opacity=".8"/>' +
      '<ellipse cx="20" cy="47" rx="3.5" ry="7" fill="#fff" opacity=".55"/>' +
      '<path d="M10 20h20l5 11v25l-5 11H10L5 56V31zM15 20v47M25 20v47M5 31h30M5 56h30" fill="none" style="stroke:var(--zh-metal)" stroke-width="1.5" stroke-linejoin="round"/>' +
      '<path d="M15 31q5-7 10 0v25H15z" fill="none" style="stroke:var(--zh-metal)" stroke-width=".9" opacity=".7"/>' +
      '<path d="M9 67h22v4H9z" style="fill:var(--zh-metal)"/>' +
      '<path d="M12 71h16l-8 11z" style="fill:var(--zh-metal)"/>' +
      '<circle cx="20" cy="87" r="2.4" style="fill:var(--zh-metal)"/>' +
    '</symbol>' +
    '<symbol id="zh-star8" viewBox="-12 -12 24 24"><path d="' + STAR8 + '"/></symbol>' +
    '<symbol id="zh-star5" viewBox="-12 -12 24 24"><path d="' + STAR5 + '"/></symbol>' +
    '<symbol id="zh-dot" viewBox="-12 -12 24 24"><circle r="5"/></symbol>' +
    '<symbol id="zh-crescent" viewBox="-12 -12 24 24"><path d="M3 -10.5A11 11 0 1 0 3 10.5A8.6 8.6 0 1 1 3 -10.5Z"/></symbol>' +
    '<mask id="zh-moon-mask"><rect x="0" y="0" width="100" height="100" fill="#fff"/><circle cx="64" cy="40" r="38" fill="#000"/></mask>' +
    '</defs></svg>';

  function el(tag, cls, html) {
    var n = doc.createElement(tag);
    if (cls) n.className = cls;
    if (html) n.innerHTML = html;
    return n;
  }

  // A tiny seeded random so the layout is the same on every page load of a day.
  function rng(seed) {
    return function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  }

  var DENSITY = { low: 0.5, normal: 1, high: 1.6 };

  function garlandSVG() {
    // One 120px tile: a sagging string with four pennants, repeated across.
    var flags = '', xs = [15, 45, 75, 105];
    xs.forEach(function (x, i) {
      var t = x / 120, y = 4 + 48 * t * (1 - t);
      flags += '<path d="M' + (x - 10) + ' ' + (y - 1.5) + 'L' + (x + 10) + ' ' + (y + 1.5) + 'L' + x + ' ' + (y + 27) + 'Z" style="fill:var(--zh-c' + (i + 1) + ')"/>';
      if (i === 1 || i === 2) flags += '<path transform="translate(' + x + ' ' + (y + 9) + ') scale(.32)" d="' + STAR8 + '" style="fill:var(--zh-flag-ink)"/>';
    });
    return '<svg xmlns="' + NS + '" width="100%" height="100%" aria-hidden="true"><defs>' +
      '<pattern id="zh-garland" width="120" height="60" patternUnits="userSpaceOnUse">' +
      '<path d="M0 4Q60 28 120 4" fill="none" style="stroke:var(--zh-metal)" stroke-width="1.4"/>' + flags +
      '<path transform="translate(0 5) scale(.36)" d="' + STAR8 + '" style="fill:var(--zh-metal)"/>' +
      '<path transform="translate(120 5) scale(.36)" d="' + STAR8 + '" style="fill:var(--zh-metal)"/>' +
      '</pattern></defs><rect width="100%" height="100%" fill="url(#zh-garland)"/></svg>';
  }

  function borderSVG() {
    return '<svg xmlns="' + NS + '" width="100%" height="100%" aria-hidden="true"><defs>' +
      '<pattern id="zh-border" width="28" height="18" patternUnits="userSpaceOnUse">' +
      '<path d="M0 9h28" style="stroke:var(--zh-metal)" stroke-width="1" opacity=".5"/>' +
      '<path transform="translate(14 9) scale(.62)" d="' + STAR8 + '" style="fill:var(--zh-c1)"/>' +
      '<circle cx="14" cy="9" r="2.2" style="fill:var(--zh-flag-ink)"/>' +
      '<circle cx="0" cy="9" r="1.6" style="fill:var(--zh-metal)"/><circle cx="28" cy="9" r="1.6" style="fill:var(--zh-metal)"/>' +
      '</pattern></defs><rect width="100%" height="100%" fill="url(#zh-border)"/></svg>';
  }

  function moonSVG(full) {
    if (full) return '<svg xmlns="' + NS + '" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="40" style="fill:var(--zh-moon);stroke:var(--zh-metal)" stroke-width="1.5"/><circle cx="38" cy="40" r="7" style="fill:var(--zh-moon-shade)"/><circle cx="60" cy="62" r="5" style="fill:var(--zh-moon-shade)"/><circle cx="63" cy="36" r="3.5" style="fill:var(--zh-moon-shade)"/></svg>';
    return '<svg xmlns="' + NS + '" viewBox="0 0 100 100" aria-hidden="true"><circle cx="46" cy="52" r="40" mask="url(#zh-moon-mask)" style="fill:var(--zh-moon)"/>' +
      '<path transform="translate(80 70) scale(.55)" d="' + STAR5 + '" style="fill:var(--zh-moon)"/></svg>';
  }

  function use(id, cls, style) {
    return '<svg class="' + cls + '" style="' + (style || '') + '" aria-hidden="true" focusable="false"><use href="#zh-' + id + '"/></svg>';
  }

  function text(t, lang, h) {
    if (!t) return '';
    if (typeof t === 'string') t = { en: t, ar: t };
    var pick = function (l) { return (t[l] || t.en || '').replace('{year}', h ? (l === 'ar' ? toArabicDigits(h.year) : h.year) : ''); };
    return pick(lang === 'both' ? 'en' : lang);
  }
  function toArabicDigits(n) { return String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }

  function resolveLang(cfg) {
    if (cfg.lang && cfg.lang !== 'auto') return cfg.lang;
    var l = (doc.documentElement.lang || navigator.language || 'en').slice(0, 2).toLowerCase();
    return l === 'ar' ? 'ar' : 'en';
  }

  function seenKey(occ) {
    var h = occ.hijriDate || {}, now = state.today || new Date();
    return occ.id + ':' + (occ.weekday != null && !occ.hijri ? now.toDateString() : h.year + '-' + (h.month || ''));
  }
  function seen(occ) { try { return (localStorage.getItem(STORE) || '').split('|').indexOf(seenKey(occ)) > -1; } catch (e) { return false; } }
  function markSeen(occ) {
    try {
      var list = (localStorage.getItem(STORE) || '').split('|').filter(Boolean).slice(-20);
      if (list.indexOf(seenKey(occ)) < 0) list.push(seenKey(occ));
      localStorage.setItem(STORE, list.join('|'));
    } catch (e) { /* storage blocked: the banner just shows again */ }
  }

  // Fetch the stylesheet on first use. Drawing waits for it, and nothing is
  // drawn if it fails, so visitors never see unstyled SVG.
  var css = { ready: false, queue: null };
  function loadCSS(cfg, done) {
    if (css.ready || cfg.css === false || doc.querySelector('link[rel="stylesheet"][href*="zeenah.css"],link[rel="stylesheet"][href*="zeenah.min.css"]')) { css.ready = true; return done(); }
    if (css.queue) { css.queue = [done]; return; } // already loading: only the latest request matters
    var href = cfg.css;
    if (href === 'auto' || href === true) {
      var src = SCRIPT && SCRIPT.src;
      if (!src) return;
      href = src.replace(/\.js(\?.*)?$/, '.css$1');
    }
    css.queue = [done];
    var link = el('link');
    link.rel = 'stylesheet'; link.href = href; link.setAttribute('data-zeenah', '');
    link.onload = function () { css.ready = true; var q = css.queue; css.queue = null; q.forEach(function (f) { f(); }); };
    link.onerror = function () { css.queue = null; if (link.parentNode) link.parentNode.removeChild(link); };
    doc.head.appendChild(link);
  }

  var state = { cfg: null, occ: null, nodes: [], timers: [], today: null, gen: 0 };

  function clear() {
    state.nodes.forEach(function (n) { if (n.parentNode) n.parentNode.removeChild(n); });
    state.timers.forEach(clearTimeout);
    state.nodes = []; state.timers = []; state.occ = null;
  }

  function render(occ, cfg) {
    clear();
    state.occ = occ;
    var theme = THEMES[occ.theme] || THEMES.calm;
    var pieces = occ.pieces || cfg.pieces || theme.pieces;
    var has = function (p) { return pieces.indexOf(p) > -1; };
    var dens = DENSITY[cfg.density] || 1;
    var rand = rng((occ.hijriDate ? occ.hijriDate.year * 400 + occ.hijriDate.month * 31 + occ.hijriDate.day : 7) + 11);
    var lang = resolveLang(cfg);
    var reduced = !cfg.animate || (root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches);

    var mods = ' zh--' + (occ.theme || 'calm') + (cfg.mode === 'fixed' ? ' zh--fixed' : '') + (reduced ? ' zh--still' : '');
    var style = '--zh-top:' + (+cfg.top || 0) + 'px;--zh-z:' + cfg.zIndex + ';--zh-scale:' + (+cfg.scale || 1) + ';';
    if (cfg.colors) for (var c in cfg.colors) style += '--zh-' + c + ':' + cfg.colors[c] + ';';

    var sprite = el('div', 'zh-sprite', SPRITE);
    sprite.setAttribute('aria-hidden', 'true');

    var top = el('div', 'zh' + mods);
    top.setAttribute('aria-hidden', 'true');
    top.setAttribute('data-zeenah', occ.id);
    top.style.cssText = style;
    var html = '';

    if (has('border')) html += '<div class="zh-border">' + borderSVG() + '</div>';
    if (has('garland')) html += '<div class="zh-garland">' + garlandSVG() + '</div>';

    if (has('stars')) {
      var ns = Math.round((theme.stars || 10) * dens);
      for (var i = 0; i < ns; i++) {
        var kind = rand() < 0.35 ? 'star8' : 'star5';
        html += use(kind, 'zh-star' + (i >= 8 ? ' zh-star--extra' : ''), 'left:' + (2 + rand() * 96).toFixed(1) + '%;top:' + (8 + rand() * 78).toFixed(1) + '%;--s:' + (0.5 + rand() * 0.8).toFixed(2) + ';animation-delay:-' + (rand() * 4).toFixed(2) + 's;animation-duration:' + (2.6 + rand() * 3).toFixed(2) + 's');
      }
    }

    if (has('lanterns')) {
      var nl = Math.max(2, Math.round((theme.lanterns || 5) * Math.min(dens, 1.4)));
      var glass = ['var(--zh-c1)', 'var(--zh-c2)', 'var(--zh-c3)', 'var(--zh-c4)'];
      for (var j = 0; j < nl; j++) {
        // Spread across the width, keep the moon corner free.
        var left = 6 + (j + 0.5) * (74 / nl) + (rand() - 0.5) * 5;
        var len = 18 + Math.round(rand() * 70);
        html += '<div class="zh-lantern' + (j >= 3 ? ' zh-lantern--extra' : '') + '" style="inset-inline-start:' + left.toFixed(1) + '%;--len:' + len + 'px;--glass:' + glass[j % 4] + ';animation-delay:-' + (rand() * 5).toFixed(2) + 's;animation-duration:' + (4.5 + rand() * 2.5).toFixed(2) + 's">' +
          '<i class="zh-lantern__glow"></i><svg viewBox="0 0 40 96" aria-hidden="true" focusable="false"><use href="#zh-lantern"/></svg></div>';
      }
    }

    if (has('moon')) html += '<div class="zh-moon' + (theme.full ? ' zh-moon--full' : '') + '">' + moonSVG(theme.full) + '</div>';

    top.innerHTML = html;
    doc.body.appendChild(sprite);
    doc.body.appendChild(top);
    state.nodes.push(sprite, top);

    if (has('confetti') && !reduced) {
      var fall = el('div', 'zh-fall');
      fall.setAttribute('aria-hidden', 'true');
      fall.style.cssText = style;
      var nf = Math.round((theme.confetti || 16) * dens), fh = '';
      var shapes = ['star8', 'star5', 'crescent', 'dot'];
      for (var k = 0; k < nf; k++) {
        fh += use(shapes[k % 4], 'zh-bit', 'left:' + (rand() * 98).toFixed(1) + '%;--s:' + (0.55 + rand() * 0.7).toFixed(2) + ';--drift:' + Math.round((rand() - 0.5) * 120) + 'px;--spin:' + Math.round((rand() - 0.5) * 540) + 'deg;color:var(--zh-c' + (1 + (k % 4)) + ');animation-delay:' + (rand() * 6).toFixed(2) + 's;animation-duration:' + (7 + rand() * 5).toFixed(2) + 's');
      }
      fall.innerHTML = fh;
      doc.body.appendChild(fall);
      state.nodes.push(fall);
      // A single shower, then the layer is gone for good.
      state.timers.push(setTimeout(function () { if (fall.parentNode) fall.parentNode.removeChild(fall); }, 20000));
    }

    var wantsBanner = has('banner') && cfg.banner && !(cfg.bannerOnce && seen(occ) && !state.forced);
    if (wantsBanner) {
      var b = el('div', 'zh-banner zh-banner--' + (cfg.banner === 'top' ? 'top' : 'bottom') + mods);
      b.style.cssText = style;
      b.setAttribute('role', 'status');
      var dir = lang === 'ar' ? 'rtl' : 'ltr';
      b.setAttribute('dir', dir);
      b.setAttribute('lang', lang === 'both' ? 'en' : lang);
      b.innerHTML =
        '<svg class="zh-banner__icon" viewBox="-12 -12 24 24" aria-hidden="true"><path d="' + (occ.theme === 'eid' || occ.theme === 'friday' ? STAR8 : 'M3 -10.5A11 11 0 1 0 3 10.5A8.6 8.6 0 1 1 3 -10.5Z') + '"/></svg>' +
        '<span class="zh-banner__text"><strong></strong><span></span></span>' +
        '<button type="button" class="zh-banner__close"><span aria-hidden="true">&times;</span></button>';
      var strong = b.querySelector('strong');
      strong.textContent = text(occ.greeting, lang, occ.hijriDate);
      if (lang === 'both') { // Arabic greeting first, isolated so the two scripts don't reorder each other
        var bdi = el('bdi'); bdi.lang = 'ar'; bdi.dir = 'rtl'; bdi.textContent = text(occ.greeting, 'ar', occ.hijriDate);
        strong.insertBefore(doc.createTextNode(' · '), strong.firstChild);
        strong.insertBefore(bdi, strong.firstChild);
      }
      b.querySelector('.zh-banner__text span').textContent = text(occ.sub, lang, occ.hijriDate);
      b.querySelector('button').setAttribute('aria-label', lang === 'ar' ? 'إغلاق' : 'Close');
      var hideBanner = function () {
        b.classList.add('zh-banner--out');
        state.timers.push(setTimeout(function () { if (b.parentNode) b.parentNode.removeChild(b); }, 450));
      };
      b.querySelector('button').onclick = hideBanner;
      doc.body.appendChild(b);
      state.nodes.push(b);
      if (cfg.bannerOnce && !state.forced) markSeen(occ);
      if (+cfg.bannerAutoHide > 0) state.timers.push(setTimeout(hideBanner, cfg.bannerAutoHide * 1000));
    }

    if (+cfg.pauseAfter > 0 && !reduced) {
      state.timers.push(setTimeout(function () {
        state.nodes.forEach(function (n) { n.classList && n.classList.add('zh--still'); });
      }, cfg.pauseAfter * 1000));
    }

    if (typeof cfg.onShow === 'function') { try { cfg.onShow(occ); } catch (e) { /* the host's problem */ } }
    return occ;
  }

  function parseDate(v) {
    if (!v) return null;
    if (v instanceof Date) return v;
    var m = /^(\d{4})-(\d{1,2})-(\d{1,2})(?:[T ](\d{1,2}))?/.exec(String(v));
    return m ? new Date(+m[1], m[2] - 1, +m[3], m[4] ? +m[4] : 12) : null;
  }

  var wake = null;
  function scheduleWake() {
    clearTimeout(wake);
    var now = new Date(), next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 5);
    var cfg = state.cfg;
    if (cfg.eveningStart && now.getHours() < cfg.eveningStart) next = new Date(now.getFullYear(), now.getMonth(), now.getDate(), cfg.eveningStart, 0, 5);
    wake = setTimeout(function () { run(true); }, Math.min(next - now, 2147483000));
  }

  function run(fromWake) {
    var cfg = state.cfg, occs = buildOccasions(cfg), occ = null;
    var q = cfg.preview && root.location ? root.location.search : '';
    var qOcc = /[?&]zeenah=([\w-]+)/.exec(q), qDate = /[?&]zeenah-date=([\d-]+)/.exec(q);
    var today = parseDate(qDate && qDate[1]) || parseDate(cfg.date) || new Date();
    state.today = today;
    var forceId = (qOcc && qOcc[1]) || cfg.force;
    state.forced = !!(forceId || qDate || cfg.date); // test runs never use up the visitor's one-time greeting

    if (forceId) {
      if (forceId === 'off' || forceId === 'none') { clear(); return null; }
      var f = occs.filter(function (o) { return o.id === forceId; })[0];
      if (f) occ = assign({ hijriDate: hijri(today, cfg) }, f);
    } else occ = find(today, cfg, occs);

    if (!cfg.date && !qDate) scheduleWake();
    if (!occ) { state.gen++; clear(); return null; }
    if (fromWake && state.occ && state.occ.id === occ.id && state.nodes.length) return state.occ;
    var gen = ++state.gen;
    loadCSS(cfg, function () { if (gen === state.gen) render(occ, cfg); });
    return occ;
  }

  /* ------------------------------------------------------------------
   * Public API
   * ------------------------------------------------------------------ */
  var Zeenah = {
    version: '1.0.0',
    occasions: OCCASIONS,
    themes: THEMES,
    defaults: DEFAULTS,

    /** Start (or restart) with a config. Merges with window.ZeenahConfig and data-* attributes. */
    init: function (config) {
      state.cfg = assign({}, DEFAULTS, root.ZeenahConfig, scriptConfig(), config);
      if (typeof state.cfg.only === 'string') state.cfg.only = state.cfg.only.split(/[\s,]+/);
      if (!doc.body) { doc.addEventListener('DOMContentLoaded', function () { run(); }); return null; }
      return run();
    },

    /** Show one occasion now, whatever the date (great for previews). */
    show: function (id, config) {
      if (config || !state.cfg) state.cfg = assign({}, DEFAULTS, root.ZeenahConfig, scriptConfig(), config);
      var occ = buildOccasions(state.cfg).filter(function (o) { return o.id === id; })[0];
      if (!occ) return null;
      state.forced = true;
      occ = assign({ hijriDate: hijri(new Date(), state.cfg) }, occ);
      var gen = ++state.gen, cfg = state.cfg;
      loadCSS(cfg, function () { if (gen === state.gen) render(occ, cfg); });
      return occ;
    },

    /** Remove all decorations (until the next init/show). */
    hide: function () { state.gen++; clear(); clearTimeout(wake); },

    /** The occasion currently on screen, or null. */
    active: function () { return state.occ; },

    /** Which occasion (respecting config) falls on a date; null if none. */
    check: function (date, config) {
      var cfg = assign({}, DEFAULTS, state.cfg, config);
      return find(parseDate(date) || new Date(), cfg, buildOccasions(cfg));
    },

    /** The next `count` occasion starts from a date, within about 13 months. */
    upcoming: function (count, from, config) {
      var cfg = assign({}, DEFAULTS, state.cfg, config), occs = buildOccasions(cfg);
      var d = parseDate(from) || new Date(), out = [], prev = null;
      for (var i = 0; i < 400 && out.length < (count || 5); i++) {
        var day = addDays(d, i), o = find(day, cfg, occs);
        if (o && (!prev || prev.id !== o.id)) out.push({ id: o.id, date: day, hijri: o.hijriDate, occasion: o });
        prev = o;
      }
      return out;
    },

    /** Hijri date { year, month, day } for a Gregorian date. */
    hijri: function (date, config) { return hijri(parseDate(date) || new Date(), assign({}, DEFAULTS, state.cfg, config)); }
  };

  root.Zeenah = Zeenah;
  if (typeof module === 'object' && module.exports) module.exports = Zeenah;

  // Auto-start unless told not to (data-auto="false" or ZeenahConfig.auto === false).
  if (doc) {
    var auto = assign({}, root.ZeenahConfig, scriptConfig()).auto;
    if (auto !== false) Zeenah.init();
  }
})(typeof window !== 'undefined' ? window : this);
