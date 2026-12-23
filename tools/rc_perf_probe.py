#!/usr/bin/env python3
"""Sonda prestazioni della RC (Chromium EMULATO, nessuna limitazione di rete/CPU, server locale): mediana di 3 avvii.
NON sostituisce la misura su iPhone/iPad reali. Uso: python3 tools/rc_perf_probe.py [ROOT_URL]"""
import sys, json, statistics as st
from playwright.sync_api import sync_playwright
ROOT=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:8124/'
CASI=[('home','index.html',(390,844)),('home-ipad','index.html',(820,1180)),('arcade-hub','arcade/index.html',(390,844)),('quiz','quiz/index.html',(390,844))]
INIT="""window.__lt=[];try{new PerformanceObserver(l=>{for(const e of l.getEntries())window.__lt.push(e.duration)}).observe({type:'longtask',buffered:true})}catch(e){}"""
out={}
with sync_playwright() as p:
    b=p.chromium.launch(args=['--enable-precise-memory-info'])
    for nome,url,(w,h) in CASI:
        runs=[]
        for _ in range(3):
            ctx=b.new_context(viewport={'width':w,'height':h},service_workers='block'); pg=ctx.new_page(); pg.add_init_script(INIT)
            reqs=[]; pg.on('request',lambda r:reqs.append(r.url)); sizes=[0]
            pg.on('response',lambda r:sizes.__setitem__(0,sizes[0]+int(r.headers.get('content-length','0') or 0)))
            pg.goto(ROOT+url,wait_until='load'); pg.wait_for_timeout(2500)
            m=pg.evaluate("()=>{const n=performance.getEntriesByType('navigation')[0];return {dcl:Math.round(n.domContentLoadedEventEnd),load:Math.round(n.loadEventEnd),heapMB:performance.memory?Math.round(performance.memory.usedJSHeapSize/1048576):null,lt:window.__lt.length,ltSum:Math.round(window.__lt.reduce((a,b)=>a+b,0)),ltMax:Math.round(Math.max(0,...window.__lt))}}")
            m['richieste']=len(reqs); m['MB']=round(sizes[0]/1048576,2); runs.append(m); ctx.close()
        out[nome]={k:(st.median([r[k] for r in runs]) if runs[0][k] is not None else None) for k in runs[0]}
    b.close()
print(json.dumps(out,indent=1))
