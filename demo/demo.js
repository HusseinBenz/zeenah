/* Demo page only — not needed on your site. */
(function () {
  'use strict';

  var Z = window.Zeenah;
  var $ = function (s) { return document.querySelector(s); };
  var MONTHS = ['Muḥarram', 'Ṣafar', 'Rabīʿ al-Awwal', 'Rabīʿ al-Ākhir', 'Jumādā al-Ūlā', 'Jumādā al-Ākhirah', 'Rajab', 'Shaʿbān', 'Ramaḍān', 'Shawwāl', 'Dhul Qaʿdah', 'Dhul Ḥijjah'];
  var MONTHS_AR = ['محرم', 'صفر', 'ربيع الأول', 'ربيع الآخر', 'جمادى الأولى', 'جمادى الآخرة', 'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة'];
  var OPTIONAL = ['whiteDays', 'midShaban', 'israMiraj', 'mawlid', 'friday'];
  var IDS = Object.keys(Z.occasions);
  var DAY = 864e5;

  var arDigits = function (n) { return String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); };
  var fmtDate = function (d) { return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }); };
  var daysUntil = function (d) {
    var now = new Date(), a = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()), b = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
    return Math.round((b - a) / DAY);
  };
  var inDays = function (n) { return n === 0 ? 'today' : n === 1 ? 'tomorrow' : 'in ' + n + ' days'; };

  function when(o) {
    if (o.weekday != null) return 'Every Friday';
    var h = o.hijri, days = h.from === h.to ? h.from : h.from + '–' + h.to;
    return h.month ? days + ' ' + MONTHS[h.month - 1] : days + ' of every Hijri month';
  }

  /* ---------- Theme toggle ---------- */
  $('#themeBtn').onclick = function () {
    var t = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', t);
    try { localStorage.setItem('zeenah-demo-theme', t); } catch (e) {}
  };

  /* ---------- Config form ---------- */
  var form = $('#cfgForm');
  var checks = $('#occChecks');
  IDS.forEach(function (id) {
    var o = Z.occasions[id];
    var l = document.createElement('label');
    l.className = 'check';
    l.innerHTML = '<input type="checkbox" name="occ" value="' + id + '"' + (o.on ? ' checked' : '') + '> <span>' + o.title.en + (OPTIONAL.indexOf(id) > -1 ? ' <small>optional</small>' : '') + '</span>';
    checks.appendChild(l);
  });

  var previewSel = $('#previewSel');
  previewSel.innerHTML = '<option value="">Today (real behaviour)</option>' + IDS.map(function (id) { return '<option value="' + id + '">' + Z.occasions[id].title.en + '</option>'; }).join('');

  function readConfig() {
    var cfg = {}, f = form.elements;
    var enabled = [].filter.call(form.querySelectorAll('input[name=occ]'), function (c) { return c.checked; }).map(function (c) { return c.value; });
    cfg.only = enabled;
    ['calendar', 'lang', 'mode', 'density'].forEach(function (k) { cfg[k] = f[k].value; });
    ['offset', 'eveningStart', 'bannerAutoHide', 'scale', 'top', 'pauseAfter'].forEach(function (k) { cfg[k] = +f[k].value; });
    cfg.banner = f.banner.value === 'false' ? false : f.banner.value;
    cfg.bannerOnce = f.bannerOnce.checked;
    cfg.animate = f.animate.checked;
    return cfg;
  }

  function kebab(k) { return k.replace(/[A-Z]/g, function (c) { return '-' + c.toLowerCase(); }); }

  function snippet(cfg) {
    var D = Z.defaults, attrs = [];
    var on = IDS.filter(function (id) { return Z.occasions[id].on; });
    var enable = cfg.only.filter(function (id) { return on.indexOf(id) < 0; });
    var disable = on.filter(function (id) { return cfg.only.indexOf(id) < 0; });
    if (enable.length) attrs.push('data-enable="' + enable.join(',') + '"');
    if (disable.length) attrs.push('data-disable="' + disable.join(',') + '"');
    Object.keys(cfg).forEach(function (k) {
      if (k === 'only' || cfg[k] === D[k]) return;
      attrs.push('data-' + kebab(k) + '="' + cfg[k] + '"');
    });
    var src = 'https://cdn.jsdelivr.net/gh/HusseinBenz/zeenah@1/zeenah.min.js';
    return '<script src="' + src + '" defer' + (attrs.length ? '\n  ' + attrs.join('\n  ') + '\n' : '') + '></script>';
  }

  function refresh() {
    var cfg = readConfig();
    $('#snippet').textContent = snippet(cfg);
    renderToday(cfg);
    renderGrid(cfg);
    return cfg;
  }
  form.addEventListener('change', refresh);

  /* ---------- Today card ---------- */
  function renderToday(cfg) {
    var h = Z.hijri(new Date(), cfg);
    $('#todayHijri').innerHTML = h.day + ' ' + MONTHS[h.month - 1] + ' ' + h.year + ' AH' +
      '<span class="ar" lang="ar" dir="rtl">' + arDigits(h.day) + ' ' + MONTHS_AR[h.month - 1] + ' ' + arDigits(h.year) + ' هـ</span>';
    $('#todayGreg').textContent = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    var occ = Z.check(new Date(), cfg), next = Z.upcoming(occ ? 2 : 1, new Date(), cfg).filter(function (u) { return !occ || u.id !== occ.id; })[0];
    var html = occ
      ? 'Today is <b>' + occ.title.en + '</b>, so the decorations are live on any site using these settings.'
      : 'No occasion today, so Zeenah is asleep: <b>nothing is added to the page</b>.';
    if (next) html += '<br>Next: <b>' + next.occasion.title.en + '</b>, ' + fmtDate(next.date) + ' (' + inDays(daysUntil(next.date)) + ').';
    $('#todayStatus').innerHTML = html;
  }

  /* ---------- Occasion cards ---------- */
  var grid = $('#occGrid');
  function renderGrid(cfg) {
    var active = Z.active();
    grid.innerHTML = '';
    IDS.forEach(function (id) {
      var o = Z.occasions[id], on = cfg.only.indexOf(id) > -1;
      var next = Z.upcoming(1, new Date(), Object.assign({}, cfg, { only: [id] }))[0];
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'occ card';
      b.setAttribute('aria-pressed', active && active.id === id ? 'true' : 'false');
      b.innerHTML =
        '<span class="occ__top"><span class="occ__name"></span><span class="chip' + (on ? ' chip--on' : '') + '">' + (on ? 'On' : 'Off') + '</span></span>' +
        '<span class="occ__ar" lang="ar"></span><span class="occ__when"></span><span class="occ__next"></span>';
      b.querySelector('.occ__name').textContent = o.title.en;
      b.querySelector('.occ__ar').textContent = o.title.ar;
      b.querySelector('.occ__when').textContent = when(o);
      b.querySelector('.occ__next').textContent = next ? 'Next: ' + fmtDate(next.date) + ' · ' + inDays(daysUntil(next.date)) : '';
      b.onclick = function () { preview(id, true); };
      grid.appendChild(b);
    });
  }

  /* ---------- Preview ---------- */
  function setNote(occ, isPreview) {
    $('#previewNote').hidden = !occ || !isPreview;
    if (occ) $('#previewName').textContent = occ.title.en;
    [].forEach.call(grid.children, function (b, i) { b.setAttribute('aria-pressed', occ && IDS[i] === occ.id ? 'true' : 'false'); });
  }

  function preview(id, scroll) {
    var cfg = readConfig();
    if (!id) {
      Z.hide();
      var real = Z.init(cfg);
      setNote(real, false);
      if (!real) $('#todayStatus').insertAdjacentHTML('beforeend', '<br><i>Nothing to show today with these settings.</i>');
      return;
    }
    var occ = Z.show(id, cfg);
    setNote(occ, true);
    previewSel.value = id;
    if (scroll && cfg.mode !== 'fixed') window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }

  $('#previewBtn').onclick = function () { preview(previewSel.value, true); };
  $('#stopPreview').onclick = function () { Z.hide(); setNote(null); previewSel.value = ''; };
  $('#resetBtn').onclick = function () { form.reset(); refresh(); };
  $('#copyBtn').onclick = function () {
    var btn = this;
    navigator.clipboard.writeText($('#snippet').textContent).then(function () {
      btn.textContent = 'Copied';
      setTimeout(function () { btn.textContent = 'Copy'; }, 1600);
    });
  };

  /* ---------- Start ---------- */
  var cfg = refresh();
  // Real behaviour first (this also honours ?zeenah=… and ?zeenah-date=…).
  var real = Z.init(cfg);
  if (real) {
    setNote(real, /[?&]zeenah/.test(location.search));
  } else {
    // Nothing today: preview the next big occasion so there is something to see.
    var next = Z.upcoming(1, new Date(), Object.assign({}, cfg, { only: ['ramadan', 'lastTen', 'eidFitr', 'dhulHijjah', 'arafah', 'eidAdha', 'newYear'] }))[0];
    preview(next ? next.id : 'ramadan', false);
  }
})();
