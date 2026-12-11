# SPDX-License-Identifier: Apache-2.0
"""Teste automate pentru cele două pagini (Viața 3D și Jocul Vieții clasic).

Rulează paginile într-un Chrome fără interfață și verifică fluxurile principale.
Utilizare:  python3 test_pagini.py CALE/viata3d.html CALE/jocul-vietii.html
Cere:       pip install playwright  și un Chrome/Chromium instalat (variabila CHROME îi dă calea).
"""
import asyncio, os, sys
from playwright.async_api import async_playwright

CHROME = os.environ.get("CHROME", "/usr/bin/google-chrome")
esecuri = []

def verifica(nume, conditie, detaliu=""):
    print(("  ok   " if conditie else "  EȘEC ") + nume + (" — " + str(detaliu) if detaliu and not conditie else ""))
    if not conditie:
        esecuri.append(nume)

async def pagina_3d(ctx, cale):
    pg = await ctx.new_page(); erori = []
    pg.on("pageerror", lambda e: erori.append(str(e)))
    await pg.goto("file://" + os.path.abspath(cale) + "#E-22"); await pg.wait_for_timeout(400)
    verifica("codul din adresă alege scena și sămânța", await pg.evaluate("[scene,seed]") == ["E", 22])
    verifica("automatul de praf rulează în nucleul Rust", await pg.evaluate("coreOn===true"))
    await pg.click("#chips button:nth-child(4)")
    await pg.wait_for_function("gen>=480", timeout=60000)
    vii = await pg.evaluate("bodies.filter(b=>b.alive).length")
    verifica("sămânța 22 dă 8 planete la faza stabilă", vii == 8, vii)
    await pg.click("#gverify"); await pg.wait_for_timeout(5000)
    verifica("nucleul Rust (WebAssembly) confirmă pagina", "Se potrivesc" in await pg.inner_text("#galinfo"), await pg.inner_text("#galinfo"))
    verifica("centura reală are lacună la 3:1", await pg.evaluate("beltOcc(20)<0.5&&beltOcc(10)>0.8"))
    # universul rejucabil: o intervenție, apoi rejucare identică
    await pg.click("#play")
    await pg.evaluate("act({t:'e',p:0,i:5,v:1});act({t:'b',r:20,j:3,v:1})")
    cod = await pg.evaluate("universeCode()+'|'+actionsToText()")
    await pg.evaluate("for(let i=0;i<60;i++)step()"); h1 = await pg.evaluate("hashCur()")
    await pg.fill("#rep", cod); await pg.click("#repload"); await pg.click("#play")
    varsta = int(cod.split("|")[1].split("e")[0])
    await pg.evaluate(f"while(age<{varsta}+60)step()")
    verifica("rejucarea reface aceeași stare", await pg.evaluate("hashCur()") == h1)
    await pg.click("#sproph"); await pg.wait_for_timeout(2500)
    verifica("profeția răspunde", "Profeție pentru" in await pg.inner_text("#pinfo2"), await pg.inner_text("#pinfo2"))
    for k, nume in [(3, "timp reversibil"), (4, "expansiune"), (5, "planor 3D")]:
        await pg.click(f"#tabs button:nth-child({k})"); await pg.wait_for_timeout(1200)
        verifica("scena „" + nume + "” rulează", await pg.evaluate("gen>0&&pop>0"))
    await pg.click("#tabs button:nth-child(3)"); await pg.click("#play")
    await pg.evaluate("for(let i=0;i<40;i++)stepRev(1);for(let i=0;i<40+gen;i++){if(gen<=0)break;stepRev(-1)}")
    verifica("timpul reversibil reface exact starea inițială", await pg.evaluate("gen===0&&hashCur()===revInitHash"))
    verifica("QR-ul codului se generează", await pg.evaluate("!!qrMatrix(universeCode())"))
    # căutare după țintă: 7 planete sunt frecvente, deci se găsesc repede; sămânța găsită se deschide și chiar are 7 planete
    await pg.select_option("#gtp", "7"); await pg.select_option("#gtg", "-1")
    await pg.click("#gseek")
    await pg.wait_for_function("document.getElementById('galinfo').textContent.startsWith('Găsit')||document.getElementById('galinfo').textContent.startsWith('Nicio')", timeout=60000)
    info = await pg.inner_text("#galinfo")
    verifica("căutarea după țintă găsește un sistem cu 7 planete", info.startswith("Găsit") and "7 planete" in info, info)
    sd = await pg.evaluate("seed")
    verifica("sistemul găsit se deschide în scenă", await pg.evaluate("galaxy.some(s=>s[0]===seed&&s[1]===7)"), sd)
    verifica("pagina 3D nu are erori JavaScript", not erori, erori[:2])

async def exporturi(ctx, cale):
    """Cronica, fișierul MIDI al centurii și fișa de lucru: conținut verificat, nu doar că butoanele merg."""
    pg = await ctx.new_page(); erori = []
    pg.on("pageerror", lambda e: erori.append(str(e)))
    await pg.goto("file://" + os.path.abspath(cale) + "#E-22"); await pg.wait_for_timeout(400)
    await pg.click("#chips button:nth-child(4)")
    await pg.wait_for_function("gen>=480", timeout=60000)
    await pg.evaluate("setRun(false)")
    await pg.click("#chronmk")
    t = await pg.input_value("#chrontext")
    verifica("cronica are titlu cu codul și evenimente", t.startswith("# ") and "E-22" in t.split("\n")[0] and t.count("\n- ") >= 3, t[:120])
    midi = await pg.evaluate("Array.from(beltMidi())")
    nota = [midi[i+1] for i in range(len(midi)-2) if midi[i] == 0x90 or False]
    verifica("MIDI: antet MThd, o pistă, se termină cu sfârșit de pistă", midi[:4] == [77,84,104,100] and midi[-3:] == [255,47,0], midi[:8])
    # decodare independentă: note pornite = camerele ocupate din centură + isonul
    i = 22; pornite = []; t0 = 0
    def vlq(i):
        v = 0
        while True:
            b = midi[i]; i += 1; v = (v << 7) | (b & 127)
            if not b & 128: return v, i
    while i < len(midi):
        d, i = vlq(i); st = midi[i]
        if st == 255: i += 3 + midi[i+2]; continue
        if st == 0xC0: i += 2; continue
        pornite.append((st, midi[i+1], midi[i+2])) if st == 0x90 else None; i += 3
    asteptat = await pg.evaluate("(()=>{let n=1;for(let k=0;k<BK;k++)if(beltOcc(k)>=.05)n++;return n;})()")
    verifica("MIDI: numărul de note = camere ocupate + isonul", len(pornite) == asteptat and asteptat > 5, (len(pornite), asteptat))
    verifica("MIDI: isonul este la1 (nota 33)", any(n[1] == 33 for n in pornite))
    h = await pg.evaluate("sheetHTML(22)")
    cheie = await pg.evaluate("loadCore().then(f=>{const q=Array.from(unpack(f.ruleaza_samanta(22)));if(coreOn)bindCore();return q;})")
    verifica("fișa de lucru poartă răspunsurile nucleului", f"<b>{cheie[0]}</b>" in h and f"<b>{cheie[1]}</b>" in h and "page-break" in h, cheie)
    # reflectoare: datele din atlas sunt coerente și exemplele se încarcă în scenă
    r = await pg.evaluate("CIOCNIRI.reflectoare.fel.map(f=>[f.n,f.c,f.ex.length])")
    verifica("atlasul de reflectoare: 554 de ciocniri cu un singur planor, fiecare fel are exemple", sum(x[1] for x in r) == 554 and all(x[2] > 0 for x in r), r)
    await pg.select_option("#reflsel", "3"); await pg.click("#reflgo"); await pg.wait_for_timeout(300)
    verifica("exemplul de reflector se încarcă în scena planorului", await pg.evaluate("scene")=="G" and "Ciocnire" in await pg.evaluate("lastEvent"))
    await pg.evaluate("setRun(false);restart('E',22);while(gen<480&&age<2400)step()"); await pg.wait_for_timeout(300)
    # observator BLS: curba sintetică cu perioada cunoscută 3,7 trebuie regăsită cu eroare sub 1%
    await pg.click("#blsex"); await pg.wait_for_timeout(500)
    r = await pg.evaluate("(()=>{const d=blsParse(document.getElementById('blsin').value);const r=bls(d.t,d.f);return[r.P,r.depth,r.dur,r.snr]})()")
    verifica("BLS regăsește perioada 3,7 cu eroare sub 1%", abs(r[0]-3.7)/3.7 < .01 and abs(r[1]-.01) < .003 and r[3] > 10, r)
    zg = await pg.evaluate("(()=>{let a=7;const t=[],f=[];for(let i=0;i<800;i++){a=(a*1103515245+12345)&0x7fffffff;t.push(i*.04);f.push(1+(a/0x7fffffff-.5)*.01)}const r=bls(t,f);return r.snr})()")
    verifica("BLS nu inventează semnal pe zgomot pur (raport sub semnalul real)", zg < r[3]/2, (zg, r[3]))
    verifica("BLS: intrare prea scurtă dă mesaj, nu eroare", await pg.evaluate("bls([1,2],[1,1])===null"))
    # tastatura: editorul și harta galaxiei
    await pg.evaluate("sel=0;$('psel').value=0"); await pg.focus("#editor")
    n0 = await pg.evaluate("actions.length"); c0 = await pg.evaluate("bodies[0].board[0]")
    await pg.keyboard.press("Space"); n1 = await pg.evaluate("actions.length")
    verifica("editorul: Space comută celula de sub cursor", n1 == n0 + 1 and await pg.evaluate("bodies[0].board[0]") != c0, (n0, n1))
    await pg.keyboard.press("ArrowRight"); await pg.keyboard.press("ArrowDown")
    verifica("editorul: săgețile mută cursorul", await pg.evaluate("[kx,ky_]") == [1, 1])
    await pg.focus("#gal"); await pg.keyboard.press("ArrowRight"); await pg.keyboard.press("ArrowRight")
    sd = await pg.evaluate("galHits[galFocus][2]"); await pg.keyboard.press("Enter")
    verifica("harta galaxiei: săgeți + Enter deschid sistemul ales", await pg.evaluate("seed") == sd and await pg.evaluate("scene") == "E", sd)
    verifica("anunțul pentru cititoare de ecran se actualizează", "Sămânța" in await pg.inner_text("#kbinfo"))
    verifica("exporturile nu produc erori JavaScript", not erori, erori[:2])
    await pg.close()

ACCES_JS = r"""
() => {
 const lum=c=>{const [r,g,b]=c.map(v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)});return .2126*r+.7152*g+.0722*b};
 const rgba=s=>{const m=s.match(/[\d.]+/g).map(Number);return m.length<4?[...m,1]:m};
 const bgOf=el=>{let e=el;let acc=[0,0,0];const layers=[];while(e){const c=rgba(getComputedStyle(e).backgroundColor);if(c[3]>0)layers.push(c);if(c[3]>=1)break;e=e.parentElement}
   let base=[255,255,255];for(let i=layers.length-1;i>=0;i--){const l=layers[i];base=base.map((b,k)=>b*(1-l[3])+l[k]*l[3])}return base};
 const bad=[];
 for(const el of document.querySelectorAll("body *")){
  if(!el.childNodes.length)continue;
  const own=[...el.childNodes].some(n=>n.nodeType===3&&n.textContent.trim());
  if(!own)continue;const cs=getComputedStyle(el);if(cs.visibility==="hidden"||cs.display==="none")continue;
  const r=el.getBoundingClientRect();if(r.width<2||r.height<2)continue;
  const fg=rgba(cs.color),bg=bgOf(el);const a=fg[3];const f=fg.slice(0,3).map((v,k)=>v*a+bg[k]*(1-a));
  const L1=lum(f),L2=lum(bg);const cr=(Math.max(L1,L2)+.05)/(Math.min(L1,L2)+.05);
  const big=parseFloat(cs.fontSize)>=24||(parseFloat(cs.fontSize)>=18.66&&+cs.fontWeight>=700);
  if(cr<(big?3:4.5))bad.push([el.tagName+"#"+el.id+"."+el.className,el.textContent.trim().slice(0,30),cr.toFixed(2)]);
 }
 const noname=[...document.querySelectorAll("button,input,select,textarea,canvas[tabindex],a")].filter(e=>!(e.getAttribute("aria-label")||e.labels&&e.labels.length||e.textContent.trim()||e.title)).map(e=>e.outerHTML.slice(0,90));
 const canv=[...document.querySelectorAll("canvas")].filter(c=>c.onclick||c.id).map(c=>c.id+":"+(c.tabIndex>=0?"tab":"-"));
 return {bad:bad.slice(0,25),nbad:bad.length,noname,canv};
}
"""

async def acces(browser, cale):
    """Contrast (WCAG AA, 4,5:1 pentru text, 3:1 pentru text mare) și nume accesibile, în tema deschisă și în cea închisă."""
    for tema in ("light", "dark"):
        pg = await browser.new_page(viewport={"width": 1200, "height": 900}, color_scheme=tema)
        await pg.goto("file://" + os.path.abspath(cale) + "#E-22"); await pg.wait_for_timeout(800)
        r = await pg.evaluate(ACCES_JS)
        verifica(f"contrast AA, tema {tema} ({os.path.basename(cale)})", r["nbad"] == 0, r["bad"][:3])
        verifica(f"butoane și câmpuri cu nume accesibil, tema {tema}", not r["noname"], r["noname"][:2])
        await pg.close()

async def offline(browser, cale):
    """Pagina deschisă o dată din HTTP rămâne deschisibilă cu rețeaua oprită, inclusiv un pachet de limbă văzut."""
    import http.server, threading, functools
    d = os.path.dirname(os.path.abspath(cale))
    h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=d)
    h.log_message = lambda *a, **k: None
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), h); threading.Thread(target=srv.serve_forever, daemon=True).start()
    ctx = await browser.new_context(); pg = await ctx.new_page(); erori = []
    pg.on("pageerror", lambda e: erori.append(str(e)))
    u = f"http://127.0.0.1:{srv.server_port}/{os.path.basename(cale)}"
    await pg.goto(u + "?lang=de"); await pg.wait_for_timeout(1500)
    await pg.evaluate("navigator.serviceWorker.ready.then(()=>1)"); await pg.wait_for_timeout(500)
    titlu = await pg.title()
    await ctx.set_offline(True); await pg.reload(); await pg.wait_for_timeout(1500)
    verifica("offline: pagina se redeschide fără rețea", await pg.evaluate("typeof restart")=="function" and "VIA" in (await pg.title()).upper(), await pg.title())
    verifica("offline: pachetul de limbă văzut rămâne aplicat", await pg.title() == titlu and "DAS SONNENSYSTEM" in await pg.inner_text("body"), await pg.title())
    verifica("offline: fără erori JavaScript", not erori, erori[:2])
    await ctx.close(); srv.shutdown()

async def laborator(ctx, cale):
    pg = await ctx.new_page(); erori = []
    pg.on("pageerror", lambda e: erori.append(str(e)))
    await pg.goto("file://" + os.path.abspath(cale)); await pg.wait_for_timeout(400)
    gata = "job===null"
    # sămânța zilei: aceeași pentru toți, scor verificat prin rejucare
    await pg.click("#dgo"); await pg.wait_for_timeout(200)
    verifica("sămânța zilei încarcă universul zilei", await pg.evaluate("scene==='E'&&seed===dailySeed()"))
    # un scor adevărat: sămânța 22, neatinsă, rulată până la stadiul Spațiu; apoi același scor, verificat prin rejucare
    scor = await pg.evaluate("(()=>{setRun(false);resetOpts();restart('E',22);while(!spaceAge&&gen<END)step();return spaceAge})()")
    verifica("o civilizație ajunge în stadiul Spațiu fără ajutor (sămânța 22)", scor > 0, scor)
    await pg.fill("#dcode", f"E-22||{scor}"); await pg.click("#dverify"); await pg.wait_for_function(gata, timeout=90000)
    verifica("un scor adevărat se confirmă prin rejucare", "Scor confirmat" in await pg.inner_text("#dres"), await pg.inner_text("#dres"))
    await pg.fill("#dcode", f"E-22||{scor - 7}"); await pg.click("#dverify"); await pg.wait_for_function(gata, timeout=90000)
    verifica("un scor fals este respins", "Scor infirmat" in await pg.inner_text("#dres"), await pg.inner_text("#dres"))
    # planoare desenate pe o planetă temperată îi cresc complexitatea, deci viteza cu care urcă viața
    r = await pg.evaluate("""(()=>{const b=new Uint8Array(BW*BH),p=new Uint8Array(BW*BH),n=new Uint8Array(BW*BH);
      for(let q=0;q<6;q++)for(const c of[[1,0],[2,1],[0,2],[1,2],[2,2]])b[((q%3)*8+c[1])*BW+q*8+c[0]]=1;
      p.set(b);lifeStep(b,n,8,12);const viu=complexity(n,p);return[complexity(p,p),viu,cxBump(viu)>cxBump(0)]})()""")
    verifica("complexitatea: zero pe o suprafață încremenită, nenulă cu planoare", r[0] == 0 and r[1] > 0.05 and r[2], r)
    # lecțiile: fiecare rulează și dă un verdict
    for i in range(6):
        await pg.click("#lopts button:nth-child(1)"); await pg.click("#lrun"); await pg.wait_for_function(gata, timeout=120000); await pg.wait_for_timeout(100)
        t = await pg.inner_text("#lres")
        verifica(f"lecția {i + 1} dă un verdict", t.startswith("Pronostic"), t)
        await pg.click("#lnext")
    # efectul fluturelui
    await pg.evaluate("resetOpts();restart('E',22)"); await pg.click("#bfgo"); await pg.wait_for_function("job===null&&bf&&bf.B", timeout=120000)
    verifica("fluturele: după două generații diferă câteva celule, apoi mii", await pg.evaluate("bf.ham[0]>=1&&bf.ham[0]<60&&Math.max(...bf.ham)>100"), await pg.evaluate("[bf.ham[0],Math.max(...bf.ham)]"))
    verifica("fluturele: universul B este rejucabil din cod", await pg.evaluate("actionsToText().indexOf('0x')===0"))
    # observatorul
    await pg.click("#obsnew"); await pg.wait_for_function("job===null&&obs", timeout=90000)
    verifica("observatorul ține sistemul ascuns", await pg.evaluate("hidden===true") and await pg.inner_text("#npl") == "?")
    await pg.evaluate("document.getElementById('obsn').value=obs.pl.length;document.getElementById('obsp').value=Math.round(obs.pl[0].P)")
    await pg.click("#obscheck"); t = await pg.inner_text("#obsinfo")
    verifica("observatorul acceptă răspunsul corect", "Ai citit sistemul" in t, t)
    verifica("fiecare planetă trece măcar o dată prin fața stelei", await pg.evaluate("obs.pl.every(p=>p.first>=0)"))
    await pg.click("#obsopen"); verifica("observatorul deschide sistemul", await pg.evaluate("hidden===false&&scene==='E'&&seed===obs.seed"))
    # portret și carotă
    await pg.click("#qport"); await pg.wait_for_function("quiz&&quiz.mode==='p'", timeout=30000)
    await pg.evaluate("document.getElementById('qi1').value=quiz.truth[0];document.getElementById('qi2').value=quiz.truth[1]")
    await pg.click("#qcheck"); t = await pg.inner_text("#qinfo")
    verifica("portretul misterios: răspunsul corect e recunoscut", "Planete: corect. Giganți: corect" in t, t)
    await pg.click("#qcore"); await pg.wait_for_function("job===null&&quiz&&quiz.mode==='c'", timeout=120000)
    await pg.evaluate("document.getElementById('qi1').value=quiz.pct;document.getElementById('qi2').value=quiz.alive?1:0")
    await pg.click("#qcheck"); t = await pg.inner_text("#qinfo")
    verifica("carota misterioasă: răspunsul corect e recunoscut", "Zona locuibilă: corect" in t and "Soarta: corect" in t and await pg.evaluate("hidden===false"), t)
    # demonul condus
    await pg.click("#tabs button:nth-child(3)"); await pg.wait_for_timeout(600)
    r = await pg.evaluate("""(()=>{setRun(false);const b=new Int32Array(R*8);for(let i=0;i<N;i++)if(cur[i])b[demonBin(i)]++;let s=0,d=0;for(let k=0;k<b.length;k++){if(b[k]>b[d])d=k;if(b[k]>0&&(b[s]===0||b[k]<b[s]))s=k;}
      const p0=pop,m=demonMove(s,d);return[m,p0===pop,demonCost>0,demonBudget<DEMON_BITS]})()""")
    verifica("demonul condus mută o celulă și plătește biți", r == ["", True, True, True], r)
    # zidul portretelor
    await pg.evaluate("wallLeft=2;wallStep()"); await pg.wait_for_function("wall.length>=2&&wallLeft===0", timeout=30000)
    verifica("zidul portretelor: nucleul Rust desenează portrete", await pg.evaluate("wall[0].seed===1&&wall[0].q[0]>=5&&wall[0].data.some(v=>v>0)"))
    # atlasul ciocnirilor și al regulilor
    await pg.click("#colgo"); await pg.wait_for_timeout(1500)
    verifica("atlasul ciocnirilor: anihilarea chiar golește cubul", await pg.evaluate("scene==='G'") and await pg.wait_for_function("pop===0", timeout=20000) is not None)
    await pg.evaluate("(()=>{const a=ATLAS.find(q=>q[1]>0&&q[0]!=='5766')||ATLAS.find(q=>q[1]>0);const c=document.getElementById('atlasc'),r=c.getBoundingClientRect();const i=atlasS.indexOf(a[0].slice(0,2)),k=atlasB.indexOf(a[0].slice(2));c.dispatchEvent(new MouseEvent('click',{clientX:r.left+(AL+(i+.5)*(c.width-AL)/atlasS.length)/c.width*r.width,clientY:r.top+((k+.5)*(c.height-AB)/atlasB.length)/c.height*r.height,bubbles:true}));window.__a=a;})()")
    await pg.wait_for_timeout(300); p0 = await pg.evaluate("pop"); await pg.evaluate("setRun(false);for(let i=0;i<__a[3]*3;i++)step()")
    verifica("atlasul regulilor: planorul regulii alese își păstrează celulele", await pg.evaluate("scene==='G'&&cubeRule.join('')===__a[0]") and p0 == await pg.evaluate("__a[2]") == await pg.evaluate("pop"), [p0, await pg.evaluate("pop")])
    # varietatea calibrată: cod -V, aceeași stare pe calea Rust și pe calea JavaScript
    h = await pg.evaluate("""(()=>{const run=core=>{const keep=CORE;if(!core)CORE=null;opts.wide=true;restart('E',22);CORE=keep;while(gen<480&&age<2400)step();return hashCur()+'/'+bodies.filter(b=>b.alive).map(b=>b.r).join(' ')};
      const a=run(true),b=run(false);opts.wide=false;return[a,b,parseCode('E-22-V').wide]})()""")
    verifica("varietatea calibrată: nucleul Rust și calea JavaScript dau același sistem", h[0] == h[1] and h[2], h)
    await pg.click("#narr"); verifica("povestitorul pornește sau spune că nu are voce", (await pg.inner_text("#narr")).startswith("Povestitor: "))
    verifica("laboratorul nu are erori JavaScript", not erori, erori[:3])

LIMBI = "fr it es pt de hu uk rmy tr crh ru sr sk bg hr el yi cs pl hy rue sq mk eo la".split()

async def limbi(ctx, cale, titlu_ro):
    """Fiecare dintre cele 25 de pachete se încarcă, schimbă titlul și nu produce erori; idișul trece pe dreapta-stânga."""
    pg = await ctx.new_page(); erori = []
    pg.on("pageerror", lambda e: erori.append(str(e)))
    await pg.goto("file://" + os.path.abspath(cale)); await pg.wait_for_timeout(300)
    rele = []
    for c in LIMBI:
        await pg.select_option("#lang", c)
        try:
            await pg.wait_for_function(f"I18N.lang==='{c}'", timeout=5000)
        except Exception:
            rele.append(c + ": pachetul nu s-a încărcat"); continue
        await pg.wait_for_timeout(120)
        t = (await pg.inner_text("h1")).replace("\n", " ")
        d = await pg.evaluate("document.documentElement.dir")
        if t == titlu_ro or (c == "yi") != (d == "rtl") or await pg.evaluate("document.documentElement.scrollWidth-window.innerWidth") > 2:
            rele.append(f"{c}: titlu {t!r}, dir {d}")
    await pg.select_option("#lang", "ro"); await pg.wait_for_timeout(150)
    verifica(f"cele 25 de pachete de limbă se aplică ({os.path.basename(cale)})", not rele and not erori, (rele + erori)[:4])
    verifica("întoarcerea la română reface textul sursă", (await pg.inner_text("h1")).replace("\n", " ") == titlu_ro, await pg.inner_text("h1"))
    await pg.evaluate("localStorage.clear()"); await pg.close()

async def pagina_clasica(ctx, cale):
    pg = await ctx.new_page(); erori = []
    pg.on("pageerror", lambda e: erori.append(str(e)))
    await pg.goto("file://" + os.path.abspath(cale)); await pg.wait_for_timeout(600)
    await pg.click("#play"); await pg.select_option("#pat", "gun"); await pg.click("#exp"); inainte = await pg.input_value("#rle")
    verifica("exportul tunului Gosper are forma canonică", "24bo$22bobo$12b2o6b2o12b2o$" in inainte.replace("\n", ""))
    for _ in range(4): await pg.click("#step")
    for _ in range(4): await pg.click("#undo")
    await pg.click("#exp")
    verifica("patru pași înainte și patru înapoi dau starea de plecare", await pg.input_value("#rle") == inainte)
    await pg.fill("#rle", "x = 3, y = 3, rule = B36/S23\nbob$2bo$3o!"); await pg.click("#imp")
    verifica("importul RLE schimbă și regula", await pg.input_value("#rule") == "B36/S23")
    await pg.fill("#rule", "B3/S23"); await pg.dispatch_event("#rule", "change")
    await pg.click("#clear"); await pg.select_option("#pat", "rpent"); await pg.click("#play")
    await pg.fill("#hlgen", "1103"); await pg.click("#hlgo"); await pg.wait_for_timeout(2000)
    verifica("HashLife: R-pentomino are 116 celule la generația 1103", "116 celule" in await pg.inner_text("#msg"), await pg.inner_text("#msg"))
    verifica("pagina clasică nu are erori JavaScript", not erori, erori[:2])

async def duel(ctx, cale):
    pg = await ctx.new_page(); erori = []
    pg.on("pageerror", lambda e: erori.append(str(e)))
    await pg.goto("file://" + os.path.abspath(cale)); await pg.wait_for_timeout(400)
    S = await pg.evaluate("(()=>{setRun(false);resetOpts();restart('E',22);while(!spaceAge&&gen<END)step();return spaceAge})()")
    async def decide(a, b):
        await pg.fill("#duela", a); await pg.fill("#duelb", b); await pg.click("#duelgo")
        await pg.wait_for_function("job===null&&!verifying&&/Câștig|Egalitate|fără câștigător|nu sunt|admite|nerecunoscut/.test(document.getElementById('duelres').textContent)", timeout=240000)
        return await pg.inner_text("#duelres")
    r = await decide(f"E-22||{S}", f"E-22||{S+9}")
    verifica("duel: scorul adevărat bate scorul fals (rejucat, nu crezut)", "Câștigă jucătorul 1" in r and "infirmat" in r, r)
    r = await decide(f"E-22||{S}", f"E-22||{S}")
    verifica("duel: două scoruri egale dau egalitate", "Egalitate" in r, r)
    r = await decide("E-22|1s1;2s1;3s1;4s1|500", f"E-22||{S}")
    verifica("duel: peste 3 intervenții este respins", "admite cel mult 3" in r, r)
    r = await decide(f"E-22||{S}", f"E-23||{S}")
    verifica("duel: universuri diferite sunt respinse", "nu sunt din același univers" in r, r)
    verifica("duel: fără erori JavaScript", not erori, erori[:2])
    await pg.close()

async def laborator2(ctx, cale):
    pg = await ctx.new_page(); erori = []
    pg.on("pageerror", lambda e: erori.append(str(e)))
    await pg.goto("file://" + os.path.abspath(cale)); await pg.wait_for_timeout(400)
    # grădini ale Edenului: predecesorul găsit rulează înainte exact în tipar
    await pg.fill("#edentarget", ".#.\n.#.\n.#."); await pg.click("#edengo")
    o = await pg.inner_text("#edenout")
    verifica("predecesor pentru blinker: găsit și verificat înainte", "verificat înainte: da" in o, o)
    # solver contra forță brută pe toate cele 16 tipare 2x2 cu margine 1 (P de 4x4)
    r = await pg.evaluate("""(()=>{const bad=[];
      const all=new Map();for(let m=0;m<65536;m++){const p=[0,1,2,3].map(y=>[0,1,2,3].map(x=>(m>>(y*4+x))&1));const f=lifeForward(p);
        // rezultat în ferestra 2x2 centrală (indici 3..4 în R, pentru P 4x4 cu inel 2) ȘI zero în rest
        let z=true,key='';for(let y=0;y<f.length;y++)for(let x=0;x<f[0].length;x++){const inside=y>=3&&y<=4&&x>=3&&x<=4;if(inside)key+=f[y][x];else if(f[y][x]){z=false}}
        if(z)all.set(key,true);}
      for(let t=0;t<16;t++){const T=[[t&1,(t>>1)&1],[(t>>2)&1,(t>>3)&1]];const key=''+T[0][0]+T[0][1]+T[1][0]+T[1][1];
        const r=lifePred(T,{margin:1});const has=all.has(key);if(!!r.pred!==has&&r.exhaustive!==!has)bad.push([t,!!r.pred,has]);
        if(r.pred){const f=lifeForward(r.pred);let k='';for(let y=3;y<=4;y++)for(let x=3;x<=4;x++)k+=f[y][x];if(k!==key)bad.push(['fwd',t]);}}
      return bad})()""")
    verifica("predecesori: soluția se potrivește cu forța brută pe toate tiparele 2×2", r == [], r)
    # praf cu conservare
    d = await pg.evaluate("(()=>{let lost=0;const h=new Set();for(let s=1;s<=400;s++){const r=dustRun(s);if(r.m0!==r.m1)lost++;h.add(r.clumps)}return[lost,h.size]})()")
    verifica("praf cu conservare: masa se păstrează exact în 400 de semințe, rezultate variate", d[0] == 0 and d[1] > 3, d)
    await pg.click("#dustmany"); await pg.wait_for_timeout(300)
    verifica("praf cu conservare: butonul raportează 400 de semințe fără masă pierdută", "400 de semințe" in await pg.inner_text("#dustout") and "pierdută: 0" in await pg.inner_text("#dustout"))
    # regula care desenează
    q = await pg.evaluate("""(()=>{const N=40,seed=[[21,20],[22,20],[20,21],[21,21],[21,22]];let R0=null,tg=null;for(const c of [[104,38],[8,28],[136,12],[40,12],[72,12]]){const t=lifeRun(seed,c[0],c[1],20,N);if(t.reduce((a,v)=>a+v,0)>=10&&!(c[0]===8&&c[1]===12)){R0=c;tg=t;break}}const r=searchRule(seed,tg,20,N,{seed:3});
      const chk=iou(lifeRun(seed,r.B,r.S,20,N),tg);return[r.iou,chk,r.name,R0+'']})()""")
    verifica("regula care desenează: găsește o regulă cu suprapunere ≥ 90% și raportul e adevărat", q[0] >= .9 and abs(q[0]-q[1]) < 1e-9, q)
    await pg.fill("#ruleseed", "###"); await pg.fill("#ruletarget", "#.#"); await pg.click("#rulego"); await pg.wait_for_timeout(1500)
    verifica("regula care desenează: interfața dă un răspuns", "suprapunere" in await pg.inner_text("#ruleout"), await pg.inner_text("#ruleout"))
    verifica("laborator 2: fără erori JavaScript", not erori, erori[:2])
    await pg.close()

async def main():
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=CHROME, args=["--no-sandbox"])
        ctx = await b.new_context(viewport={"width": 1200, "height": 900})
        print("Viața 3D"); await pagina_3d(ctx, sys.argv[1])
        print("Laborator"); await laborator(ctx, sys.argv[1])
        print("Exporturi"); await exporturi(ctx, sys.argv[1])
        print("Laborator 2"); await laborator2(ctx, sys.argv[1])
        print("Duel"); await duel(ctx, sys.argv[1])
        print("Offline"); await offline(b, sys.argv[1])
        print("Acces"); await acces(b, sys.argv[1]); await acces(b, sys.argv[2])
        print("Limbi"); await limbi(ctx, sys.argv[1], "VIAȚA 3D · SISTEMUL SOLAR"); await limbi(ctx, sys.argv[2], "JOCUL VIEȚII")
        print("Jocul Vieții clasic"); await pagina_clasica(ctx, sys.argv[2])
        tel = await b.new_context(viewport={"width": 390, "height": 844}, has_touch=True, is_mobile=True)
        pg = await tel.new_page(); await pg.goto("file://" + os.path.abspath(sys.argv[1])); await pg.wait_for_timeout(1500)
        print("Telefon (390×844)")
        verifica("pagina 3D nu depășește lățimea telefonului", await pg.evaluate("document.documentElement.scrollWidth<=window.innerWidth+1"), await pg.evaluate("document.documentElement.scrollWidth"))
        if len(sys.argv) > 3:
            await pg.screenshot(path=sys.argv[3])
        await b.close()
    print("\n" + ("Toate verificările au trecut." if not esecuri else f"{len(esecuri)} verificări au eșuat: " + "; ".join(esecuri)))
    sys.exit(1 if esecuri else 0)

asyncio.run(main())
