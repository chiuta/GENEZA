"use strict";
/* ---------- Laboratorul, a doua parte: export, cronică, fișă de lucru — SPDX-License-Identifier: Apache-2.0 ---------- */
const saveBlob=(name,type,data)=>{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([data],{type}));a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},500);};

/* Cronica universului: evenimentele sunt prinse la fiecare pas, nu doar la fiecare cadru */
let chron=[],chronLast="";
{const _step=step,_restart=restart;
 step=function(){_step();if(lastEvent&&lastEvent!==chronLast){chronLast=lastEvent;if(!/^(Protosoarele încă|Discul încă)/.test(lastEvent)&&chron.length<400)chron.push([gen,lastEvent]);}};
 restart=function(){chron=[];chronLast="";return _restart.apply(this,arguments);};}
function chronicleText(){
  const L=chron.map(e=>"- "+tr("generația")+" "+e[0]+": "+tr(e[1]));
  return"# "+tr("Cronica universului")+" "+universeCode()+"\n\n"+(L.length?L.join("\n"):tr("Încă nu s-a întâmplat nimic notabil."))+"\n";
}
$("chronmk").onclick=()=>{$("chrontext").value=chronicleText();$("chroninfo").textContent=chron.length+" "+tr("evenimente notate.");};
$("chronsave").onclick=()=>{const t=chronicleText();$("chrontext").value=t;saveBlob("cronica-"+universeCode()+".md","text/markdown",t);};

/* Centura ca fișier MIDI standard (format 0): aceleași note ca la „Ascultă centura” */
function vlq(n){const b=[n&127];while(n>>=7)b.unshift((n&127)|128);return b;}
function beltMidi(){
  const D=115,E=[];                          // 0,12 s la 480 de tichete pe pătrime și 120 bpm
  const add=(t,n,v,d)=>{E.push([t,1,n,v]);E.push([t+d,0,n,0]);};
  const ks=[];for(let k=BK-1;k>=0;k--)if(beltOcc(k)>=.05)ks.push(k);
  ks.forEach((k,i)=>add(i*D,Math.round(69+12*Math.log2(55*beltNk[k]/440)),Math.max(1,Math.round(127*beltOcc(k)**2)),D));
  add(0,33,64,D*ks.length+D);                // isonul lui Jupiter: 55 Hz = la1
  E.sort((x,y)=>x[0]-y[0]||x[1]-y[1]);       // la timp egal, întâi opririle
  const ev=[0,255,81,3,7,161,32,0,0xC0,6];  // tempo 120 și program: harpă
  let tp=0;for(const e of E){ev.push(...vlq(e[0]-tp),e[1]?0x90:0x80,e[2],e[3]);tp=e[0];}
  ev.push(0,255,47,0);
  const ln=ev.length;
  return Uint8Array.from([77,84,104,100,0,0,0,6,0,0,0,1,1,224,77,84,114,107,ln>>>24&255,ln>>>16&255,ln>>>8&255,ln&255,...ev]);
}
$("midisave").onclick=()=>{if(!solar()){$("exportinfo").textContent=tr("Centura există doar în scenele cu sistem solar.");return;}
  saveBlob("centura-"+universeCode()+".mid","audio/midi",beltMidi());$("exportinfo").textContent=tr("Fișierul MIDI a fost salvat.");};

/* Fișa de lucru: patru întrebări din nucleul Rust, cheia de răspunsuri pe a doua pagină */
function sheetHTML(sd){
  return loadCore().then(f=>{const q=unpack(f.ruleaza_samanta(sd));if(coreOn)bindCore();   // nucleul este comun cu simularea în curs: legăm din nou memoria
    const e=s=>String(s).replace(/[&<>]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;"}[c]));
    const Q=[[tr("Câte planete are sistemul când devine stabil?"),String(q[0])],[tr("Câți giganți gazoși are?"),String(q[1])],
      [tr("Are o planetă în zona locuibilă?"),q[2]?tr("da"):tr("nu")],[tr("Câte impacturi gigantice au avut loc?"),String(q[3])]];
    const code="E-"+sd;
    return'<!doctype html><meta charset="utf-8"><title>'+e(tr("Fișă de lucru"))+" "+code+'</title><style>body{font:16px/1.5 system-ui;max-width:42rem;margin:2rem auto}li{margin:1.2rem 0}.k{page-break-before:always}</style>'
      +"<h1>"+e(tr("Fișă de lucru"))+" · "+code+"</h1><p>"+e(tr("Deschide codul în Viața 3D (scena „Sistem emergent”), lasă sistemul să devină stabil și răspunde."))+"</p><ol>"
      +Q.map(x=>"<li>"+e(x[0])+" ______</li>").join("")+'</ol><div class="k"><h1>'+e(tr("Cheia de răspunsuri"))+" · "+code+"</h1><ol>"+Q.map(x=>"<li>"+e(x[0])+" <b>"+e(x[1])+"</b></li>").join("")+"</ol></div>";});
}
$("sheetsave").onclick=()=>{const sd=scene==="E"?seed:dailySeed();
  sheetHTML(sd).then(h=>{saveBlob("fisa-E-"+sd+".html","text/html",h);$("exportinfo").textContent=tr("Fișa pentru")+" E-"+sd+" "+tr("a fost salvată.");})
  .catch(e=>{$("exportinfo").textContent=tr("Nucleul WebAssembly nu a putut porni aici")+" ("+e.message+").";});};

/* ---------- Tastatura: editorul de suprafață, harta galaxiei și jurnalul se pot folosi fără mouse ---------- */
let kx=0,ky_=0,galFocus=-1;
ed.tabIndex=0;ga.tabIndex=0;
{const _de=drawEditor;drawEditor=function(b,z){_de(b,z);
  if(document.activeElement===ed){const cw=ed.width/BW;ectx.strokeStyle="#ffffff";ectx.lineWidth=2;ectx.strokeRect(kx*cw+1,ky_*cw+1,cw-2,cw-2);}};
 const _dg=drawGalaxy;drawGalaxy=function(){_dg();
  if(galFocus>=0&&galFocus<galHits.length){const h=galHits[galFocus];gactx.strokeStyle="#ffffff";gactx.lineWidth=2;gactx.beginPath();gactx.arc(h[0],h[1],8,0,7);gactx.stroke();}};
 const _dj=drawJournal;drawJournal=function(){_dj();
  [...$("jbody").children].forEach(tr=>{tr.tabIndex=0;tr.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();tr.onclick();}};});};}
ed.addEventListener("keydown",e=>{
  const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
  if(d){e.preventDefault();kx=(kx+d[0]+BW)%BW;ky_=(ky_+d[1]+BH)%BH;}
  else if(e.key===" "||e.key==="Enter"){e.preventDefault();const b=bodies[sel];if(!b||!b.alive)return;const i=ky_*BW+kx;act({t:"e",p:sel,i:i,v:b.board[i]?0:1});}
  else return;
  $("kbinfo").textContent=tr("Celula")+" "+(kx+1)+","+(ky_+1);});
ga.addEventListener("keydown",e=>{
  if(!galHits.length)return;
  if(e.key==="ArrowRight"||e.key==="ArrowLeft"){e.preventDefault();
    const o=galHits.map((h,i)=>i).sort((a,b)=>galHits[a][0]-galHits[b][0]),p=Math.max(0,o.indexOf(galFocus));
    galFocus=o[(p+(e.key==="ArrowRight"?1:o.length-1))%o.length];drawGalaxy();
    const s=galaxy.find(x=>x[0]===galHits[galFocus][2]);$("kbinfo").textContent=tr("Sămânța")+" "+s[0]+": "+s[1]+" "+tr("planete")+", "+s[2]+" "+tr("giganți");}
  else if(e.key==="Enter"&&galFocus>=0){e.preventDefault();restart("E",galHits[galFocus][2]);setRun(true);drawGalaxy();}});

/* ---------- Reflectoare și deplasatoare: din atlasul ciocnirilor, ciocnirile care lasă exact un planor ---------- */
(function(){
  const R=CIOCNIRI.reflectoare;if(!R)return;
  const s=$("reflsel");R.fel.forEach((f,i)=>{const o=document.createElement("option");o.value=i;o.textContent=f.n+" — "+f.c;s.appendChild(o);});
  const tot=R.fel.reduce((a,f)=>a+f.c,0),refl=R.fel.filter(f=>/întoarce|altă direcție/.test(f.n)).reduce((a,f)=>a+f.c,0),
        dep=R.fel.filter(f=>/deplasat|altă fază/.test(f.n)).reduce((a,f)=>a+f.c,0);
  $("reflinfo").textContent=tot+" "+"ciocniri lasă exact un planor și nimic altceva."+" "+refl+" "+"dintre ele schimbă direcția (reflectoare);"+" "+dep+" "+"lasă planorul deplasat sau cu altă fază (deplasatoare)."+(refl?"":" "+"Niciun reflector în fereastra căutată.");
  let ix=0;
  $("reflgo").onclick=()=>{if(job)return;const f=R.fel[+s.value],e=f.ex[ix++%f.ex.length];restart("G",seed);loadCube(GLIDERS[0].concat(e.b));lastEvent="Ciocnire: "+f.n;setRun(true);cv.scrollIntoView({block:"center"});};
  s.onchange=()=>{ix=0;};
})();

/* ---------- Observatorul pe curbe reale: căutare de tranzite (BLS, caseta cu două niveluri) în orice curbă de lumină „timp,flux” ---------- */
function blsParse(txt){const t=[],f=[];for(const ln of txt.split(/\r?\n/)){const m=ln.trim().split(/[\s,;\t]+/).map(Number);if(m.length>=2&&isFinite(m[0])&&isFinite(m[1]))t.push(m[0]),f.push(m[1]);}return{t,f};}
function blsSynth(P,dur,depth,noise,n,span,ep){let a=123456789;const rnd=()=>{a=(a+0x6D2B79F5)|0;let x=Math.imul(a^a>>>15,1|a);x=x+Math.imul(x^x>>>7,61|x)^x;return((x^x>>>14)>>>0)/4294967296;};
  const t=[],f=[];for(let i=0;i<n;i++){const ti=span*i/n+rnd()*span/n/2,ph=((ti-ep)%P+P)%P;const g=(rnd()+rnd()+rnd()+rnd()-2)*Math.sqrt(3)*noise;f.push(1-(ph<dur?depth:0)+g);t.push(ti);}return{t,f};}
function bls(t0,f0,o){o=o||{};
  let n=t0.length;if(n<30)return null;
  const idx=[...t0.keys()].sort((a,b)=>t0[a]-t0[b]);let t=idx.map(i=>t0[i]),f=idx.map(i=>f0[i]);
  const md=f.slice().sort((a,b)=>a-b)[n>>1]||1;f=f.map(v=>v/md-1);
  if(n>6000){const m=6000,T=[],F=[];const a=t[0],b=t[n-1];const s=new Float64Array(m),c=new Int32Array(m);for(let i=0;i<n;i++){const k=Math.min(m-1,((t[i]-a)/(b-a)*m)|0);s[k]+=f[i];c[k]++;}
    const tt=[];for(let k=0;k<m;k++)if(c[k]){T.push(a+(k+.5)*(b-a)/m);F.push(s[k]/c[k]);}t=T;f=F;n=t.length;}
  const span=t[n-1]-t[0],mean=f.reduce((a,v)=>a+v,0)/n,sd=Math.sqrt(f.reduce((a,v)=>a+(v-mean)**2,0)/n)||1e-9;
  const Pmin=o.Pmin||Math.max(0.3,span/n*3),Pmax=o.Pmax||span/2,NP=o.NP||5000,NB=200,wmax=Math.max(3,Math.round(NB*.15));
  let best={snr:-1},sums=new Float64Array(NB),cnt=new Int32Array(NB);
  const lr=Math.log(Pmax/Pmin),tot=f.reduce((a,v)=>a+v,0);
  for(let ip=0;ip<NP;ip++){const P=Pmin*Math.exp(lr*ip/(NP-1));sums.fill(0);cnt.fill(0);
    for(let i=0;i<n;i++){const ph=((t[i]-t[0])/P)%1,k=Math.min(NB-1,(ph*NB)|0);sums[k]+=f[i];cnt[k]++;}
    for(let w=1;w<=wmax;w++){let s=0,c=0;for(let k=0;k<w;k++){s+=sums[k];c+=cnt[k];}
      for(let st=0;st<NB;st++){if(st>0){const a=(st-1),b=(st-1+w)%NB;s+=sums[b]-sums[a];c+=cnt[b]-cnt[a];}
        if(c<3||n-c<3)continue;const din=s/c,dout=(tot-s)/(n-c),dep=dout-din;if(dep<=0)continue;const snr=dep*Math.sqrt(c)/sd;
        if(snr>best.snr)best={snr,P,depth:dep,dur:w/NB*P,ph0:st/NB*P,c};}}}
  if(best.snr<0)return null;best.epoch=t[0]+best.ph0;best.n=n;best.sd=sd;best.t=t;best.f=f;return best;}
(function(){
  const $b=id=>document.getElementById(id);if(!$b("blsgo"))return;
  const cv2=$b("blscv"),cx=cv2.getContext("2d");let last=null;
  function draw(r,base){cx.clearRect(0,0,cv2.width,cv2.height);const W=cv2.width,H=cv2.height;
    const css=getComputedStyle(document.documentElement),fg=css.getPropertyValue("--ink")||"#888",ac=css.getPropertyValue("--acc")||"#d60";
    cx.fillStyle=fg.trim()||"#888";const ys=r.f,m=Math.min(...ys),M=Math.max(...ys),y=v=>H-8-(v-m)/(M-m||1)*(H-16);
    for(let i=0;i<r.t.length;i++){let ph=(((r.t[i]-r.epoch)%r.P)+r.P)%r.P;if(ph>r.P/2)ph-=r.P;const x=W/2+ph/(r.P/2)*(W/2-4);cx.globalAlpha=.35;cx.fillRect(x,y(ys[i]),2,2);}
    cx.globalAlpha=1;cx.strokeStyle=ac.trim()||"#d60";cx.lineWidth=2;cx.beginPath();const B=60,s=new Float64Array(B),c=new Int32Array(B);
    for(let i=0;i<r.t.length;i++){let ph=(((r.t[i]-r.epoch)%r.P)+r.P)%r.P;if(ph>r.P/2)ph-=r.P;const k=Math.min(B-1,Math.max(0,((ph/r.P+.5)*B)|0));s[k]+=ys[i];c[k]++;}
    let first=true;for(let k=0;k<B;k++)if(c[k]){const x=(k+.5)/B*W;first?cx.moveTo(x,y(s[k]/c[k])):cx.lineTo(x,y(s[k]/c[k]));first=false;}cx.stroke();}
  function run(){const d=blsParse($b("blsin").value);const r=bls(d.t,d.f);
    if(!r){$b("blsout").textContent="Prea puține puncte valide (trebuie cel puțin 30 de perechi timp,flux).";return null;}
    last=r;$b("blsout").textContent="Perioadă "+r.P.toFixed(4)+" (în unitățile timpului), adâncime "+(r.depth*100).toFixed(3)+"%, durată "+r.dur.toFixed(3)+", epocă "+r.epoch.toFixed(3)+", raport semnal/zgomot "+r.snr.toFixed(1)+" ("+r.n+" puncte)."+(r.snr<7?" Semnal slab: sub 7 poate fi zgomot.":"");
    draw(r);return r;}
  $b("blsgo").onclick=run;
  $b("blsex").onclick=()=>{const d=blsSynth(3.7,0.2,0.01,0.0015,3000,30,1.1);$b("blsin").value=d.t.map((x,i)=>x.toFixed(4)+","+d.f[i].toFixed(5)).join("\n");run();};
  $b("blsfile").onchange=e=>{const fl=e.target.files[0];if(!fl)return;const rd=new FileReader();rd.onload=()=>{$b("blsin").value=rd.result;run();};rd.readAsText(fl);};
})();

/* ---------- Duelul de intervenții: același univers, cel mult 3 intervenții fiecare, câștigă cine ajunge mai repede în stadiul Spațiu; scorurile se verifică prin rejucare ---------- */
const DUEL_MAX=3;
function duelParse(t){const p=(t||"").trim().split("|"),c=parseCode(p[0]||""),a=textToActions(p[1]||""),claim=+p[2];
  if(!c||!a||!(claim>0)||(c.scene!=="E"&&c.scene!=="N"))return{err:"nerecunoscut (format: cod|intervenții|generație)"};
  if(a.length>DUEL_MAX)return{err:"are "+a.length+" intervenții, duelul admite cel mult "+DUEL_MAX};
  return{code:p[0],c,a,claim};}
function duelReplay(d,cb){resetOpts();opts.rel=c_(d).rel;opts.wide=c_(d).wide;$("rel").checked=opts.rel;restart(d.c.scene,d.c.seed);replay=d.a;verifying=true;
  startJob({done:()=>spaceAge>0||gen>=END,end:()=>{verifying=false;cb(spaceAge);}});}
const c_=d=>d.c;
(function(){
  const out=$("duelres");
  $("duelmk").onclick=()=>{if(actions.length>DUEL_MAX){out.textContent="Ai făcut "+actions.length+" intervenții; duelul admite cel mult "+DUEL_MAX+".";return;}
    if(!spaceAge){out.textContent="Codul de duel există după ce o civilizație din universul tău ajunge în stadiul Spațiu.";return;}
    const t=universeCode()+"|"+actionsToText()+"|"+spaceAge;$("duela").value=t;out.textContent="Codul tău de duel este în prima casetă: trimite-l adversarului.";};
  $("duelstart").onclick=()=>{if(job)return;const v=$("duelseed").value.trim();const sd=/^\d+$/.test(v)?+v:dailySeed();resetOpts();restart("E",sd);setRun(true);cv.scrollIntoView({block:"center"});
    out.textContent="Duel pe universul E-"+sd+": ai cel mult "+DUEL_MAX+" intervenții. Când o civilizație ajunge în stadiul Spațiu, apasă „Codul meu de duel”.";};
  $("duelgo").onclick=()=>{if(job)return;const A=duelParse($("duela").value),B=duelParse($("duelb").value);
    if(A.err||B.err){out.textContent=(A.err?"Jucătorul 1: "+A.err+". ":"")+(B.err?"Jucătorul 2: "+B.err+".":"");return;}
    if(A.c.scene!==B.c.scene||A.c.seed!==B.c.seed||A.c.rel!==B.c.rel||A.c.wide!==B.c.wide){out.textContent="Cele două coduri nu sunt din același univers ("+A.code+" și "+B.code+").";return;}
    out.textContent="Rulez universul primului jucător…";
    duelReplay(A,ga=>{out.textContent="Rulez universul celui de-al doilea jucător…";
      duelReplay(B,gb=>{const ok1=ga===A.claim,ok2=gb===B.claim,m=[];
        m.push("Jucătorul 1: "+(ok1?"confirmat, generația "+ga:"scor infirmat (rularea dă "+(ga?"generația "+ga:"niciun stadiu Spațiu")+", nu "+A.claim+")"));
        m.push("Jucătorul 2: "+(ok2?"confirmat, generația "+gb:"scor infirmat (rularea dă "+(gb?"generația "+gb:"niciun stadiu Spațiu")+", nu "+B.claim+")"));
        const v1=ok1&&ga>0?ga:Infinity,v2=ok2&&gb>0?gb:Infinity;
        m.push(!ok1&&!ok2?"Niciun scor nu se confirmă: duel fără câștigător.":v1===v2?"Egalitate la generația "+ga+".":(v1<v2?"Câștigă jucătorul 1":"Câștigă jucătorul 2")+(isFinite(Math.abs(v1-v2))?", cu "+Math.abs(v1-v2)+" de generații mai repede":", pentru că celălalt scor nu se confirmă")+" (conform rulărilor, nu afirmațiilor).");
        out.textContent=m.join(" ");setRun(true);});});};
})();

/* ---------- Praf cu conservare: variantă de laborator în care masa totală nu se schimbă niciodată (nu alimentează acreția planetelor din nucleu) ---------- */
function dustMulberry(a){return()=>{a=(a+0x6D2B79F5)|0;let x=Math.imul(a^a>>>15,1|a);x=x+Math.imul(x^x>>>7,61|x)^x;return((x^x>>>14)>>>0)/4294967296;};}
function dustRun(sd,steps,N){N=N||48;steps=steps||240;const rnd=dustMulberry(sd*7919+13),g=new Int32Array(N*N);
  for(let i=0;i<N*N;i++)g[i]=rnd()<.28?1+(rnd()<.2?1:0):0;
  let m0=0;for(const v of g)m0+=v;
  for(let t=0;t<steps;t++){const o=t&1;
    for(let y=o;y<N+o;y+=2)for(let x=o;x<N+o;x+=2){
      const ix=[(y%N)*N+(x%N),(y%N)*N+((x+1)%N),((y+1)%N)*N+(x%N),((y+1)%N)*N+((x+1)%N)];
      const v=ix.map(i=>g[i]),tot=v[0]+v[1]+v[2]+v[3];
      if(tot>=3){let b=0;for(let k=1;k<4;k++)if(v[k]>v[b])b=k;               // grămada: tot ce are vecini curge spre cea mai grea căsuță
        for(let k=0;k<4;k++)if(k!==b&&v[k]>0){g[ix[k]]--;g[ix[b]]++;}}
      else if(tot>0){const w=[v[2],v[0],v[3],v[1]];ix.forEach((i,k)=>g[i]=w[k]);}  // praf rar: se rotește în bloc (difuzie)
    }}
  let m1=0;for(const v of g)m1+=v;
  const seen=new Uint8Array(N*N);let clumps=0,biggest=0;
  for(let s=0;s<N*N;s++){if(seen[s]||g[s]<4)continue;clumps++;let sz=0;const st=[s];seen[s]=1;
    while(st.length){const c=st.pop();sz+=g[c];const cx=c%N,cy=(c/N)|0;
      for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const n=((cy+dy+N)%N)*N+(cx+dx+N)%N;if(!seen[n]&&g[n]>=4){seen[n]=1;st.push(n);}}}
    biggest=Math.max(biggest,sz);}
  return{g,N,m0,m1,clumps,biggest};}
(function(){
  const cv3=$("dustcv"),c3=cv3.getContext("2d");
  const show=r=>{const w=cv3.width/r.N;c3.clearRect(0,0,cv3.width,cv3.height);const css=getComputedStyle(document.documentElement);c3.fillStyle=(css.getPropertyValue("--acc")||"#d60").trim();
    for(let i=0;i<r.N*r.N;i++){const v=r.g[i];if(v){c3.globalAlpha=Math.min(1,.25+v*.2);c3.fillRect((i%r.N)*w,((i/r.N)|0)*w,w,w);}}c3.globalAlpha=1;};
  $("dustgo").onclick=()=>{const sd=/^\d+$/.test($("dustseed").value.trim())?+$("dustseed").value.trim():seed,r=dustRun(sd);show(r);
    $("dustout").textContent="Sămânța "+sd+": masa înainte "+r.m0+", după "+r.m1+(r.m0===r.m1?" (conservată exact)":" (EROARE: masa s-a schimbat)")+"; "+r.clumps+" grămezi de cel puțin 4 unități, cea mai mare cu masa "+r.biggest+".";};
  $("dustmany").onclick=()=>{const h=new Map();let lost=0,sum=0;for(let s=1;s<=400;s++){const r=dustRun(s);if(r.m0!==r.m1)lost++;h.set(r.clumps,(h.get(r.clumps)||0)+1);sum+=r.clumps;}
    const ks=[...h.keys()].sort((a,b)=>a-b);
    $("dustout").textContent="400 de semințe: media "+(sum/400).toFixed(2)+" grămezi; distribuția (grămezi: semințe) "+ks.map(k=>k+": "+h.get(k)).join(", ")+". Semințe cu masă pierdută: "+lost+".";};
})();

/* ---------- Regula care desenează: căutare evolutivă de reguli de tip Life (naștere/supraviețuire) a căror creștere dintr-o sămânță seamănă cu o siluetă desenată ---------- */
function lifeRun(seedCells,B,S,gens,N){let a=new Uint8Array(N*N),b=new Uint8Array(N*N);for(const[x,y]of seedCells)a[y*N+x]=1;
  for(let t=0;t<gens;t++){for(let y=0;y<N;y++)for(let x=0;x<N;x++){let n=0;for(let dy=-1;dy<=1;dy++){const yy=y+dy;if(yy<0||yy>=N)continue;for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const xx=x+dx;if(xx>=0&&xx<N)n+=a[yy*N+xx];}}
      b[y*N+x]=a[y*N+x]?(S>>n)&1:(B>>n)&1;}[a,b]=[b,a];}return a;}
function iou(a,b){let i=0,u=0;for(let k=0;k<a.length;k++){if(a[k]&&b[k])i++;if(a[k]||b[k])u++;}return u?i/u:0;}
function ruleName(B,S){let s="B";for(let n=0;n<9;n++)if((B>>n)&1)s+=n;s+="/S";for(let n=0;n<9;n++)if((S>>n)&1)s+=n;return s;}
function searchRule(seedCells,target,gens,N,o){o=o||{};const rnd=dustMulberry(o.seed||1),P=o.pop||40,G=o.generations||30;
  const fit=g=>iou(lifeRun(seedCells,g[0],g[1],gens,N),target);
  let pop=[[8,12],[72,12],[456,200],[4,0]];while(pop.length<P)pop.push([(rnd()*512)|0,(rnd()*512)|0]);   // câteva reguli cunoscute (Life, HighLife, Day&Night, Seeds) + hazard
  let best=null;
  for(let e=0;e<G;e++){const sc=pop.map(g=>[fit(g),g]).sort((x,y)=>y[0]-x[0]);if(!best||sc[0][0]>best[0])best=sc[0];
    if(best[0]>=.999)break;
    const el=sc.slice(0,P>>2).map(x=>x[1]);pop=el.slice();
    while(pop.length<P){const p=el[(rnd()*el.length)|0].slice(),k=1+((rnd()*2)|0);for(let j=0;j<k;j++)p[rnd()<.5?0:1]^=1<<((rnd()*9)|0);pop.push(p);}}
  const climb=g0=>{let cur=g0.slice(),cf=fit(cur),imp=true;while(imp&&cf<.999){imp=false;let bg=null,bf=cf;for(let j=0;j<18;j++){const g=cur.slice();g[j<9?0:1]^=1<<(j%9);const f=fit(g);if(f>bf+1e-12){bf=f;bg=g;}}if(bg){cur=bg;cf=bf;imp=true;}}return[cf,cur];};
  const starts=[best[1],[8,12],[72,12],[456,200],[4,0]];let cur=best[1],cf=best[0];   // urcare locală din cel mai bun și din regulile cunoscute
  for(const st of starts){const[f,g]=climb(st);if(f>cf){cf=f;cur=g;}}
  return{B:cur[0],S:cur[1],iou:cf,name:ruleName(cur[0],cur[1])};}
function gridToCells(t){const c=[];t.split(/\r?\n/).forEach((ln,y)=>[...ln].forEach((ch,x)=>{if(ch==="#"||ch==="O"||ch==="*"||ch==="1")c.push([x,y]);}));return c;}
(function(){
  const N=40;
  $("rulego").onclick=()=>{const sc=gridToCells($("ruleseed").value),tc=gridToCells($("ruletarget").value),gens=Math.max(1,Math.min(200,+$("rulegens").value||20));
    if(!sc.length||!tc.length){$("ruleout").textContent="Scrie sămânța și silueta ca rânduri cu # (celulă vie) și . (goală).";return;}
    if([...sc,...tc].some(([x,y])=>x>=N||y>=N)){$("ruleout").textContent="Sămânța și silueta trebuie să încapă în "+N+"×"+N+".";return;}
    const tg=new Uint8Array(N*N);for(const[x,y]of tc)tg[y*N+x]=1;
    const r=searchRule(sc,tg,gens,N);$("ruleout").textContent="Cea mai bună regulă găsită: "+r.name+", suprapunere (IoU) "+(r.iou*100).toFixed(1)+"% la generația "+gens+"."+(r.iou<.6?" Nicio regulă din această căutare nu desenează silueta; încearcă altă generație sau altă sămânță.":"");};
})();

/* ---------- Grădini ale Edenului: caută un predecesor al unui tipar în Life clasic (B3/S23), prin căutare cu revenire pe rânduri; dacă nu există în căsuța dată, spune că nu există ---------- */
function lifePred(target,opts){opts=opts||{};const h=target.length,w=target[0].length,m=opts.margin==null?1:opts.margin,H=h+2*m,W=w+2*m,K=2,QH=H+2*K+2,QW=W+2*K+2; // Q = P cu un inel de zerouri; R = pasul lui Q
  const q=new Uint8Array(QH*QW),off=K+1;                   // P începe la (off,off) în Q
  const ti=off+m,tj=off+m;                                 // silueta, în coordonatele lui Q
  const want=(i,j)=>{const y=i-ti,x=j-tj;return y>=0&&y<h&&x>=0&&x<w?target[y][x]:0;};
  const res=(i,j)=>{if(i<1||j<1||i>=QH-1||j>=QW-1)return 0;let n=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if(dy||dx)n+=q[(i+dy)*QW+j+dx];return q[i*QW+j]?(n===2||n===3?1:0):(n===3?1:0);};
  const cells=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++)cells.push([off+y,off+x]);
  let nodes=0,max=opts.budget||3e6,found=null,cut=false;
  const ok=(i,j)=>res(i,j)===want(i,j);
  function rec(k){if(found||cut)return;if(++nodes>max){cut=true;return;}
    if(k===cells.length){for(let i=1;i<QH-1;i++)for(let j=1;j<QW-1;j++)if(!ok(i,j))return;found=Array.from({length:H},(_,y)=>Array.from({length:W},(_,x)=>q[(off+y)*QW+off+x]));return;}
    const[r,c]=cells[k];
    for(const v of[0,1]){q[r*QW+c]=v;let good=ok(r-1,c-1);const last=(c===off+W-1);
      if(good&&last)good=ok(r-1,c)&&ok(r-1,c+1);
      if(good&&r===off+H-1&&last){for(let j=1;j<QW-1&&good;j++)good=ok(r,j)&&ok(r+1,j);}
      else if(good&&r===off+H-1&&c>=off+2){good=ok(r,c-1);}
      if(good)rec(k+1);if(found||cut){if(!found)q[r*QW+c]=0;return;}}
    q[r*QW+c]=0;}
  rec(0);return{pred:found,exhaustive:!cut&&!found,nodes};}
function lifeForward(p){const H=p.length,W=p[0].length,R=Array.from({length:H+4},()=>Array(W+4).fill(0));
  const g=(y,x)=>y>=0&&y<H&&x>=0&&x<W?p[y][x]:0;
  for(let y=-2;y<H+2;y++)for(let x=-2;x<W+2;x++){let n=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if(dy||dx)n+=g(y+dy,x+dx);R[y+2][x+2]=g(y,x)?(n===2||n===3?1:0):(n===3?1:0);}return R;}
(function(){
  $("edengo").onclick=()=>{const rows=$("edentarget").value.split(/\r?\n/).map(s=>s.trimEnd()).filter(s=>s.length);if(!rows.length){$("edenout").textContent="Scrie tiparul ca rânduri cu # și .";return;}
    const w=Math.max(...rows.map(s=>s.length)),t=rows.map(s=>Array.from({length:w},(_,x)=>(s[x]==="#"||s[x]==="O")?1:0));
    if(t.length>6||w>6){$("edenout").textContent="Tiparul poate avea cel mult 6×6 celule (căutarea crește exponențial).";return;}
    const r=lifePred(t,{margin:+$("edenmargin").value||1});
    if(r.pred){const ft=lifeForward(r.pred);let ok=true;const margin=(r.pred.length-t.length)/2;
      for(let y=0;y<ft.length;y++)for(let x=0;x<ft[0].length;x++){const ty=y-2-margin+0,tx=x-2-margin+0;const want=ty>=0&&ty<t.length&&tx>=0&&tx<w?t[ty][tx]:0;if(ft[y][x]!==want)ok=false;}
      $("edenout").textContent="Predecesor găsit ("+r.nodes+" noduri; verificat înainte: "+(ok?"da, dă exact tiparul":"NU")+"):\n"+r.pred.map(a=>a.map(v=>v?"#":".").join("")).join("\n");}
    else $("edenout").textContent=r.exhaustive?"Nu există predecesor în căsuța de "+(t.length+2*(+$("edenmargin").value||1))+"×"+(w+2*(+$("edenmargin").value||1))+" (căutare completă, "+r.nodes+" noduri). Cu o căsuță mai mare poate există: aceasta nu e o dovadă de Grădină a Edenului.":"Căutarea a fost oprită la limita de noduri, fără răspuns.";};
})();
