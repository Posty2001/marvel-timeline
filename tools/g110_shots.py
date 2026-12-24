"""Catture G1.10 (Chromium emulato). Le immagini 'DEMO TEST' sono SINTETICHE e servono solo a mostrare la pipeline: non sono ritratti."""
import sys,os,tempfile
from PIL import Image,ImageDraw
from playwright.sync_api import sync_playwright
R='http://127.0.0.1:8124/arcade/draft/tattico/index.html'; O='docs/arcade/g16/g110/'
PIL12="spider-man-peter-parker hulk iron-man thor captain-america doctor-doom magneto doctor-strange thanos knull galactus deadpool".split()
fx=tempfile.mkdtemp(); fl=[]
for i,k in enumerate(PIL12[:6]):
    im=Image.new('RGB',(900,1200),(30+i*25,40,70)); d=ImageDraw.Draw(im); d.ellipse([300,200,600,500],fill=(210,190,160)); d.rectangle([250,520,650,1200],fill=(90,90,140+i*10)); d.text((20,20),'DEMO TEST - NON È UN RITRATTO',fill=(255,220,80)); p=f'{fx}/{k}.png'; im.save(p); fl.append(p)
with sync_playwright() as p:
    b=p.chromium.launch()
    for nm,(w,h) in {'iphone':(390,844),'ipad-v':(820,1180),'desktop':(1440,900)}.items():
        c=b.new_context(viewport={'width':w,'height':h}); pg=c.new_page(); pg.goto(R); pg.wait_for_selector('.mcard'); pg.wait_for_timeout(500)
        pg.screenshot(path=f'{O}hub_{nm}.png')
        pg.locator('#ptchip').click(); pg.wait_for_selector('.pt .pts'); pg.wait_for_timeout(300); pg.screenshot(path=f'{O}pannello_vuoto_{nm}.png')
        if nm=='iphone':
            pg.locator('.pt input[type=file]').first.set_input_files(fl); pg.wait_for_timeout(2500); pg.screenshot(path=f'{O}DEMO_TEST_revisione_{nm}.png',full_page=False)
        c.close()
    b.close()
print(os.listdir(O))
