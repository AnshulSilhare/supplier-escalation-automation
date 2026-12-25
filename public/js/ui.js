// Shared page parts: theme, navigation, status marks, data source label, messages, Run button, loading and table sorting.
window.CT = window.CT || {};
(function (CT) {
  const COLORS = { ok: '#10B981', warn: '#F59E0B', critical: '#EF4444', info: '#3B82F6' };

  // ── Theme. Light for a new visitor, otherwise what the visitor chose last time ──
  const root = document.documentElement;
  const savedTheme = () => { try { return localStorage.getItem('sc-theme'); } catch (_) { return null; } };
  root.dataset.theme = savedTheme() || 'light';
  CT.toggleTheme = function () {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('sc-theme', root.dataset.theme); } catch (_) { /* the choice lasts for this page only */ }
    document.dispatchEvent(new Event('ct-theme'));   // pages with charts redraw on this
  };

  // ── Icons, drawn here so they show even when outside libraries are blocked ──
  const ICONS = {
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2m0 14v2M3 12h2m14 0h2M5.6 5.6 7 7m10 10 1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4"/>',
    moon: '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5Z"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
    arrow: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
  };
  CT.icon = (name) => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name]}</svg>`;

  // ── Navigation, the same on every page. Call it first inside <body> ──
  const PAGES = [['index', 'Overview'], ['escalation', 'Escalations'], ['digest', 'Daily digest'], ['scorecard', 'Scorecard'], ['quality', 'Quality'],
    ['contracts', 'Contracts'], ['freight', 'Freight'], ['fulfillment', 'Fulfillment'], ['spend', 'Spend']];
  const MARK = [0, 1, 2, 3, 4, 5].map((i) => `<rect x="${i % 2 ? 11 : 3}" y="${1 + (i >> 1) * 6.5}" width="6" height="5" rx="1.5" fill="${i ? 'var(--bar)' : 'var(--accent)'}"/>`).join('');
  CT.nav = function (current) {
    document.body.insertAdjacentHTML('afterbegin', `<a class="skip" href="#main">Skip to the content</a>
      <nav class="nav" aria-label="Dashboards"><div class="wrap">
        <a class="brand" href="index.html"><svg viewBox="0 0 20 20" aria-hidden="true">${MARK}</svg>Control Tower</a>
        <div class="links" id="ct-links">${PAGES.map(([p, name]) => `<a href="${p}.html"${p === current ? ' aria-current="page"' : ''}>${name}</a>`).join('')}</div>
        <button class="icon-btn" id="ct-theme" type="button"></button>
        <button class="icon-btn" id="ct-menu" type="button" aria-expanded="false" aria-controls="ct-links">${CT.icon('menu')}Menu</button>
      </div></nav>`);
    const theme = document.getElementById('ct-theme'), menu = document.getElementById('ct-menu'), nav = document.querySelector('.nav');
    const label = () => {
      const dark = root.dataset.theme === 'dark', text = `Switch to the ${dark ? 'light' : 'dark'} theme`;
      theme.innerHTML = CT.icon(dark ? 'sun' : 'moon'); theme.title = text; theme.setAttribute('aria-label', text);
    };
    label();
    theme.onclick = () => { CT.toggleTheme(); label(); };
    const open = (yes) => { nav.classList.toggle('open', yes); menu.setAttribute('aria-expanded', yes); };
    menu.onclick = () => open(!nav.classList.contains('open'));
    nav.addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.classList.contains('open')) { open(false); menu.focus(); } });
  };

  // ── Words and marks for one purchase order, used by the overview and the escalations page ──
  CT.date = function (d) {
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(d || '');
    return m ? `${+m[3]} ${'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')[m[2] - 1]} ${m[1]}` : String(d || 'Not given');
  };
  CT.st = (tone, text) => `<span class="st ${tone}">${text}</span>`;
  const STATE = { PENDING: ['wait', 'Waiting for approval'], APPROVED: ['good', 'Approved'], DECLINED: ['act hollow', 'Declined'], '': ['good hollow', 'Passed'] };
  CT.orderState = (po, short) => { const [tone, text] = STATE[CT.approvalState(po)]; return CT.st(tone, short ? text.split(' ')[0] : text); };
  const CHECKS = ['overdue', 'asn', 'runway', 'otd', 'fill', 'critical'];
  CT.six = (po) => `<span class="six" aria-hidden="true">${CHECKS.map((k) => `<i${po._criteria[k] ? ' class="x"' : ''}></i>`).join('')}</span>`;
  CT.daysLate = (po, asOf) => -CT.daysUntil(po.Expected_Date, asOf);
  CT.stock = (po) => (po._runway === null ? 'Not given' : `${po._runway.toFixed(1)} days`);

  CT.plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

  // ── All dashboards at once, for the overview and the digest. The numbers come from metrics.js ──
  const PARTS = ['escalation', 'freight', 'quality', 'contracts', 'spend', 'scorecard', 'fulfillment'];
  CT.hasAll = (d) => PARTS.every((k) => d[k]);
  CT.overview = function (d, asOf) {
    const pos = d.escalation.tracker.map((p) => CT.evaluatePO({ ...p }, asOf));
    const e = CT.escalation(pos, d.escalation.unitCosts), f = CT.freight(d.freight.shipments), q = CT.quality(d.quality.incidents), c = CT.contracts(d.contracts.rows, asOf);
    const s = CT.spend(d.spend), sc = CT.scorecard(d.scorecard.suppliers), o = CT.fulfillment(d.fulfillment);
    const slow = [...f.carriers].sort((a, b) => b.delayed - a.delayed)[0], { plural } = CT;
    // level: 2 = act now, 1 = watch, 0 = on track. text is a full sentence, short is one figure
    const board = [
      { page: 'escalation', name: 'Escalations', level: e.escalated ? 2 : 0, short: `${e.escalated} of ${e.total} orders escalated`,
        text: `${e.escalated} of ${e.total} orders escalated, ${e.pending} waiting for approval` },
      { page: 'freight', name: 'Freight', level: f.delayed ? 2 : 0, short: `${f.delayed} delayed ${f.delayed === 1 ? 'shipment' : 'shipments'}`,
        text: f.delayed ? `${f.delayed} of ${f.total} shipments delayed, ${slow.delayed} of them with ${slow.carrier}` : 'No shipment is delayed' },
      { page: 'quality', name: 'Quality', level: q.flagged.length ? 2 : 0, short: `${plural(q.flagged.length, 'supplier', 'suppliers')} above ${q.limit}% rejects`,
        text: `${plural(q.open, 'open case', 'open cases')}${q.flagged.map((x) => `. ${x.name} has a ${x.rate}% reject rate, the limit is ${q.limit}%`).join('')}` },
      { page: 'contracts', name: 'Contracts', level: c.expiring30 ? 2 : c.soon.length ? 1 : 0, short: `${c.soon.length} ending within 60 days`,
        text: c.soon.length ? `${plural(c.soon.length, 'contract expires', 'contracts expire')} within 60 days, the first in ${plural(c.soon[0].days, 'day', 'days')}` : 'No contract expires within 60 days' },
      { page: 'scorecard', name: 'Scorecard', level: sc.atRisk.length ? 1 : 0, short: `${plural(sc.atRisk.length, 'supplier', 'suppliers')} at grade C or D`,
        text: sc.atRisk.length ? `${sc.atRisk.length} of ${sc.total} suppliers at grade C or D: ${sc.atRisk.map((x) => x.name).join(', ')}` : 'No supplier at grade C or D' },
      { page: 'spend', name: 'Spend', level: s.variance > 0 ? 1 : 0, short: `${s.used}% of the budget used`,
        text: `${s.used}% of the budget used${s.variance > 0 ? `, ${CT.lakhs(s.variance)} over` : ''}` },
      { page: 'fulfillment', name: 'Fulfillment', level: o.perfectRate >= 90 ? 0 : 1, short: `${o.perfectRate}% perfect order rate`,
        text: `${o.perfectRate}% perfect order rate, ${plural(o.pendingDispatch, 'order', 'orders')} not yet shipped` },
    ].sort((a, b) => b.level - a.level);
    return { pos, e, f, q, c, s, sc, o, slow, board };
  };
  const LEVEL = [['good', 'On track'], ['wait', 'Watch'], ['act', 'Act now']];
  CT.board = (rows, words) => rows.map((r) => `<li><a href="${r.page}.html"><b>${r.name}</b>${CT.st(...LEVEL[r.level])}<span>${CT.esc(r[words])}</span>${CT.icon('arrow')}</a></li>`).join('');

  // ── Ranked bars drawn with CSS, so they need no chart library ──
  // rows: { name, value, text, end, tone: '' | 'mid' | 'low', tag, attrs }. limits: [[value, label], ...]
  CT.rank = (rows, max, limits) => `<ol class="rank"><li class="axis" aria-hidden="true"><span>${limits.map(([at, label]) => `<em style="--at:${at / max}">${label}</em>`).join('')}</span></li>${rows.map((r) => {
    const tag = r.tag || 'div';
    return `<li><${tag} class="r ${r.tone || ''}" ${r.attrs || ''}><b>${CT.esc(r.name)}</b><span class="track" aria-hidden="true"><i style="--v:${(r.value || 0) / max}"></i></span><span class="n">${r.text}</span><span class="end">${r.end}</span></${tag}></li>`;
  }).join('')}</ol>`;

  // ── One pop-up for details. The browser keeps the focus inside, Escape closes it and the focus goes back ──
  CT.popup = function (title, sub, html) {
    let d = document.getElementById('ct-pop');
    if (!d) {
      d = document.createElement('dialog');
      d.id = 'ct-pop'; d.className = 'pop'; d.setAttribute('aria-labelledby', 'ct-pop-title');
      d.addEventListener('click', (ev) => { if (ev.target === d || ev.target.closest('[data-close]')) d.close(); });
      document.body.appendChild(d);
    }
    d.innerHTML = `<div class="pop-head"><div><h2 id="ct-pop-title">${CT.esc(title)}</h2><p class="small muted">${CT.esc(sub)}</p></div>
      <button class="icon-btn" type="button" data-close aria-label="Close">${CT.icon('close')}</button></div><div class="pop-body">${html}</div>`;
    d.showModal();
  };

  CT.css = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

  // Fills <span id="ct-source"> in the header. It never says "Live" while sample rows are on screen.
  CT.showSource = function (live, asOf) {
    const el = document.getElementById('ct-source');
    if (!el) return;
    el.textContent = live ? 'Live data' : `Sample data as of ${CT.date(asOf)}`;
    el.dataset.live = live ? 'yes' : 'no';
  };

  CT.toast = function (message, tone = 'info') {
    let box = document.getElementById('ct-toasts');
    if (!box) {
      box = document.createElement('div');
      box.id = 'ct-toasts';
      box.setAttribute('role', 'status');
      document.body.appendChild(box);
    }
    const t = document.createElement('div');
    t.className = 'ct-toast';
    t.style.borderLeftColor = COLORS[tone] || COLORS.info;
    t.textContent = message;
    box.appendChild(t);
    setTimeout(() => t.remove(), 5000);
  };

  // Shows sample data at once, then replaces it if the backend sends the rows this page needs.
  // show(live) draws the page: live is the reply, or null for sample data. Resolves to true when live.
  let mode = '';   // '' = nothing drawn yet, then 'sample' or 'live'
  function showSample(show) {
    if (mode === 'sample') return;
    mode = 'sample';
    window.ctShowDemoBanner();
    show(null);
  }
  CT.load = async function (endpoint, isUsable, show) {
    if (!mode) showSample(show);
    let data;
    try {
      const res = await fetch(getWebhookUrl(`webhook/${endpoint}`));
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const raw = await res.json();
      data = Array.isArray(raw) && raw.length === 1 ? (raw[0].json || raw[0]) : raw;
      if (!isUsable(data)) throw new Error('reply does not have the rows this page needs');
    } catch (e) {
      console.warn(`${endpoint}: showing sample data (${e.message})`);
      showSample(show);
      return false;
    }
    mode = 'live';
    window.ctHideDemoBanner();
    show(data);
    return true;
  };

  // Run button. On sample data it does not contact the backend at all.
  CT.run = async function (btn, endpoint, after) {
    if (mode !== 'live') {
      CT.toast('Nothing was run. This page shows sample data.', 'warn');
      return;
    }
    const token = await ctAskToken();
    if (!token) { CT.toast('Nothing was run. A token is needed.', 'warn'); return; }
    btn.disabled = true;
    try {
      const res = await fetch(getWebhookUrl(`webhook/${endpoint}`), { method: 'POST', headers: { 'X-Run-Token': token } });
      if (res.status === 401 || res.status === 403) {
        ctForgetToken();
        CT.toast('Wrong token. Nothing was run.', 'warn');
        return;
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      CT.toast('Workflow finished. Refreshing the data.', 'ok');
      setTimeout(after, 2000);
    } catch (e) {
      CT.toast('The backend did not accept the request. Nothing was run.', 'warn');
    } finally {
      btn.disabled = false;
    }
  };

  // Written summary. Live text comes from the workflow, sample text is built from the page's own numbers.
  CT.summary = function (el, liveText, sampleHtml) {
    el.style.whiteSpace = liveText ? 'pre-line' : '';
    if (liveText) { el.textContent = liveText; return; }
    el.innerHTML = `${sampleHtml}<p class="ct-note">Sample text, filled in from the numbers on this page. In a live run Gemini writes it.</p>`;
  };

  // Makes the headers marked with data-s sortable by mouse and keyboard, and sorts by one of them now.
  // A cell with data-v is sorted by that value instead of its text. Call it again after the rows are redrawn.
  CT.sortable = function (table, col, dir = 'ascending') {
    const heads = [...table.tHead.rows[0].cells];
    const sort = (to, how) => {
      heads.forEach((th, i) => { if (i === to) th.setAttribute('aria-sort', how); else th.removeAttribute('aria-sort'); });
      const value = (tr) => tr.cells[to].dataset.v ?? tr.cells[to].textContent.trim();
      const rows = [...table.tBodies[0].rows], numbers = rows.every((tr) => value(tr) !== '' && !isNaN(value(tr)));
      rows.sort((a, b) => (numbers ? value(a) - value(b) : value(a).localeCompare(value(b))) * (how === 'ascending' ? 1 : -1))
        .forEach((tr) => table.tBodies[0].appendChild(tr));
    };
    heads.forEach((th, i) => {
      if (!('s' in th.dataset) || th.querySelector('button')) return;
      th.innerHTML = `<button class="sort" type="button">${th.innerHTML}</button>`;
      th.firstChild.onclick = () => sort(i, th.getAttribute('aria-sort') === 'ascending' ? 'descending' : 'ascending');
    });
    const now = heads.findIndex((th) => th.hasAttribute('aria-sort'));
    if (now >= 0) sort(now, heads[now].getAttribute('aria-sort')); else sort(col, dir);
  };

  // Sorts the rows on screen. Click again to reverse. Used by the pages that are not redesigned yet.
  CT.sortTable = function (tbodyId, col) {
    const body = document.getElementById(tbodyId);
    const asc = !(body.dataset.col === String(col) && body.dataset.dir === 'asc');
    body.dataset.col = col; body.dataset.dir = asc ? 'asc' : 'desc';
    const value = (tr) => tr.cells[col].textContent.trim();
    const number = (s) => (/^[+\-₹]*[\d.]+[%L]?$/.test(s) ? parseFloat(s.replace(/[₹%L]/g, '')) : null);
    [...body.rows].sort((a, b) => {
      const x = value(a), y = value(b), nx = number(x), ny = number(y);
      const d = nx !== null && ny !== null ? nx - ny : x.localeCompare(y);
      return asc ? d : -d;
    }).forEach((tr) => body.appendChild(tr));
  };
})(window.CT);
