/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

/*
 * Multiport Consent — a tiny, portable cookie/analytics consent banner.
 *
 * Embed on any site with:
 *
 *   <script src="https://multiportllc.com/consent.js" defer
 *     data-analytics-src="https://umami-pi-lime.vercel.app/script.js"
 *     data-analytics-website-id="YOUR-WEBSITE-ID"
 *     data-privacy-url="/privacy.html"></script>
 *
 * Only data-analytics-src and data-analytics-website-id are required to
 * actually gate an analytics script; data-privacy-url is optional and
 * defaults to linking Multiport's own privacy policy.
 */
(function () {
  var thisScript = document.currentScript;
  if (!thisScript) return;

  var config = {
    analyticsSrc: thisScript.getAttribute('data-analytics-src'),
    websiteId: thisScript.getAttribute('data-analytics-website-id'),
    privacyUrl: thisScript.getAttribute('data-privacy-url') || 'https://multiportllc.com/privacy.html',
  };

  var STORAGE_KEY = 'mp-consent';

  function readConsent() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function writeConsent(analytics) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ analytics: analytics, ts: Date.now() }));
    } catch (e) {
      /* storage blocked (private browsing, etc.) — consent just won't persist */
    }
  }

  function loadAnalytics() {
    if (!config.analyticsSrc || !config.websiteId) return;
    if (document.querySelector('script[data-mp-analytics]')) return;
    var s = document.createElement('script');
    s.src = config.analyticsSrc;
    s.defer = true;
    s.setAttribute('data-website-id', config.websiteId);
    s.setAttribute('data-mp-analytics', 'true');
    document.head.appendChild(s);
  }

  function injectStyles() {
    if (document.getElementById('mp-consent-styles')) return;
    var style = document.createElement('style');
    style.id = 'mp-consent-styles';
    style.textContent =
      '.mp-consent{position:fixed;left:50%;bottom:20px;transform:translateX(-50%);' +
      'width:calc(100% - 40px);max-width:460px;background:#0f172a;color:#fff;' +
      'border-radius:18px;padding:22px 24px;box-shadow:0 24px 60px rgba(0,0,0,0.35);' +
      'font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,system-ui,sans-serif;' +
      'z-index:2147483000;box-sizing:border-box;}' +
      '.mp-consent *{box-sizing:border-box;}' +
      '.mp-consent h2{margin:0 0 8px;font-size:16px;font-weight:700;letter-spacing:-0.01em;}' +
      '.mp-consent p{margin:0 0 16px;font-size:13px;line-height:1.5;color:rgba(255,255,255,0.7);}' +
      '.mp-consent-row{display:flex;align-items:flex-start;justify-content:space-between;' +
      'gap:12px;padding:10px 0;border-top:1px solid rgba(255,255,255,0.1);}' +
      '.mp-consent-row-text strong{display:block;font-size:13px;font-weight:600;}' +
      '.mp-consent-row-text span{display:block;font-size:12px;color:rgba(255,255,255,0.55);margin-top:2px;}' +
      '.mp-consent-switch{position:relative;flex-shrink:0;width:38px;height:22px;margin-top:2px;}' +
      '.mp-consent-switch input{position:absolute;inset:0;margin:0;opacity:0;cursor:pointer;}' +
      '.mp-consent-switch input:disabled{cursor:not-allowed;}' +
      '.mp-consent-track{position:absolute;inset:0;background:rgba(255,255,255,0.18);' +
      'border-radius:999px;transition:background 0.15s ease;}' +
      '.mp-consent-switch input:checked + .mp-consent-track{background:#00c896;}' +
      '.mp-consent-switch input:disabled + .mp-consent-track{background:rgba(0,200,150,0.5);}' +
      '.mp-consent-thumb{position:absolute;top:2px;left:2px;width:18px;height:18px;' +
      'background:#fff;border-radius:50%;transition:transform 0.15s ease;pointer-events:none;}' +
      '.mp-consent-switch input:checked ~ .mp-consent-thumb{transform:translateX(16px);}' +
      '.mp-consent-actions{display:flex;gap:10px;margin-top:18px;}' +
      '.mp-consent-btn{flex:1;border:none;border-radius:10px;padding:10px 14px;font-size:13px;' +
      'font-weight:600;cursor:pointer;font-family:inherit;}' +
      '.mp-consent-btn-primary{background:linear-gradient(135deg,#0071e3,#00c896);color:#fff;}' +
      '.mp-consent-btn-secondary{background:rgba(255,255,255,0.1);color:#fff;}' +
      '.mp-consent-footer{display:flex;align-items:center;justify-content:space-between;' +
      'gap:10px;margin-top:16px;padding-top:14px;border-top:1px solid rgba(255,255,255,0.1);}' +
      '.mp-consent-brand{display:flex;align-items:center;gap:6px;font-size:11px;' +
      'color:rgba(255,255,255,0.5);text-decoration:none;}' +
      '.mp-consent-brand img{width:14px;height:14px;display:block;}' +
      '.mp-consent-brand:hover{color:rgba(255,255,255,0.8);}' +
      '.mp-consent-privacy{font-size:11px;color:rgba(255,255,255,0.5);text-decoration:underline;}' +
      '.mp-consent-privacy:hover{color:rgba(255,255,255,0.8);}' +
      '@media (max-width:480px){.mp-consent{bottom:0;left:0;transform:none;width:100%;' +
      'max-width:none;border-radius:18px 18px 0 0;}}';
    document.head.appendChild(style);
  }

  function buildBanner() {
    var saved = readConsent();
    var analyticsDefault = saved ? saved.analytics : false;

    var el = document.createElement('div');
    el.className = 'mp-consent';
    el.setAttribute('role', 'region');
    el.setAttribute('aria-label', 'Cookie and analytics preferences');
    el.innerHTML =
      '<h2>Your privacy choices</h2>' +
      '<p>We keep this simple: one cookie-free analytics toggle, nothing hidden.</p>' +
      '<div class="mp-consent-row">' +
      '<div class="mp-consent-row-text"><strong>Necessary</strong>' +
      '<span>Required for the site to work. This site sets none right now.</span></div>' +
      '<label class="mp-consent-switch">' +
      '<input type="checkbox" checked disabled>' +
      '<span class="mp-consent-track"></span><span class="mp-consent-thumb"></span>' +
      '</label></div>' +
      '<div class="mp-consent-row">' +
      '<div class="mp-consent-row-text"><strong>Analytics</strong>' +
      '<span>Cookie-free, anonymous page-view counts. Optional.</span></div>' +
      '<label class="mp-consent-switch">' +
      '<input type="checkbox" class="mp-consent-analytics-toggle"' + (analyticsDefault ? ' checked' : '') + '>' +
      '<span class="mp-consent-track"></span><span class="mp-consent-thumb"></span>' +
      '</label></div>' +
      '<div class="mp-consent-actions">' +
      '<button type="button" class="mp-consent-btn mp-consent-btn-secondary" data-mp-action="necessary">Necessary only</button>' +
      '<button type="button" class="mp-consent-btn mp-consent-btn-primary" data-mp-action="accept">Accept all</button>' +
      '</div>' +
      '<div class="mp-consent-footer">' +
      '<a class="mp-consent-brand" href="https://multiportllc.com" target="_blank" rel="noopener noreferrer">' +
      '<img src="https://multiportllc.com/icon.svg" alt=""> Powered by Multiport</a>' +
      '<a class="mp-consent-privacy" href="' + config.privacyUrl + '" target="_blank" rel="noopener noreferrer">Privacy policy</a>' +
      '</div>';

    document.body.appendChild(el);

    var analyticsToggle = el.querySelector('.mp-consent-analytics-toggle');

    function close(analytics) {
      writeConsent(analytics);
      if (analytics) loadAnalytics();
      el.remove();
    }

    el.querySelector('[data-mp-action="accept"]').addEventListener('click', function () {
      close(true);
    });
    el.querySelector('[data-mp-action="necessary"]').addEventListener('click', function () {
      close(false);
    });
    analyticsToggle.addEventListener('keydown', function (event) {
      if (event.key === 'Enter') event.preventDefault();
    });

    return el;
  }

  function open() {
    var existing = document.querySelector('.mp-consent');
    if (existing) return existing;
    injectStyles();
    return buildBanner();
  }

  window.MultiportConsent = {
    open: open,
    getConsent: readConsent,
  };

  document.querySelectorAll('[data-mp-open-consent]').forEach(function (el) {
    el.addEventListener('click', function (event) {
      event.preventDefault();
      open();
    });
  });

  var consent = readConsent();
  if (consent && consent.analytics) {
    loadAnalytics();
  } else if (!consent) {
    injectStyles();
    buildBanner();
  }
})();
