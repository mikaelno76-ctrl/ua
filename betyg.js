// Stjärnbetyg på spelet, med en frivillig kort kommentar till Mikael.
// Sparas anonymt i Supabase (EU): stjärnor, kommentar och datum. Inget namn, inget klockslag.
// Syns i adminappen under fliken Spel. Samma fil ligger i ua, pm och (inbakad) salt.
//   Betyg.ruta({spel, rubrik, nyckel, tangenter, klar}) ger ett element att lägga in på sidan, eller null om man redan har svarat.
//     nyckel      namnet i localStorage som minns att man har svarat (utelämna på en delad skärm)
//     tangenter   true = låt tangenttryck gå vidare till spelet
(function () {
    var URL = 'https://ydmfcogwrhcbvooinftu.supabase.co/rest/v1/rpc/spel_betygsatt';
    var KEY = 'sb_publishable_Nm6hCgyva38fMMIPcWIBkw_jU3uJ3qY';
    var MAX = 200;
    var CSS = '.bt{margin:18px 0 0;text-align:center;font-size:17px;line-height:1.35}' +
        '.bt .bt-rubrik{font-size:18px;margin:0 0 6px}' +
        '.bt .bt-stjarnor{display:flex;justify-content:center;gap:6px}' +
        '.bt .bt-stjarna{width:50px;height:50px;padding:0;border:0;background:none;box-shadow:none;cursor:pointer;touch-action:manipulation;color:inherit;opacity:.38}' +
        '.bt .bt-stjarna svg{width:38px;height:38px;display:block;margin:auto;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linejoin:round}' +
        '.bt .bt-stjarna.pa{color:var(--bt-guld,#f3cf85);opacity:1}.bt .bt-stjarna.pa svg{fill:currentColor}' +
        '.bt .bt-stjarna:focus-visible{outline:3px solid #fff;outline-offset:-3px;border-radius:8px}' +
        '.bt .bt-mer[hidden]{display:none}.bt .bt-mer{margin-top:8px}' +
        '.bt textarea{display:block;width:100%;box-sizing:border-box;min-height:76px;resize:none;border:1px solid var(--bt-kant,#8a7444);border-radius:8px;padding:10px 12px;font:400 17px/1.35 system-ui,sans-serif;background:rgba(0,0,0,.28);color:inherit;-webkit-user-select:text;user-select:text;touch-action:auto}' +
        '.bt textarea::placeholder{color:inherit;opacity:.7}' +
        '.bt .bt-skicka{display:block;width:100%;min-height:52px;margin-top:8px;border:0;border-radius:8px;cursor:pointer;font:700 18px/1.2 system-ui,sans-serif;background:var(--bt-guld,#f3cf85);color:#1d130c}' +
        '.bt .bt-skicka:disabled{opacity:.5}' +
        '.bt .bt-not{font:400 16px/1.35 system-ui,sans-serif;opacity:.8;margin:8px 0 0}';
    var STJARNA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.9 6 6.5.9-4.7 4.6 1.1 6.5L12 17.5l-5.8 3.1 1.1-6.5L2.6 9.5l6.5-.9z"/></svg>';

    function minns(nyckel) { try { return !!localStorage.getItem(nyckel); } catch (e) { return false; } }
    function el(typ, klass, text) { var e = document.createElement(typ); e.className = klass; if (text) e.textContent = text; return e; }

    window.Betyg = {
        ruta: function (o) {
            if (o.nyckel && minns(o.nyckel)) return null;
            if (!document.getElementById('bt-stil')) { var st = el('style', '', CSS); st.id = 'bt-stil'; document.head.appendChild(st); }
            var valt = 0, ruta = el('div', 'bt'), rad = el('div', 'bt-stjarnor'), mer = el('div', 'bt-mer');
            var text = el('textarea', ''), skicka = el('button', 'bt-skicka', Txt('Skicka betyget')), not = el('p', 'bt-not', Txt('Anonymt. Bara stjärnor, kommentar och datum sparas.'));
            rad.setAttribute('role', 'group'); rad.setAttribute('aria-label', Txt('Ditt betyg'));
            [1, 2, 3, 4, 5].forEach(function (n) {
                var b = el('button', 'bt-stjarna'); b.type = 'button'; b.innerHTML = STJARNA;
                b.setAttribute('aria-label', n === 1 ? Txt('1 stjärna') : Txt('{0} stjärnor', n)); b.setAttribute('aria-pressed', 'false');
                b.addEventListener('click', function () {
                    valt = n;
                    Array.prototype.forEach.call(rad.children, function (x, i) { x.classList.toggle('pa', i < n); x.setAttribute('aria-pressed', i + 1 === n ? 'true' : 'false'); });
                    if (mer.hidden) { mer.hidden = false; setTimeout(function () { skicka.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, 30); }
                });
                rad.appendChild(b);
            });
            text.maxLength = MAX; text.placeholder = Txt('Säg något till Mikael om du vill. Skriv inga namn eller telefonnummer.'); text.setAttribute('aria-label', Txt('Kommentar, frivilligt'));
            skicka.type = 'button'; not.setAttribute('role', 'status'); mer.hidden = true;
            skicka.addEventListener('click', function () {
                if (!valt || skicka.disabled) return;
                skicka.disabled = true; not.textContent = Txt('Skickar …');
                fetch(URL, {
                    method: 'POST', headers: { 'Content-Type': 'application/json', apikey: KEY },
                    body: JSON.stringify({ p_spel: o.spel, p_stjarnor: valt, p_kommentar: text.value.slice(0, MAX) })
                }).then(function (r) { return r.ok ? r.json() : null; }).then(function (r) {
                    if (!r || !r.ok) throw new Error('nej');
                    if (o.nyckel) try { localStorage.setItem(o.nyckel, '1'); } catch (e) {}
                    ruta.textContent = ''; var tack = el('p', 'bt-rubrik', valt >= 4 ? Txt('Tack! Mikael läser varenda kommentar.') : Txt('Tack för ärligheten! Mikael läser varenda kommentar.'));
                    tack.setAttribute('role', 'status'); ruta.appendChild(tack);
                    if (o.klar) o.klar();
                }).catch(function () { skicka.disabled = false; not.textContent = Txt('Det gick inte att skicka just nu. Försök igen om en stund.'); });
            });
            // Tryck och tangenter här inne ska inte styra spelet runt omkring.
            ruta.addEventListener('click', function (e) { e.stopPropagation(); });
            if (!o.tangenter) ['keydown', 'keyup'].forEach(function (t) { ruta.addEventListener(t, function (e) { e.stopPropagation(); }); });
            mer.appendChild(text); mer.appendChild(skicka); mer.appendChild(not);
            ruta.appendChild(el('p', 'bt-rubrik', o.rubrik)); ruta.appendChild(rad); ruta.appendChild(mer);
            return ruta;
        }
    };
})();
