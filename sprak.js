// Språken: svenska, engelska, franska, spanska och italienska.
// Samma fil ligger i ua, pm och (inbakad) salt. Valet sparas i webbläsaren och gäller alla tre spelen.
//
//   Txt('Svensk text med {0} och {1}', a, b)   ger texten på det valda språket. Svenskan är nyckeln, och den står kvar i koden.
//   Sprak.texter([[sv, en, fr, es, it], …])  lägger in översättningar. Tabellerna ligger i sprak_*.js.
//   Sprak.sida(element)                      översätter text, aria-label, title och placeholder i färdig HTML.
//   Sprak.flaggor()                          ger raden med flaggor till startskärmen.
//
// HTML i nyckeln går bra: då slås texten mellan taggarna upp bit för bit, om inte hela strängen finns i tabellen.
// Ny text i spelet: skriv Txt('…') i koden och lägg en rad i tabellen. Saknas raden visas svenskan, och namnet hamnar i Sprak.saknas.
(function () {
    var KODER = ['sv', 'en', 'fr', 'es', 'it'], NAMN = ['Svenska', 'English', 'Français', 'Español', 'Italiano'], NYCKEL = 'spel_sprak';
    var D = new Map(), klippt = new Map(), saknas = new Set();

    function spara(k) { try { localStorage.setItem(NYCKEL, k); } catch (e) {} }
    function valj() {
        var q = /[?&]lang=([a-z]{2})\b/.exec(location.search), k = q && q[1];
        if (KODER.indexOf(k) >= 0) { spara(k); return k; }
        try { k = localStorage.getItem(NYCKEL); } catch (e) {}
        if (KODER.indexOf(k) >= 0) return k;
        // Första besöket: telefonens egna språk. Finns svenska med någonstans blir det svenska. Annat än de fem blir engelska.
        var l = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || 'sv']).map(function (x) { return String(x).slice(0, 2).toLowerCase(); });
        if (l.some(function (x) { return x === 'sv' || x === 'nb' || x === 'no' || x === 'nn' || x === 'da'; })) return 'sv';
        for (var i = 0; i < l.length; i++) if (KODER.indexOf(l[i]) >= 0) return l[i];
        return 'en';
    }
    var kod = valj(), nr = KODER.indexOf(kod);
    document.documentElement.lang = kod;

    function sla(s) {
        var r = D.get(s);
        if (r === undefined && /[A-Za-zÅÄÖåäö]{2}/.test(s.replace(/\{\d+\}|&[a-z]+;/g, ''))) saknas.add(s);
        return r;
    }
    // En textbit utan taggar. Mellanslag runt om behålls.
    function bit(s) {
        var m = /^(\s*)([\s\S]*?)(\s*)$/.exec(s), r = m[2] && sla(m[2]);
        return r === undefined || !m[2] ? s : m[1] + r + m[3];
    }
    function oversatt(s) {
        if (!nr || !s) return s;
        var r = klippt.get(s); if (r !== undefined) return r;
        r = D.get(s);
        if (r === undefined) {
            if (/<[a-z/!]/i.test(s)) r = s.split(/(<[^>]*>)/).map(function (d) {
                return d.charAt(0) === '<' ? d.replace(/\b(aria-label|title|placeholder|alt)="([^"]*)"/g, function (_, a, v) { return a + '="' + bit(v) + '"'; }) : bit(d);
            }).join('');
            else r = bit(s);
        }
        klippt.set(s, r); return r;
    }
    window.Txt = function (s) {
        var a = arguments, r = oversatt(String(s));
        return a.length < 2 ? r : r.replace(/\{(\d+)\}/g, function (_, i) { return a[+i + 1]; });
    };

    var FLAGGA = {
        sv: '<path fill="#0b5cad" d="M0 0h32v20H0z"/><path fill="#ffce1f" d="M10 0h4v20h-4z"/><path fill="#ffce1f" d="M0 8h32v4H0z"/>',
        en: '<path fill="#1f3a80" d="M0 0h32v20H0z"/><path stroke="#fff" stroke-width="4" d="m0 0 32 20M32 0 0 20"/><path stroke="#cf2134" stroke-width="1.6" d="m0 0 32 20M32 0 0 20"/><path fill="#fff" d="M12.6 0h6.8v20h-6.8z"/><path fill="#fff" d="M0 6.6h32v6.8H0z"/><path fill="#cf2134" d="M14 0h4v20h-4z"/><path fill="#cf2134" d="M0 8h32v4H0z"/>',
        fr: '<path fill="#fff" d="M0 0h32v20H0z"/><path fill="#1d3f94" d="M0 0h10.7v20H0z"/><path fill="#e0303d" d="M21.3 0H32v20H21.3z"/>',
        es: '<path fill="#c8202c" d="M0 0h32v20H0z"/><path fill="#ffc821" d="M0 5h32v10H0z"/>',
        it: '<path fill="#fff" d="M0 0h32v20H0z"/><path fill="#128a4a" d="M0 0h10.7v20H0z"/><path fill="#cf2b38" d="M21.3 0H32v20H21.3z"/>'
    };
    var CSS = '.flaggor{display:flex;justify-content:center;gap:6px}' +
        '.flaggor button{box-sizing:border-box;width:48px;height:48px;min-height:48px;padding:0;margin:0;border:0;background:none;box-shadow:none;border-radius:8px;display:flex;align-items:center;justify-content:center;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}' +
        '.flaggor svg{display:block;width:35px;height:22px;border-radius:3px;box-shadow:0 0 0 1px rgba(255,255,255,.35),0 2px 6px rgba(0,0,0,.45);opacity:.82}' +
        '.flaggor button[aria-pressed=true] svg{opacity:1;box-shadow:0 0 0 2px #10151c,0 0 0 4.5px #ffd36a}' +
        '.flaggor button:focus-visible{outline:3px solid #ffd36a;outline-offset:-2px}';

    window.Sprak = {
        kod: kod, koder: KODER, saknas: saknas,
        texter: function (rader) { if (nr) for (var i = 0; i < rader.length; i++) if (rader[i][nr] !== undefined) D.set(rader[i][0], rader[i][nr]); },
        alla: function () { return Array.from(D); },        // [svenska, översatt] för varje text; pm hittar sina röster med den
        sida: function (rot) {
            if (!nr) return;
            var w = document.createTreeWalker(rot, NodeFilter.SHOW_TEXT), n, L = [];
            while ((n = w.nextNode())) if (n.nodeValue.trim() && !/^(SCRIPT|STYLE)$/.test(n.parentNode.nodeName)) L.push(n);
            L.forEach(function (x) { x.nodeValue = bit(x.nodeValue); });
            rot.querySelectorAll('[aria-label],[title],[placeholder],[alt]').forEach(function (e) {
                ['aria-label', 'title', 'placeholder', 'alt'].forEach(function (a) { if (e.hasAttribute(a) && e.getAttribute(a)) e.setAttribute(a, bit(e.getAttribute(a))); });
            });
        },
        byt: function (k) {
            if (k === kod || KODER.indexOf(k) < 0) return;
            spara(k);
            // Adressen får bära språket om det inte gick att spara, annars städas ?lang= bort så att den inte tar över nästa gång.
            var sparat = null, u = new URL(location.href); try { sparat = localStorage.getItem(NYCKEL); } catch (e) {}
            if (sparat === k) u.searchParams.delete('lang'); else u.searchParams.set('lang', k);
            if (u.href === location.href) location.reload(); else location.replace(u.href);
        },
        flaggor: function () {
            if (!document.getElementById('flaggstil')) { var st = document.createElement('style'); st.id = 'flaggstil'; st.textContent = CSS; document.head.appendChild(st); }
            var r = document.createElement('div'); r.className = 'flaggor'; r.setAttribute('role', 'group'); r.setAttribute('aria-label', 'Språk / Language');
            KODER.forEach(function (k, i) {
                var b = document.createElement('button'); b.type = 'button'; b.lang = k; b.title = NAMN[i]; b.setAttribute('aria-label', NAMN[i]); b.setAttribute('aria-pressed', k === kod ? 'true' : 'false'); b.dataset.sprak = k;
                b.innerHTML = '<svg viewBox="0 0 32 20" aria-hidden="true" preserveAspectRatio="none">' + FLAGGA[k] + '</svg>';
                b.addEventListener('click', function (e) { e.stopPropagation(); window.Sprak.byt(k); });
                r.appendChild(b);
            });
            return r;
        }
    };
})();
