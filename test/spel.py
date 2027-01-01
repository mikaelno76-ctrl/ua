"""Öppnar spelet i Chrome som om det vore en telefon. Används av fingrar.py och mobilkoll.py.
Behövs: pip install playwright pillow, och Chrome eller 'playwright install chromium'."""
import os, pathlib
from playwright.sync_api import sync_playwright

ROT = pathlib.Path(__file__).resolve().parent.parent
CHROME = os.environ.get('CHROME') or next((c for c in ('/usr/bin/google-chrome', '/usr/bin/chromium') if os.path.exists(c)), None)


def spel(w=390, h=844, test=True, dpr=1, adress=None, sprak=os.environ.get('SPRAK', 'sv-SE')):
    """Språket väljs med miljövariabeln SPRAK, till exempel SPRAK=fr-FR. Med test=True står spelets klocka stilla och drivs för hand med UA.step(), och slumpen är alltid densamma."""
    p = sync_playwright().start()
    b = p.chromium.launch(executable_path=CHROME, args=['--allow-file-access-from-files', '--disable-background-networking', '--disable-component-update', '--disable-sync'])
    pg = b.new_context(viewport={'width': w, 'height': h}, has_touch=True, is_mobile=True, device_scale_factor=dpr, locale=sprak).new_page()
    pg.on('pageerror', lambda e: print('ERR', str(e)[:900]))
    pg.on('console', lambda m: print('LOG', m.text[:500]) if m.type == 'error' and 'ERR_' not in m.text else None)
    pg.add_init_script(("window.UA_TEST=1;" if test else "") + "let __s=7;Math.random=()=>{__s=(__s*16807)%2147483647;return __s/2147483647};try{localStorage.clear()}catch(e){}")
    pg.goto(adress or (ROT / 'index.html').as_uri())
    pg.wait_for_function("window.UA&&document.fonts.status==='loaded'", timeout=30000)
    pg.wait_for_timeout(300)
    return p, b, pg


class Fingrar:
    """Riktiga fingertryck. Det första fingret skickas som pekskärmshändelser, ett andra finger som egna pekarhändelser,
    så som en telefon gör när den ena tummen redan ligger på skärmen."""
    def __init__(self, pg):
        self.pg = pg; self.c = pg.context.new_cdp_session(pg); self.P = {}; self.A = {}

    def _sand(self, k):
        self.c.send('Input.dispatchTouchEvent', {'type': k, 'touchPoints': [{'x': x, 'y': y, 'id': i} for i, (x, y) in self.P.items()]})

    def _syn(self, typ, i, x, y):
        self.pg.evaluate("([t,i,x,y])=>{window.__m=window.__m||{};if(t==='pointerdown')__m[i]=document.elementFromPoint(x,y);__m[i].dispatchEvent(new PointerEvent(t,{pointerId:i+100,pointerType:'touch',bubbles:true,cancelable:true,clientX:x,clientY:y,isPrimary:false,button:0}))}", [typ, i, x, y])

    def ner(self, i, x, y):
        if self.P: self.A[i] = (x, y); self._syn('pointerdown', i, x, y)
        else: self.P[i] = (x, y); self._sand('touchStart')

    def dra(self, i, x, y, n=6):
        D = self.A if i in self.A else self.P; x0, y0 = D[i]
        for k in range(1, n + 1):
            D[i] = (x0 + (x - x0) * k / n, y0 + (y - y0) * k / n)
            if i in self.A: self._syn('pointermove', i, *self.A[i])
            else: self._sand('touchMove')
            self.pg.wait_for_timeout(8)

    def upp(self, i):
        if i in self.A: self._syn('pointerup', i, *self.A.pop(i))
        else: del self.P[i]; self._sand('touchEnd')

    def mitt(self, s):
        q = self.pg.locator(s).bounding_box(); return q['x'] + q['width'] / 2, q['y'] + q['height'] / 2

    def tryck(self, s, vanta=520):
        """Ett vanligt tryck på en knapp. Väntan efteråt gör att spärren mot tryck på nyss visade rutor hinner släppa."""
        x, y = self.mitt(s); self.ner(9, x, y); self.upp(9); self.pg.wait_for_timeout(vanta)
