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
            b.style.cssText = 'position:sticky;top:0;z-index:99999;background:#7c4a03;color:#fff8e1;' +
                'padding:8px 14px;font:600 13px/1.4 system-ui,sans-serif;text-align:center;' +
                'border-bottom:1px solid #f5b942;';
            b.textContent = 'SAMPLE DATA: the figures on this page are sample data, not live. Buttons such as Run and Approve do not send or start anything.';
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
                if (!res.ok) { showBanner(); return res; }
                if (method !== 'GET') return res;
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
            (err) => { clearTimeout(timer); showBanner(); throw err; }
        );
    };
})();
