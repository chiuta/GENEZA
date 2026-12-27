#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""Construiește pagina de prezentare GENEZA: site/index.html și site/<cod>/index.html pentru fiecare limbă.

Textele vin din site/i18n/<cod>.json. Capturile din site/img sunt făcute cu aplicațiile reale (română și engleză,
singurele limbi ale interfeței). Aplicațiile din site/app sunt copiate din dist/ (după `make`).
Pagina nu încarcă nimic din exterior; politica de securitate (CSP) se leagă de hash-urile stilului și ale scripturilor.
Familia vizuală: paginile aplicațiilor Rust de pe chiuta.ro (fond de noapte, accent galben, titluri cu serife).

  python3 site/build.py            construiește
  python3 site/build.py --strict   eșuează dacă lipsește o limbă
"""
import base64, hashlib, html, json, pathlib, re, shutil, sys

ROOT = pathlib.Path(__file__).resolve().parent
CODES = ["ro", "en", "fr", "it", "es", "pt", "de", "hu", "uk", "rmy", "tr", "crh", "ru", "sr", "sk", "bg", "hr", "el",
         "yi", "cs", "pl", "hy", "rue", "sq", "mk", "eo", "la"]
RTL = {"yi"}
REPO = "https://github.com/chiuta/GENEZA"
FEATURES = ["emerge", "life", "belt", "time", "daily", "obs", "fly", "classic"]
SHOTS = ["sistem", "laborator", "clasic"]
TABS = ["tab_system", "tab_lab", "tab_classic"]
ALTS = ["shot_system", "shot_lab", "shot_classic"]

ICONS = {
    "emerge": '<circle cx="24" cy="24" r="6"/><ellipse cx="24" cy="24" rx="19" ry="8"/><circle cx="41" cy="20" r="2.5" fill="currentColor"/>',
    "life": '<rect x="8" y="8" width="9" height="9"/><rect x="20" y="20" width="9" height="9"/><rect x="32" y="20" width="9" height="9"/><rect x="20" y="32" width="9" height="9"/><rect x="8" y="32" width="9" height="9"/>',
    "belt": '<path d="M6 38V10"/><path d="M6 38h36"/><path d="M12 38V18M18 38V14M24 38v-4M30 38V16M36 38V22"/>',
    "time": '<circle cx="24" cy="24" r="16"/><path d="M24 14v10l-7 5"/><path d="M8 12 5 20l8-1"/>',
    "daily": '<rect x="7" y="10" width="34" height="30" rx="3"/><path d="M7 19h34M16 6v8M32 6v8"/><path d="m18 29 4 4 8-8"/>',
    "obs": '<path d="M5 16h10l3 12h4l3-9h4l3 9h11"/><circle cx="24" cy="38" r="3"/>',
    "fly": '<path d="M24 12c-6-8-18-6-16 5 1 6 8 8 16 7-8 1-13 5-11 11 2 5 9 3 11-4"/><path d="M24 12c6-8 18-6 16 5-1 6-8 8-16 7 8 1 13 5 11 11-2 5-9 3-11-4"/><path d="M24 10v30"/>',
    "classic": '<path d="M8 8h32v32H8z"/><path d="M8 18.7h32M8 29.3h32M18.7 8v32M29.3 8v32"/><rect x="20.7" y="10" width="6.6" height="6.6" fill="currentColor"/><rect x="31.3" y="20.7" width="6.6" height="6.6" fill="currentColor"/><rect x="10" y="31.3" width="6.6" height="6.6" fill="currentColor"/><rect x="20.7" y="31.3" width="6.6" height="6.6" fill="currentColor"/><rect x="31.3" y="31.3" width="6.6" height="6.6" fill="currentColor"/>',
    "code": '<path d="M9 9h12v12H9zM27 9h12v12H27zM9 27h12v12H9z"/><path d="M27 27h5v5h-5zM34 34h5v5h-5zM34 27h5M27 39h5"/>',
    "core": '<path d="M24 5 41 14.5v19L24 43 7 33.5v-19z"/><path d="M24 24 41 14.5M24 24 7 14.5M24 24v19"/>',
    "open": '<circle cx="24" cy="24" r="17"/><path d="M24 15v10"/><circle cx="24" cy="32" r="1.6" fill="currentColor"/>',
}

data = {}
for c in CODES:
    p = ROOT / "i18n" / f"{c}.json"
    if p.exists():
        data[c] = json.loads(p.read_text(encoding="utf8"))
missing = [c for c in CODES if c not in data]
if missing:
    print("lipsesc limbile:", ", ".join(missing), file=sys.stderr)
    if "--strict" in sys.argv:
        sys.exit(1)
CODES = [c for c in CODES if c in data]
keys = set(data["en"])
for c, d in data.items():
    if set(d) != keys:
        sys.exit(f"{c}: chei diferite de en: {sorted(set(d) ^ keys)}")
    gol = [k for k, v in d.items() if not str(v).strip()]
    if gol:
        sys.exit(f"{c}: texte goale: {gol}")

# aplicațiile, copiate din dist/ când există
for nume in ("viata3d.html", "jocul-vietii.html", "sw.js"):
    src = ROOT.parent / "dist" / nume
    if src.exists():
        (ROOT / "app").mkdir(exist_ok=True)
        shutil.copyfile(src, ROOT / "app" / nume)
# politica de conținut a aplicațiilor: scripturile din pagină sunt permise numai prin amprenta lor SHA-256,
# pachetele de limbă din lang/ prin 'self'; nucleul Rust cere 'wasm-unsafe-eval'
for nume in ("viata3d.html", "jocul-vietii.html"):
    pag = ROOT / "app" / nume
    if not pag.exists():
        continue
    text = pag.read_bytes().decode("utf8")
    text = re.sub(r'<meta http-equiv="Content-Security-Policy"[^>]*>\n?', "", text)
    amprente = " ".join("'sha256-" + base64.b64encode(hashlib.sha256(m.group(2).encode("utf8")).digest()).decode() + "'"
                        for m in re.finditer(r"<script\b([^>]*)>(.*?)</script>", text, re.S) if "application/" not in m.group(1))
    csp = ("default-src 'none'; script-src 'self' 'wasm-unsafe-eval' " + amprente + "; style-src 'unsafe-inline'; "
           "img-src 'self' data: blob:; media-src blob: data:; font-src data:; connect-src 'self' https://geneza.chiuta.ro; worker-src 'self'; "
           "manifest-src 'self'; base-uri 'none'; form-action 'none'")
    text, n = re.subn(r"(<meta charset=[^>]*>\n?)", lambda m: m.group(1) + f'<meta http-equiv="Content-Security-Policy" content="{csp}">\n',
                      text, count=1, flags=re.I)
    if n != 1:
        sys.exit(f"{nume}: lipsește <meta charset>, politica de conținut nu a putut fi adăugată")
    pag.write_bytes(text.encode("utf8"))
# app.json: singurul fișier citit de butonul „Caută versiune nouă”, numai la apăsare; în site/ și în rădăcină,
# ca https://geneza.chiuta.ro/app.json să existe în ambele feluri de publicare (ramură sau artefactul site/)
versiune = re.search(r'^version = "([^"]+)"$', (ROOT.parent / "crates" / "viata" / "Cargo.toml").read_text(encoding="utf8"), re.M).group(1)
for dosar in (ROOT, ROOT.parent):
    (dosar / "app.json").write_bytes((json.dumps({"name": "GENEZA", "version": versiune}) + "\n").encode("utf8"))
# pachetele de limbă ale aplicațiilor stau lângă ele
if (ROOT.parent / "dist" / "lang").exists():
    shutil.rmtree(ROOT / "app" / "lang", ignore_errors=True)
    shutil.copytree(ROOT.parent / "dist" / "lang", ROOT / "app" / "lang")

CSS = """
:root{--night:#07182a;--plate:#0f2a43;--ink:#eaf3fb;--ink2:#a9c3da;--line:#24425f;--sun:#ffc933;--sun2:#ffd75c;
--paper:#eef3f8;--card:#fff;--pink:#0b2038;--pink2:#38506a;--pline:#bccddd;--focus:#0b3a66;
--serif:"Iowan Old Style","Palatino Linotype",Palatino,"Book Antiqua","Noto Serif",Georgia,serif;
--sans:system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue","Noto Sans",Arial,sans-serif;
--mono:ui-monospace,"Cascadia Mono","SF Mono",Consolas,"Liberation Mono",monospace}
@media(prefers-color-scheme:dark){:root{--paper:#0a1c30;--card:#0f2a43;--pink:#eaf3fb;--pink2:#bcd1e5;--pline:#2f5578;--focus:#ffc933}}
*,*::before,*::after{box-sizing:border-box}
html{scroll-behavior:smooth;-webkit-text-size-adjust:100%}
body{margin:0;background:var(--paper);color:var(--pink);font:1.0625rem/1.6 var(--sans)}
h1,h2,h3,p{margin:0}a{color:inherit}
:focus-visible{outline:3px solid var(--focus);outline-offset:3px;border-radius:3px}
.hero :focus-visible,.foot :focus-visible{outline-color:var(--sun)}
.skip{position:absolute;inset-inline-start:.75rem;top:-4rem;z-index:50;background:var(--sun);color:#0b2038;padding:.6rem 1rem;border-radius:6px;font-weight:650;text-decoration:none}
.skip:focus{top:.75rem}
.wrap{width:min(78rem,100% - 2.5rem);margin-inline:auto}
.hero{position:relative;background:var(--night);color:var(--ink);overflow:hidden;isolation:isolate}
.hero::before{content:"";position:absolute;inset:0;z-index:-2;background-image:radial-gradient(rgba(169,195,218,.5) 1px,transparent 1.4px),radial-gradient(rgba(169,195,218,.28) 1px,transparent 1.2px);background-size:97px 89px,61px 73px;background-position:0 0,31px 47px;opacity:.5}
.hero::after{content:"";position:absolute;width:60rem;height:60rem;inset-inline-end:-16rem;top:-20rem;z-index:-1;border-radius:50%;background:radial-gradient(circle,rgba(255,201,51,.17),rgba(255,201,51,0) 62%)}
.top{display:flex;flex-wrap:wrap;gap:1rem 1.5rem;align-items:center;justify-content:space-between;padding:1.25rem 0}
.mark{display:flex;align-items:center;gap:.7rem;text-decoration:none;font:600 1.15rem/1 var(--serif);letter-spacing:.2em}
.mark svg{width:2rem;height:2rem}
.nav{display:flex;flex-wrap:wrap;gap:.4rem 1.2rem;align-items:center}
.nav a{color:var(--ink2);text-decoration:none;font-size:.95rem}.nav a:hover{color:var(--ink)}
.langs{display:flex;flex-wrap:wrap;gap:.3rem;margin:0;padding:0;list-style:none}
.langs a{display:inline-flex;align-items:center;justify-content:center;font:600 .78rem/1 var(--sans);letter-spacing:.04em;min-width:2.5rem;min-height:2.5rem;padding:.35rem .5rem;border-radius:999px;border:1px solid var(--line);color:var(--ink2);text-decoration:none}
.langs a:hover{border-color:var(--ink2);color:var(--ink)}
.langs a[aria-current="true"]{background:var(--sun);border-color:var(--sun);color:#0b2038}
.hero-grid{display:grid;gap:2.5rem;padding:1.5rem 0 4.5rem;align-items:center}.hero-grid>*{min-width:0}
@media(min-width:64rem){.hero-grid{grid-template-columns:minmax(0,5fr) minmax(0,7fr);padding:2.5rem 0 6rem;gap:3.5rem}}
.title{font:600 clamp(2.9rem,10.5vw,5.2rem)/.95 var(--serif);letter-spacing:.1em;overflow-wrap:anywhere}
.title span{color:var(--sun)}
.tag{font:400 clamp(1.3rem,2.5vw,1.8rem)/1.3 var(--serif);margin-top:1.4rem;max-width:24ch}
.sub{margin-top:1.1rem;max-width:44ch;color:var(--ink2)}
.cta{display:flex;flex-wrap:wrap;gap:.8rem;margin-top:2rem}
.btn{display:inline-flex;align-items:center;gap:.55rem;min-height:3rem;max-width:100%;padding:.7rem 1.3rem;border-radius:8px;font:650 1rem/1.2 var(--sans);text-decoration:none;border:1.5px solid transparent;cursor:pointer}
.btn-sun{background:var(--sun);color:#0b2038}.btn-sun:hover{background:var(--sun2)}
.btn-line{border-color:var(--ink2);color:var(--ink);background:transparent}.btn-line:hover{border-color:var(--ink);background:rgba(234,243,251,.08)}
.plate{background:linear-gradient(180deg,rgba(19,50,80,.86),rgba(15,42,67,.92));border:1px solid var(--line);border-radius:6px;box-shadow:0 30px 80px -30px rgba(0,0,0,.7),inset 0 0 0 5px rgba(7,24,42,.5),inset 0 0 0 6px var(--line);padding:1.2rem 1.2rem 1rem}
.stage{display:block;width:100%;height:auto;aspect-ratio:72/46;border-radius:4px;background:#040b14}
.steps{display:flex;flex-wrap:wrap;gap:.4rem;margin:.9rem 0 .2rem;padding:0;list-style:none}
.steps button{font:600 .875rem var(--sans);min-height:2.5rem;padding:.35rem .9rem;border-radius:999px;border:1px solid var(--line);background:transparent;color:var(--ink2);cursor:pointer;display:inline-flex;gap:.5rem;align-items:center}
.steps button b{display:grid;place-items:center;width:1.4rem;height:1.4rem;border-radius:50%;background:var(--line);color:var(--ink);font-size:.75rem}
.steps button[aria-current="true"]{border-color:var(--sun);color:var(--ink)}
.steps button[aria-current="true"] b{background:var(--sun);color:#0b2038}
.cap{margin-top:.6rem;min-height:3.2em;color:var(--ink);font-size:1rem;line-height:1.5}
.ctl{display:flex;align-items:center;gap:.9rem;margin-top:.4rem;color:var(--ink2);font-size:.875rem}
.ctl button{flex:none;min-height:2.5rem;padding:.3rem 1rem;border-radius:999px;border:1.5px solid var(--ink2);background:transparent;color:var(--ink);font:600 .875rem var(--sans);cursor:pointer}
.ctl button:hover{border-color:var(--sun);color:var(--sun)}
section{padding:5.5rem 0}
.h2{font:600 clamp(1.9rem,4.2vw,3rem)/1.1 var(--serif);max-width:22ch}
.lead{margin-top:1.1rem;max-width:58ch;color:var(--pink2);font-size:1.125rem}
.band{background:var(--card);border-block:1px solid var(--pline);padding:3.2rem 0}
.stats{display:grid;grid-template-columns:repeat(2,1fr);gap:2rem 1.5rem}
@media(min-width:48rem){.stats{grid-template-columns:repeat(4,1fr)}}
.stat b{display:block;font:600 clamp(2.4rem,5vw,3.6rem)/1 var(--serif);font-variant-numeric:lining-nums tabular-nums}
.stat span{display:block;margin-top:.4rem;color:var(--pink2);font-size:.9375rem;max-width:20ch}
.promises{display:grid;gap:0;margin-top:3rem;border-top:1px solid var(--pline)}
@media(min-width:56rem){.promises{grid-template-columns:repeat(3,1fr)}}
.promise{padding:2rem 0 .5rem}
@media(min-width:56rem){.promise{padding:2rem 2rem .5rem 0}.promise+.promise{padding-inline-start:2rem;border-inline-start:1px solid var(--pline)}}
.ico{width:2.6rem;height:2.6rem;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round;color:var(--pink)}
.promise h3{font:600 1.45rem/1.2 var(--serif);margin-top:1rem}
.promise p{margin-top:.6rem;color:var(--pink2)}
.grid{display:grid;gap:1rem;margin-top:2.6rem;grid-template-columns:repeat(auto-fit,minmax(16rem,1fr))}
.fc{background:var(--card);border:1px solid var(--pline);border-radius:10px;padding:1.3rem 1.3rem 1.2rem}
.fc .ico{width:2.2rem;height:2.2rem}
.fc h3{font:600 1.15rem/1.25 var(--serif);margin-top:.8rem}
.fc p{margin-top:.45rem;color:var(--pink2);font-size:.975rem}
.studio{background:var(--card);border-block:1px solid var(--pline)}
.studio-grid{display:grid;gap:3rem;align-items:center}.studio-grid>*{min-width:0}
@media(min-width:64rem){.studio-grid{grid-template-columns:minmax(0,4fr) minmax(0,8fr)}}
.tabs{display:flex;flex-wrap:wrap;gap:.4rem;margin:0 0 .9rem;padding:0;list-style:none}
.tabs button{font:600 .9375rem var(--sans);min-height:2.6rem;padding:.4rem 1.1rem;border-radius:8px;border:1px solid var(--pline);background:transparent;color:var(--pink);cursor:pointer}
.tabs button[aria-selected="true"]{background:var(--pink);color:var(--paper);border-color:var(--pink)}
.shotbox{border:1px solid var(--pline);border-radius:10px;overflow:hidden;box-shadow:0 30px 70px -35px rgba(5,20,40,.55);background:#f3f0ea;direction:ltr}
.bar{display:flex;align-items:center;gap:.4rem;padding:.55rem .8rem;background:#0f2a43;border-bottom:1px solid #24425f}
.bar i{width:.65rem;height:.65rem;border-radius:50%;background:#2f5578}
.bar code{margin-inline-start:.7rem;font:.8rem var(--mono);color:#a9c3da;background:#0a1c30;border-radius:5px;padding:.15rem .7rem}
.shotbox img{display:block;width:100%;height:auto}
.shotbox img[hidden]{display:none}
.found{counter-reset:f;list-style:none;margin:2.6rem 0 0;padding:0;display:grid;gap:0;border-top:1px solid var(--pline);max-width:62rem}
.found li{counter-increment:f;display:grid;grid-template-columns:3.2rem 1fr;gap:1rem;padding:1.3rem 0;border-bottom:1px solid var(--pline);font-size:1.125rem}
.found li::before{content:counter(f);font:600 2rem/1 var(--serif);color:var(--pink2)}
.ticks{list-style:none;margin:2rem 0 0;padding:0;display:grid;gap:.8rem;max-width:54rem}
.ticks li{position:relative;padding-inline-start:1.5rem;color:var(--pink2)}
.ticks li::before{content:"";position:absolute;inset-inline-start:0;top:.62em;width:.55rem;height:.55rem;border-radius:50%;background:var(--pline)}
.ticks li:first-child::before{background:#2c9c5a}
.code{margin-top:1.4rem;max-width:56rem}
.code h3{font:650 1rem var(--sans);margin-bottom:.5rem}
.pre{position:relative;background:#0a1c30;color:#eaf3fb;border-radius:8px;padding:1rem 4.8rem 1rem 1.1rem;font:.9rem/1.7 var(--mono);white-space:pre-wrap;overflow-wrap:anywhere;border:1px solid #24425f;direction:ltr;text-align:left;margin:0}
.copy{position:absolute;right:.55rem;top:.55rem;min-height:2.3rem;padding:.2rem .8rem;border-radius:6px;border:1px solid #3d6486;background:#0f2a43;color:#eaf3fb;font:600 .8125rem var(--sans);cursor:pointer}
.copy:hover{border-color:var(--sun)}
.two{display:grid;gap:3rem}@media(min-width:56rem){.two{grid-template-columns:1fr 1fr}}
.gap{margin-top:4rem}
.two p{margin-top:1rem;color:var(--pink2);max-width:52ch}
.foot{background:var(--night);color:var(--ink2);padding:3rem 0;font-size:.95rem}
.foot .wrap{display:flex;flex-wrap:wrap;gap:1rem 2rem;justify-content:space-between;align-items:center}
.foot a{color:var(--ink)}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}}
"""

# Ilustrația din antet: un automat mic pe grilă polară, cu patru vârste. Nu este automatul aplicației.
JS_HERO = r"""
(function(){
var cv=document.getElementById('stage');if(!cv)return;var x=cv.getContext('2d'),W=cv.width,H=cv.height;
var R=30,S=96,N=R*S,a=new Uint8Array(N),b=new Uint8Array(N),z=new Float32Array(N),off=new Float32Array(R),om=new Float32Array(R);
for(var r=0;r<R;r++)om[r]=1.1/Math.pow(r+3,1.5);
var seed=7;function rnd(){seed=seed+0x6D2B79F5|0;var t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
var PL=[[6,.6,'#e8c98a'],[9,.75,'#4f9dff'],[12,.6,'#e0623a'],[17,1.6,'#e3b98c'],[22,1.3,'#ecd9a0'],[27,1,'#9fe6e6']],pa=[];
var stage=0,t=0,sun=0,flat=1,run=true,LEN=[70,70,90,80];
function reset(){for(var i=0;i<N;i++){a[i]=rnd()<.34?1:0;z[i]=(rnd()*2-1)}sun=0;flat=1;pa=PL.map(function(p){return rnd()*6.283});}
function goto(s){reset();stage=0;t=0;var guard=0;while(stage<s&&guard++<400)tick();draw();mark();}
function tick(){
 for(var r=0;r<R;r++){off[r]+=om[r];for(var j=0;j<S;j++){var n=0,i=r*S+j;
  for(var dr=-1;dr<=1;dr++){var rr=r+dr;if(rr<0||rr>=R)continue;for(var dj=-1;dj<=1;dj++){if(!dr&&!dj)continue;n+=a[rr*S+(j+dj+S)%S];}}
  var v=a[i]?(n>=2&&n<=4):(n===3);
  if(stage===0&&!v&&rnd()<.012)v=1;
  if(stage>=1&&v&&r<4+sun&&rnd()<.25)v=0;
  if(stage>=2){for(var k=0;k<PL.length;k++)if(Math.abs(r-PL[k][0])<=(PL[k][1]>1?2:1)&&rnd()<.22)v=0;if(r<8&&rnd()<.06)v=0;if(!v&&r>12&&r<16&&rnd()<.02)v=1;}
  if(stage===3&&r<sun*1.1+1)v=0;
  b[i]=v?1:0;}}
 var q=a;a=b;b=q;t++;
 if(stage===1){flat=Math.max(.12,flat-.014);sun=Math.min(2.2,sun+.035);}
 if(stage===2){flat=.12;sun=2.2;}
 if(stage===3){sun=Math.min(9.5,sun+.11);}
 if(t>=LEN[stage]){t=0;stage++;if(stage>3){stage=0;reset();}mark();}
}
function P(rad,ang,zz){var X=rad*Math.cos(ang),Y=rad*Math.sin(ang),k=W/68;return[W/2+X*k,H/2+(Y*.42-zz*.9)*k,Y];}
function draw(){
 x.globalCompositeOperation='source-over';x.fillStyle='#040b14';x.fillRect(0,0,W,H);
 var back=[],front=[];
 for(var r=0;r<R;r++)for(var j=0;j<S;j++){var i=r*S+j;if(!a[i])continue;var p=P(r+3,j*6.283/S+off[r],z[i]*4*flat);(p[2]<0?back:front).push(p[0],p[1],r);}
 function cells(l){x.globalCompositeOperation='lighter';for(var k=0;k<l.length;k+=3){var r=l[k+2],hab=stage>=2&&stage<3&&r>=8&&r<=10;x.fillStyle=hab?'hsla(135,80%,58%,.75)':'hsla('+(28+185*r/(R-1))+',85%,62%,.62)';x.fillRect(l[k]-2.5,l[k+1]-2.5,5,5);}}
 function bodies(side){x.globalCompositeOperation='source-over';if(stage<2)return;for(var k=0;k<PL.length;k++){if(stage===3&&PL[k][0]+3<sun+1)continue;var ang=pa[k]+off[PL[k][0]],p=P(PL[k][0]+3,ang,0);if((p[2]<0)!==side)continue;x.fillStyle=PL[k][2];x.beginPath();x.arc(p[0],p[1],PL[k][1]*W/150+3,0,7);x.fill();}}
 cells(back);bodies(true);
 if(sun>0){var c=stage===3?[255,120,70]:stage===1?[190,90,50]:[255,214,110],rr=sun*W/68;x.globalCompositeOperation='lighter';
  var g=x.createRadialGradient(W/2,H/2,rr*.2,W/2,H/2,rr*2.6+8);g.addColorStop(0,'rgba('+c+',.95)');g.addColorStop(.38,'rgba('+c+',.55)');g.addColorStop(1,'rgba('+c+',0)');x.fillStyle=g;x.beginPath();x.arc(W/2,H/2,rr*2.6+8,0,7);x.fill();}
 cells(front);bodies(false);
}
var btns=[].slice.call(document.querySelectorAll('.steps button')),cap=document.getElementById('cap'),pp=document.getElementById('pp');
function mark(){btns.forEach(function(e,i){e.setAttribute('aria-current',i===stage?'true':'false')});if(cap)cap.textContent=btns[stage]?btns[stage].getAttribute('data-cap'):'';}
btns.forEach(function(e,i){e.addEventListener('click',function(){goto(i);});});
function label(){pp.textContent=run?pp.getAttribute('data-pause'):pp.getAttribute('data-play');}
pp.addEventListener('click',function(){run=!run;label();});
var last=0;function loop(ts){if(run&&ts-last>95){last=ts;tick();draw();}requestAnimationFrame(loop);}
reset();mark();
if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches){run=false;goto(2);for(var i=0;i<60;i++)tick();draw();mark();}
label();draw();requestAnimationFrame(loop);
})();
"""

JS_UI = r"""
(function(){
var tabs=[].slice.call(document.querySelectorAll('.tabs button')),imgs=[].slice.call(document.querySelectorAll('.shotbox img'));
tabs.forEach(function(t,i){t.addEventListener('click',function(){tabs.forEach(function(o,k){o.setAttribute('aria-selected',k===i?'true':'false');imgs[k].hidden=k!==i;});});});
[].slice.call(document.querySelectorAll('.copy')).forEach(function(b){b.addEventListener('click',function(){var t=b.parentNode.querySelector('code').textContent,done=function(){var o=b.textContent;b.textContent=b.getAttribute('data-done');setTimeout(function(){b.textContent=o},1400)};
 if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(done,function(){});});});
})();
"""


def js_redirect(codes):
    # doar pagina-rădăcină: trimite vizitatorul la limba browserului, dacă există
    return ("(function(){var C=" + json.dumps(codes) + ";if(/[?&]stay/.test(location.search))return;"
            "var nav=(navigator.languages||[navigator.language||'']).map(function(l){return l.toLowerCase().split('-')[0]})"
            ".filter(function(l){return C.indexOf(l)>-1})[0];if(nav&&nav!=='en')location.replace(nav+'/');})();")


def h(s):
    return html.escape(str(s), quote=True)


def sri(s):
    return "'sha256-" + base64.b64encode(hashlib.sha256(s.encode("utf8")).digest()).decode() + "'"


def svg(name, cls="ico"):
    return f'<svg class="{cls}" viewBox="0 0 48 48" aria-hidden="true">{ICONS[name]}</svg>'


MARK = ('<svg viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="12" fill="#07182a"/>'
        '<ellipse cx="32" cy="32" rx="25" ry="10" fill="none" stroke="#3987e5" stroke-width="3"/>'
        '<circle cx="32" cy="32" r="8" fill="#ffc933"/><rect x="50" y="24" width="6" height="6" fill="#eaf3fb"/>'
        '<rect x="9" y="35" width="5" height="5" fill="#eaf3fb"/></svg>')
FAVICON = "data:image/svg+xml," + __import__("urllib.parse").parse.quote(MARK.replace(' aria-hidden="true"', ' xmlns="http://www.w3.org/2000/svg"'))

CODE1 = "git clone https://github.com/chiuta/GENEZA\ncd GENEZA\nmake          # dist/viata3d.html, dist/jocul-vietii.html\nmake test"
CODE2 = ("./target/release/recensamant --seminte 400\n./target/release/recensamant --planete 9 --giganti 3\n"
         "./target/release/planor3d --regula 5766 --toate\n./target/release/ciocniri\n./target/release/viata --hashlife 1000000 --rle tipar.rle")


def page(code, fixed):
    t = data[code]
    pre = "../" if fixed else ""
    shot_lang = "ro" if code == "ro" else "en"
    scripts = [JS_HERO, JS_UI] + ([] if fixed else [js_redirect(CODES)])
    csp = (f"default-src 'none'; style-src {sri(CSS)}; script-src {' '.join(sri(s) for s in scripts)}; "
           "img-src 'self' data:; base-uri 'none'; form-action 'none'")
    langs = "".join(
        f'<li><a href="{pre}{c}/" lang="{c}" hreflang="{c}" title="{h(data[c]["lang_name"])}"'
        f'{" aria-current=\"true\"" if c == code and fixed else ""}>{c.upper()}</a></li>' for c in CODES)
    alt = "".join(f'<link rel="alternate" hreflang="{c}" href="https://geneza.chiuta.ro/{c}/">' for c in CODES)
    steps = "".join(
        f'<li><button type="button" data-cap="{h(t[f"stage{i}"])}" aria-current="{"true" if i == 1 else "false"}"><b>{i}</b>{h(t[f"step{i}"])}</button></li>'
        for i in range(1, 5))
    feats = "".join(f'<div class="fc">{svg(f)}<h3>{h(t[f"f_{f}_t"])}</h3><p>{h(t[f"f_{f}_d"])}</p></div>' for f in FEATURES)
    tabs = "".join(f'<li role="presentation"><button type="button" role="tab" aria-selected="{"true" if i == 0 else "false"}">{h(t[k])}</button></li>' for i, k in enumerate(TABS))
    shots = "".join(
        f'<img src="{pre}img/{shot_lang}_{s}.webp" width="1280" height="800" alt="{h(t[ALTS[i]])}"{"" if i == 0 else " hidden"}{"" if i == 0 else " loading=\"lazy\""}>'
        for i, s in enumerate(SHOTS))
    stats = "".join(f'<div class="stat"><b>{n}</b><span>{h(t[k])}</span></div>' for n, k in (("2", "stat1"), ("45", "stat2"), ("250", "stat3"), ("0", "stat4")))
    proms = "".join(f'<div class="promise">{svg(ic)}<h3>{h(t[a])}</h3><p>{h(t[b])}</p></div>'
                    for ic, a, b in (("code", "p1t", "p1d"), ("core", "p2t", "p2d"), ("open", "p3t", "p3d")))
    found = "".join(f"<li><span>{h(t[k])}</span></li>" for k in ("r1", "r2", "r3", "r4"))
    ticks = "".join(f"<li>{h(t[k])}</li>" for k in ("n1", "n2", "n3", "n4"))

    def pre_block(title, code_text):
        return (f'<div class="code"><h3>{h(title)}</h3><pre class="pre"><code>{h(code_text)}</code>'
                f'<button type="button" class="copy" data-done="{h(t["copied"])}">{h(t["copy"])}</button></pre></div>')

    return f"""<!doctype html>
<html lang="{code if fixed else 'en'}" dir="{'rtl' if code in RTL and fixed else 'ltr'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="dark light">
<meta http-equiv="Content-Security-Policy" content="{csp}">
<title>{h(t['meta_title'])}</title>
<meta name="description" content="{h(t['meta_desc'])}">
<meta property="og:title" content="{h(t['meta_title'])}">
<meta property="og:description" content="{h(t['meta_desc'])}">
<meta property="og:image" content="https://geneza.chiuta.ro/img/en_sistem.webp">
<link rel="canonical" href="https://geneza.chiuta.ro/{code + '/' if fixed else ''}">
{alt}
<link rel="icon" href="{FAVICON}">
<style>{CSS}</style>
</head>
<body>
<a class="skip" href="#main">{h(t['skip'])}</a>
<header class="hero">
<div class="wrap">
<div class="top">
<a class="mark" href="{pre}{code + '/' if fixed else ''}">{MARK}<span>GENEZA</span></a>
<nav class="nav" aria-label="GENEZA"><a href="#apps">{h(t['nav_apps'])}</a><a href="#lab">{h(t['nav_lab'])}</a><a href="#found">{h(t['nav_found'])}</a><a href="#build">{h(t['nav_build'])}</a><a href="{REPO}">GitHub</a></nav>
</div>
<nav aria-label="{h(t['nav_lang'])}"><ul class="langs">{langs}</ul></nav>
<div class="hero-grid">
<div>
<h1 class="title">GENE<span>ZA</span></h1>
<p class="tag">{h(t['tagline'])}</p>
<p class="sub">{h(t['hero_sub'])}</p>
<div class="cta"><a class="btn btn-sun" href="{pre}app/viata3d.html?lang={code}">{h(t['cta_open'])}</a><a class="btn btn-line" href="{pre}app/jocul-vietii.html?lang={code}">{h(t['cta_classic'])}</a><a class="btn btn-line" href="{REPO}">{h(t['cta_source'])}</a></div>
</div>
<div class="plate">
<canvas id="stage" class="stage" width="720" height="460" role="img" aria-label="{h(t['plate_h'])}"></canvas>
<ol class="steps">{steps}</ol>
<p class="cap" id="cap" aria-live="polite">{h(t['stage1'])}</p>
<div class="ctl"><button type="button" id="pp" data-pause="{h(t['ctl_pause'])}" data-play="{h(t['ctl_play'])}">{h(t['ctl_pause'])}</button><span>{h(t['plate_note'])}</span></div>
</div>
</div>
</div>
</header>
<main id="main">
<div class="band"><div class="wrap"><div class="stats">{stats}</div></div></div>
<section><div class="wrap"><h2 class="h2">{h(t['prom_h'])}</h2><div class="promises">{proms}</div></div></section>
<section class="studio" id="apps"><div class="wrap"><div class="studio-grid">
<div><h2 class="h2">{h(t['studio_h'])}</h2><p class="lead">{h(t['studio_d'])}</p></div>
<div><ul class="tabs" role="tablist">{tabs}</ul><div class="shotbox"><div class="bar"><i></i><i></i><i></i><code>geneza.chiuta.ro/app/</code></div>{shots}</div></div>
</div></div></section>
<section id="lab"><div class="wrap"><h2 class="h2">{h(t['sec_features'])}</h2><div class="grid">{feats}</div></div></section>
<section class="studio" id="found"><div class="wrap"><h2 class="h2">{h(t['found_h'])}</h2><p class="lead">{h(t['found_d'])}</p><ol class="found">{found}</ol>
<h2 class="h2 gap">{h(t['not_h'])}</h2><ul class="ticks">{ticks}</ul></div></section>
<section id="build"><div class="wrap"><h2 class="h2">{h(t['how_h'])}</h2><p class="lead">{h(t['how_d'])}</p>{pre_block(t['how1_t'], CODE1)}{pre_block(t['how2_t'], CODE2)}</div></section>
<section class="studio"><div class="wrap"><div class="two">
<div><h2 class="h2">{h(t['sec_cleanroom'])}</h2><p>{h(t['cleanroom_d'])}</p></div>
<div><h2 class="h2">{h(t['sec_langs'])}</h2><p>{h(t['langs_d'])}</p></div>
</div></div></section>
</main>
<footer class="foot"><div class="wrap"><span>GENEZA · Apache-2.0 · {h(t['foot_version'])}</span><span>{h(t['foot_family'])} <a href="https://chiuta.ro">chiuta.ro</a> · <a href="{REPO}">GitHub</a></span></div></footer>
<script>{JS_HERO}</script>
<script>{JS_UI}</script>{'' if fixed else '<script>' + js_redirect(CODES) + '</script>'}
</body>
</html>
"""


(ROOT / "index.html").write_text(page("en", False), encoding="utf8")
for c in CODES:
    (ROOT / c).mkdir(exist_ok=True)
    (ROOT / c / "index.html").write_text(page(c, True), encoding="utf8")
print(f"site: {len(CODES)} limbi, {len(keys)} texte fiecare")
