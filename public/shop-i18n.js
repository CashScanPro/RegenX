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
    '@media(max-width:600px){.header{flex-wrap:wrap;gap:14px}.nav-actions{flex-wrap:wrap;gap:10px;margin-left:0}.nav-actions .back-btn,.nav-actions .cart-link{padding:11px 13px;letter-spacing:1.5px}}';
  document.head.appendChild(css);

  window.RegenXShop = { lang: lang, t: t, setLang: setLang };

  function onReady(fn) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn);
    else fn();
  }

  onReady(addSwitcher);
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
