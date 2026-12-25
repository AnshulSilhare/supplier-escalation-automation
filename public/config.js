// Central Configuration for Control Tower n8n API endpoints
// Automatically detects environment: localhost vs deployed Render service
const N8N_PRODUCTION_URL = 'https://n8n-control-tower-anshul.onrender.com';

const N8N_BASE_URL = (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
    ? 'http://localhost:5678'
    : N8N_PRODUCTION_URL;

/**
 * Builds a full webhook URL with automatic cache-busting
 * @param {string} endpoint - e.g. "webhook/scorecard-data"
 */
function getWebhookUrl(endpoint) {
    const clean = endpoint.startsWith('/') ? endpoint.slice(1) : endpoint;
    const sep = clean.includes('?') ? '&' : '?';
    return `${N8N_BASE_URL}/${clean}${sep}t=${Date.now()}`;
}

// If the icon or chart library is blocked (some office networks do this), the page still shows its numbers.
window.lucide = window.lucide || { createIcons() {} };
window.Chart = window.Chart || class { static defaults = {}; destroy() {} };

window.N8N_BASE_URL = N8N_BASE_URL;
window.getWebhookUrl = getWebhookUrl;

// ---- Token for Run and Approve ------------------------------------------------
// Only used with live data. The person types the token. It stays in this tab's memory:
// it is never in the code, the page address or the browser storage.
(function () {
    let token = '';
    window.ctForgetToken = function () { token = ''; };
    window.ctAskToken = function () {
        if (token) return Promise.resolve(token);
        return new Promise((resolve) => {
            const d = document.createElement('dialog');
            d.id = 'ct-token';
            d.style.cssText = 'margin:auto;border:1px solid var(--line,#4b5563);border-radius:16px;padding:20px;width:min(360px,90vw);background:var(--surface,#111827);color:var(--ink,#f9fafb);font:14px/1.5 "Google Sans",system-ui,sans-serif;';
            d.innerHTML = '<form method="dialog"><label for="ct-token-input" style="font-weight:600;">Approval token</label>' +
                '<p style="margin:4px 0 12px;color:var(--muted,#d1d5db);">Only the owner of this project can run workflows or approve emails.</p>' +
                '<input id="ct-token-input" type="password" autocomplete="off" style="width:100%;box-sizing:border-box;padding:10px;border-radius:8px;border:1px solid var(--muted,#6b7280);background:transparent;color:inherit;font:inherit;">' +
                '<div style="display:flex;justify-content:flex-end;gap:8px;margin-top:14px;">' +
                '<button type="button" id="ct-token-cancel" style="padding:8px 14px;border-radius:8px;border:1px solid var(--muted,#6b7280);background:none;color:inherit;font:inherit;cursor:pointer;">Cancel</button>' +
                '<button value="ok" style="padding:8px 14px;border-radius:8px;border:0;background:#2450b2;color:#fff;font:inherit;font-weight:600;cursor:pointer;">Continue</button></div></form>';
            document.body.appendChild(d);
            d.querySelector('#ct-token-cancel').onclick = () => d.close('');
            d.addEventListener('close', () => {
                token = d.returnValue === 'ok' ? d.querySelector('input').value.trim() : '';
                d.remove();
                resolve(token);
            });
            d.showModal();
        });
    };
})();

// ---- Honest demo-data banner -------------------------------------------------
// Pages ship with embedded sample data used when the n8n backend is unreachable.
// This wrapper detects failed calls to the backend (network error, timeout, or
// non-2xx) and shows a banner so sample data is never mistaken for live data.
(function () {
    const GET_TIMEOUT_MS = 15000; // free-tier Render can be asleep; don't hang the UI
    const nativeFetch = window.fetch.bind(window);
    window.CT_DEMO_MODE = false;

    function showBanner() {
        window.CT_DEMO_MODE = true;
        const mount = () => {
            if (document.getElementById('ct-demo-banner') || !document.body) return;
            const b = document.createElement('div');
            b.id = 'ct-demo-banner';
            b.setAttribute('role', 'status');
            b.style.cssText = 'position:sticky;top:0;z-index:40;background:var(--banner,#ffe6ad);color:var(--banner-ink,#3f2a00);' +
                "padding:6px 16px;font:500 14px/20px 'Google Sans',system-ui,'Segoe UI',sans-serif;text-align:center;text-wrap:balance;";
            b.textContent = 'Sample data, not live. Run, Approve and Decline send nothing.';
            document.body.insertBefore(b, document.body.firstChild);
        };
        if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
    }
    window.ctShowDemoBanner = showBanner;
    window.ctHideDemoBanner = function () {
        window.CT_DEMO_MODE = false;
        const b = document.getElementById('ct-demo-banner');
        if (b) b.remove();
    };

    window.fetch = function (input, init) {
        const url = typeof input === 'string' ? input : (input && input.url) || '';
        if (!url.startsWith(N8N_BASE_URL)) return nativeFetch(input, init);

        const method = ((init && init.method) || 'GET').toUpperCase();
        let opts = init;
        let timer;
        if (method === 'GET' && !(init && init.signal)) {
            const ctrl = new AbortController();
            timer = setTimeout(() => ctrl.abort(), GET_TIMEOUT_MS);
            opts = Object.assign({}, init, { signal: ctrl.signal });
        }
        return nativeFetch(input, opts).then(
            (res) => {
                clearTimeout(timer);
                if (method !== 'GET') return res;   // a refused Run or Approve does not turn live data into sample data
                if (!res.ok) { showBanner(); return res; }
                // A 200 with an empty body ('', {}, []) means the workflow ran but returned
                // no data. Treat as unavailable so the page falls back to its sample data.
                return res.clone().text().then((t) => {
                    const v = t.trim();
                    if (v === '' || v === '{}' || v === '[]' || v === 'null') {
                        showBanner();
                        throw new Error('n8n returned an empty response');
                    }
                    return res;
                });
            },
            (err) => { clearTimeout(timer); if (method === 'GET') showBanner(); throw err; }
        );
    };
})();
