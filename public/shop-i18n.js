/* ============================================================
   RegenX x Eric Favre - Langues de la boutique (shop-i18n.js)
   Francais par defaut : les textes francais restent dans les pages.
   Anglais / italien : traductions dans shop-en.json et shop-it.json
   (cle = texte francais exact, valeur = traduction).
   Langue partagee avec le reste du site (localStorage + cookie regenx_lang).
   ============================================================ */
(function (window, document) {
  'use strict';

  var KEY = 'regenx_lang';
  var LANGS = [['fr', 'FR', 'Français'], ['en', 'EN', 'English'], ['it', 'IT', 'Italiano']];
  var root = document.documentElement;
  var dict = {};
  var lang = 'fr';

  try {
    var stored = localStorage.getItem(KEY);
    if (stored === 'en' || stored === 'it') lang = stored;
  } catch (e) {}

  function fill(pattern, value) {
    return (dict[pattern] || pattern).replace('{x}', function () { return value; });
  }

  function price(s) {
    return lang === 'en' ? s.replace(/(\d+),(\d{2})\s€/g, '€$1.$2') : s;
  }

  /* Traduit un texte francais ; renvoie le texte d'origine s'il n'est pas connu */
  function t(text) {
    if (lang === 'fr' || !text) return text;
    var s = String(text).replace(/\s+/g, ' ').trim();
    if (Object.prototype.hasOwnProperty.call(dict, s)) return dict[s];
    var m;
    if ((m = s.match(/^Saveur : (.+)$/))) return fill('Saveur : {x}', t(m[1]));
    if ((m = s.match(/^Mass Gainer : (.+) \+ BCAA : (.+)$/))) return 'Mass Gainer: ' + t(m[1]) + ' + BCAA: ' + t(m[2]);
    if ((m = s.match(/^(.+) \/ unite$/))) return fill('{x} / unite', price(m[1]));
    if ((m = s.match(/^(.+) ajoute au panier$/))) {
      var parts = m[1].match(/^(.+) \((.+)\)$/);
      return fill('{x} ajoute au panier', parts ? t(parts[1]) + ' (' + t(parts[2]) + ')' : t(m[1]));
    }
    return price(s);
  }

  function translateText(node) {
    var raw = node.data;
    var s = raw.replace(/\s+/g, ' ').trim();
    if (!s) return;
    var out = t(s);
    if (out !== s) node.data = raw.match(/^\s*/)[0] + out + raw.match(/\s*$/)[0];
  }

  function translateTree(node) {
    if (node.nodeType === 3) { translateText(node); return; }
    if (node.nodeType !== 1 || /^(SCRIPT|STYLE)$/.test(node.tagName) || node.id === 'rx-lang') return;
    ['alt', 'title', 'aria-label'].forEach(function (a) {
      var v = node.getAttribute(a);
      if (v && t(v) !== v) node.setAttribute(a, t(v));
    });
    for (var c = node.firstChild; c; c = c.nextSibling) translateTree(c);
  }

  function setLang(code) {
    try { localStorage.setItem(KEY, code); } catch (e) {}
    document.cookie = KEY + '=' + code + '; path=/; max-age=31536000; samesite=lax';
    window.location.reload();
  }

  function addSwitcher() {
    if (document.getElementById('rx-lang')) return;
    var current = LANGS.filter(function (l) { return l[0] === lang; })[0];
    var box = document.createElement('div');
    box.id = 'rx-lang';
    box.innerHTML = '<button type="button" class="rx-cur" aria-label="Changer de langue / Change language / Cambia lingua" aria-expanded="false">' + current[1] + '</button>' +
      '<div class="rx-menu" hidden>' + LANGS.map(function (l) {
        return '<button type="button" lang="' + l[0] + '" data-lang="' + l[0] + '"' + (l[0] === lang ? ' class="on"' : '') + '><b>' + l[1] + '</b> ' + l[2] + '</button>';
      }).join('') + '</div>';
    var nav = document.querySelector('.nav-actions');
    if (nav) nav.appendChild(box);
    else { box.className = 'rx-float'; document.body.appendChild(box); }

    var btn = box.querySelector('.rx-cur');
    var menu = box.querySelector('.rx-menu');
    function toggle(open) { menu.hidden = !open; btn.setAttribute('aria-expanded', String(open)); }
    btn.addEventListener('click', function () { toggle(menu.hidden); });
    menu.addEventListener('click', function (e) {
      var b = e.target.closest('[data-lang]');
      if (b) setLang(b.getAttribute('data-lang'));
    });
    document.addEventListener('click', function (e) { if (!box.contains(e.target)) toggle(false); });
  }

  var css = document.createElement('style');
  css.textContent =
    'html.rx-wait body{visibility:hidden}' +
    '#rx-lang{position:relative;flex-shrink:0}#rx-lang.rx-float{position:fixed;top:18px;right:18px;z-index:60}' +
    "#rx-lang button{font-family:'Jost',sans-serif;cursor:pointer}" +
    '#rx-lang .rx-cur{width:42px;height:42px;font-size:.72rem;letter-spacing:1px;color:#e7d3a1;background:none;border:1px solid #c8a85a;border-radius:2px;transition:all .4s ease}' +
    '#rx-lang .rx-cur:hover{background:#c8a85a;color:#0a0a0c}' +
    '#rx-lang .rx-menu{position:absolute;top:calc(100% + 8px);right:0;min-width:140px;background:#111114;border:1px solid rgba(200,168,90,.3);border-radius:3px;overflow:hidden;z-index:70;box-shadow:0 16px 40px rgba(0,0,0,.5)}' +
    '#rx-lang .rx-menu button{display:block;width:100%;text-align:left;padding:11px 16px;background:none;border:none;color:#efece4;font-size:.8rem}' +
    '#rx-lang .rx-menu b{display:inline-block;width:26px;color:#c8a85a;font-weight:500}' +
    '#rx-lang .rx-menu button:hover,#rx-lang .rx-menu .on{background:rgba(200,168,90,.12)}' +
    '#rx-install{position:fixed;right:16px;bottom:16px;z-index:45;display:flex;align-items:center;gap:8px;max-width:calc(100vw - 32px);padding:9px 10px 9px 18px;background:rgba(12,11,9,.95);border:1px solid #c8a85a;border-radius:24px;box-shadow:0 10px 30px rgba(0,0,0,.5)}' +
    "#rx-install button{font-family:'Jost',sans-serif;background:none;border:none;cursor:pointer}" +
    '#rx-install .rx-go{color:#e7d3a1;font-size:.88rem;font-weight:500;text-align:left}' +
    '#rx-install .rx-go strong,#rx-install .rx-go span{display:block}#rx-install .rx-go span{color:#efece4;font-weight:400}' +
    '#rx-install .rx-x{color:#a7a299;font-size:1.2rem;line-height:1;padding:4px 6px}' +
    '@media(max-width:600px){.header{flex-wrap:wrap;gap:14px}.nav-actions{flex-wrap:wrap;gap:10px;margin-left:0}.nav-actions .back-btn,.nav-actions .cart-link{padding:11px 13px;letter-spacing:1.5px}}';
  document.head.appendChild(css);

  window.RegenXShop = { lang: lang, t: t, setLang: setLang };

  function onReady(fn) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn);
    else fn();
  }

  /* ---------- Bouton « Installer l'application » (boutique et fiches produits) ----------
     Meme fonctionnement et meme memoire que le bouton du reste du site (InstallAppButton). */
  var INSTALL = {
    fr: { btn: 'Installer l’application', title: 'Installer RegenX sur ton iPhone', step: 'Appuie sur Partager puis « Sur l’écran d’accueil ».', close: 'Fermer' },
    en: { btn: 'Install the app', title: 'Install RegenX on your iPhone', step: 'Tap Share, then “Add to Home Screen”.', close: 'Close' },
    it: { btn: 'Installa l’app', title: 'Installa RegenX sul tuo iPhone', step: 'Tocca Condividi, poi «Aggiungi alla schermata Home».', close: 'Chiudi' }
  }[lang];
  var DISMISS_KEY = 'regenx_install_dismissed';

  function setupInstall() {
    if (!/^\/(boutique\.html$|produits\/)/.test(window.location.pathname)) return;
    try {
      if (window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true) return;
      if (localStorage.getItem(DISMISS_KEY) === '1') return;
    } catch (e) {}

    // La page doit declarer l'application pour etre installable
    onReady(function () {
      if (document.querySelector('link[rel="manifest"]')) return;
      var manifest = document.createElement('link');
      manifest.rel = 'manifest';
      manifest.href = '/manifest.json';
      document.head.appendChild(manifest);
    });

    var deferred = null;
    function remove() {
      var el = document.getElementById('rx-install');
      if (el) el.remove();
    }
    function showButton(onClick) {
      onReady(function () {
        if (document.getElementById('rx-install')) return;
        var box = document.createElement('div');
        box.id = 'rx-install';
        box.setAttribute('role', 'region');
        box.setAttribute('aria-label', INSTALL.btn);
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'rx-go';
        btn.textContent = INSTALL.btn;
        btn.addEventListener('click', function () { onClick(btn); });
        var close = document.createElement('button');
        close.type = 'button';
        close.className = 'rx-x';
        close.setAttribute('aria-label', INSTALL.close);
        close.textContent = '×';
        close.addEventListener('click', function () {
          try { localStorage.setItem(DISMISS_KEY, '1'); } catch (e) {}
          remove();
        });
        box.appendChild(btn);
        box.appendChild(close);
        document.body.appendChild(box);
      });
    }

    // Android, Chrome, Edge : le navigateur propose l'installation
    window.addEventListener('beforeinstallprompt', function (e) {
      e.preventDefault();
      deferred = e;
      showButton(function () {
        if (!deferred) return;
        deferred.prompt();
        deferred = null;
        remove();
      });
    });
    window.addEventListener('appinstalled', remove);

    // iPhone (Safari) : pas d'installation en un clic, on affiche la marche a suivre
    var ua = navigator.userAgent || '';
    if (/iphone|ipad|ipod/i.test(ua) && !/crios|fxios|edgios/i.test(ua)) {
      onReady(function () {
        var icon = document.querySelector('link[rel="apple-touch-icon"]') || document.createElement('link');
        icon.rel = 'apple-touch-icon';
        icon.href = '/icons/180';
        document.head.appendChild(icon);
      });
      showButton(function (btn) {
        if (btn.querySelector('strong')) { btn.textContent = INSTALL.btn; return; }
        btn.textContent = '';
        var title = document.createElement('strong');
        title.textContent = INSTALL.title;
        var step = document.createElement('span');
        step.textContent = INSTALL.step;
        btn.appendChild(title);
        btn.appendChild(step);
      });
    }
  }

  onReady(addSwitcher);
  setupInstall();
  if (lang === 'fr') return;

  root.lang = lang;
  root.classList.add('rx-wait');
  function show() { root.classList.remove('rx-wait'); }
  setTimeout(show, 2500); // securite : la page s'affiche toujours

  fetch('/shop-' + lang + '.json')
    .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then(function (data) {
      dict = data;
      onReady(function () {
        translateTree(root);
        new MutationObserver(function (list) {
          list.forEach(function (m) { m.addedNodes.forEach(translateTree); });
        }).observe(document.body, { childList: true, subtree: true });
        show();
      });
    })
    .catch(function (e) { console.error('Traduction indisponible', e); show(); });
})(window, document);
