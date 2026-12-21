"""Esegue una suite dell'Atlas a70 con la nuova interfaccia D disattivata (preferenza locale tva-atlante-d=off): dimostra che il ripiego a70 è invariato.
Uso: python3 tests/d_off_runner.py tests/a3_test.py"""
import sys, runpy, os
from playwright.sync_api import Browser
_o = Browser.new_context
def nc(self, *a, **k):
    c = _o(self, *a, **k); c.add_init_script("try{localStorage.setItem('tva-atlante-d','off')}catch(e){}"); return c
Browser.new_context = nc
t = os.path.abspath(sys.argv[1]); sys.argv = [t]; runpy.run_path(t, run_name='__main__')
