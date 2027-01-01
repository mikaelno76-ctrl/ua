// Rutan om Relationspiloten på spelens slutskärmar: en fråga, en knapp till sidan och en som kopierar länken.
// Samma fil ligger i ua, pm och (inbakad) salt.
//   RpRuta({text, steg, knapp, lugn}) ger ett element att lägga in på sidan.
//     text   frågan som leder över från det spelaren just har gjort
//     steg   spelets egen funktion för anonym statistik. Får rp_visad, rp_oppnade och rp_kopierade
//     knapp  klassen för huvudknappen, lugn klassen för Kopiera länken
// Regler: bara efter ett avslutat spel, aldrig på en startsida eller mitt i. Aldrig efter död och sorg, och inte i spel med åldersgräns.
// Länken får inte ta med sig något om hur man har spelat. Spelen lovar att statistiken är anonym.
(function () {
    var ADRESS = 'https://relationspiloten.pages.dev/', KORT = 'relationspiloten.pages.dev';
    var CSS = '.rp{margin:22px 0 4px;padding-top:20px;border-top:1px solid var(--rp-kant,rgba(216,180,100,.45));text-align:center}' +
        '.rp .rp-fraga{font-size:20px;line-height:1.3;margin:0 auto 14px;max-width:23em;text-wrap:balance}' +
        '.rp .rp-knappar{display:flex;flex-wrap:wrap;gap:14px;justify-content:center}' +
        '.rp .rp-knappar>*{box-sizing:border-box;text-decoration:none;text-align:center;touch-action:manipulation;cursor:pointer}' +
        '.rp .rp-om{font-size:16px;line-height:1.4;margin:14px 0 0;text-wrap:balance}' +
        '.rp .rp-svar{font-size:16px;line-height:1.4;margin:10px 0 0;-webkit-user-select:text;user-select:text}.rp .rp-svar:empty{display:none}';

    function el(typ, klass, text) { var e = document.createElement(typ); if (klass) e.className = klass; if (text) e.textContent = text; return e; }

    // Äldre telefoner saknar navigator.clipboard. Då går det ofta ändå via en osynlig textruta.
    function kopieraGammalt() {
        var t = el('textarea'), ok = false;
        t.value = ADRESS; t.setAttribute('readonly', ''); t.style.cssText = 'position:fixed;left:0;top:0;width:2em;height:2em;opacity:0;font-size:16px;-webkit-user-select:text;user-select:text';
        document.body.appendChild(t); t.focus({ preventScroll: true }); t.select(); t.setSelectionRange(0, ADRESS.length);
        try { ok = document.execCommand('copy'); } catch (e) {}
        t.remove(); return ok;
    }
    function kopiera() {
        if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(ADRESS).then(function () { return true; }, kopieraGammalt);
        return Promise.resolve(kopieraGammalt());
    }

    window.RpRuta = function (o) {
        if (!document.getElementById('rp-stil')) { var st = el('style', '', CSS); st.id = 'rp-stil'; document.head.appendChild(st); }
        var steg = o.steg || function () {}, ruta = el('div', 'rp'), rad = el('div', 'rp-knappar');
        var till = el('a', o.knapp, Txt('Prova Relationspiloten')), kop = el('button', o.lugn, Txt('Kopiera länken')), svar = el('p', 'rp-svar');
        till.href = ADRESS; till.target = '_blank'; till.rel = 'noopener'; kop.type = 'button'; svar.setAttribute('role', 'status');
        till.addEventListener('click', function () { steg('rp_oppnade'); });
        kop.addEventListener('click', function () {
            steg('rp_kopierade');
            kopiera().then(function (ok) {
                svar.textContent = ok ? Txt('Länken är kopierad. Klistra in den var du vill.') : Txt('Det gick inte att kopiera. Adressen är {0}', KORT);
                setTimeout(function () { svar.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, 30);
            });
        });
        // Tryck här inne ska inte styra spelet runt omkring.
        ruta.addEventListener('click', function (e) { e.stopPropagation(); });
        ruta.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') e.stopPropagation(); });
        rad.appendChild(till); rad.appendChild(kop);
        ruta.appendChild(el('p', 'rp-fraga', o.text)); ruta.appendChild(rad);
        ruta.appendChild(el('p', 'rp-om', Txt('Ett rollspel på åtta minuter, från 18 år. Också gjort av din chaufför.'))); ruta.appendChild(svar);
        // Räknas som sedd först när knappen syns på skärmen, inte bara för att den finns längre ner på sidan.
        if (window.IntersectionObserver) {
            var syn = new IntersectionObserver(function (r) { if (r.some(function (x) { return x.isIntersecting; })) { syn.disconnect(); steg('rp_visad'); } }, { threshold: .6 });
            syn.observe(till);
        } else steg('rp_visad');
        return ruta;
    };
})();
