// Shared page parts: data source label, messages, Run button, loading and table sorting.
window.CT = window.CT || {};
(function (CT) {
  const COLORS = { ok: '#10B981', warn: '#F59E0B', critical: '#EF4444', info: '#3B82F6' };

  CT.css = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

  // Fills <span id="ct-source"> in the header. It never says "Live" while sample rows are on screen.
  CT.showSource = function (live, asOf) {
    const el = document.getElementById('ct-source');
    if (!el) return;
    el.textContent = live ? 'Live data' : `Sample data as of ${asOf}`;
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
    if (liveText) { el.textContent = liveText; return; }
    el.innerHTML = `${sampleHtml}<p class="ct-note">Sample text, filled in from the numbers on this page. In a live run Gemini writes it.</p>`;
  };

  // Sorts the rows on screen. Click again to reverse.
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
