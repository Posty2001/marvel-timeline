"""Catture della Consegna D (Chromium emulato). Uso: python3 tools/cd_shots.py"""
__file__ = '/home/claude/marvel-timeline/tests/d_test.py'
exec(open(__file__).read().split("with sync_playwright")[0])
OUT = '/home/claude/marvel-timeline/docs/consolidamento/consegna-d-impl/'
from PIL import Image
def save(pg, n):
    pg.screenshot(path='/tmp/_s.png'); Image.open('/tmp/_s.png').convert('RGB').save(OUT + n + '.webp', quality=82); print(n)
with sync_playwright() as p:
    b = p.chromium.launch()
    for name, w, h, mob in [('iphone', 390, 844, True), ('ipad-v', 820, 1180, False), ('desktop', 1440, 900, False), ('wide', 2560, 1440, False)]:
        c, pg = boot(b, w, h, mob); open_atlas(pg); save(pg, name + '-home')
        nav(pg, "{v:'mv'}"); save(pg, name + '-osservatorio')
        pg.evaluate("()=>document.querySelector('.d-sph').dispatchEvent(new MouseEvent('click',{bubbles:true}))"); pg.wait_for_timeout(400)
        nav(pg, "{v:'nx'}", 3000); save(pg, name + '-nexus')
        nav(pg, "{v:'cls'}"); save(pg, name + '-numeri')
        nav(pg, "{v:'dos',id:'id-peter-parker-mcu'}", 3500); save(pg, name + '-dossier')
        c.close()
    b.close()
