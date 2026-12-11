"use strict";
/* ---------- Laborator: universul primește întrebări — SPDX-License-Identifier: Apache-2.0 ---------- */
const MONO="px ui-monospace,Menlo,Consolas,monospace";
const langNow=()=>typeof I18N==="undefined"?"ro":I18N.lang;
/* o treabă lungă (rulare fără pauze), tăiată în felii de 14 ms ca pagina să rămână vie */
let job=null;
function labJob(){
  if(!job)return false;
  const t0=performance.now();
  while(!job.done()&&performance.now()-t0<14){if(job.step)job.step();else step();if(job.each)job.each();}
  if(job.done()){const j=job;job=null;j.end();}
  return true;
}
function startJob(j){setRun(false);ffTarget=-1;job=j;}
function resetOpts(){opts.rel=false;opts.rule=0;opts.phys=false;opts.wide=false;$("rel").checked=false;$("phys").checked=false;$("rule3d").value=0;}
function reveal(){hidden=false;bodySig="";jsig="";shownKey="";kymoDrawn=-1;$("code").value=universeCode();drawQR();try{location.hash=universeCode();}catch(e){}}
function hideAndRun(sd){resetOpts();keepHidden=true;hidden=true;restart("E",sd);keepHidden=false;}
const randSeed=()=>1000+Math.floor(Math.random()*900000);

/* ---------- Povestitorul: evenimentele, citite cu voce tare ---------- */
let narr=false,narrLast="",narrNext="",narrEpoch="";
const canSpeak=typeof speechSynthesis!=="undefined"&&typeof SpeechSynthesisUtterance!=="undefined";
function say(t){
  if(!canSpeak)return;
  if(speechSynthesis.speaking){narrNext=t;return;}
  const u=new SpeechSynthesisUtterance(tr(t));u.lang={ro:"ro-RO",en:"en-GB"}[langNow()]||langNow();u.rate=1.05;
  u.onend=()=>{if(narrNext&&narr){const n=narrNext;narrNext="";say(n);}};
  speechSynthesis.speak(u);
}
function narrate(){
  if(!narr||hidden)return;
  const k=solar()?EPOCHS[epochIndex(gen)].n:SCENE_INFO[scene][1];
  if(k!==narrEpoch){narrEpoch=k;say(k);}
  if(lastEvent&&lastEvent!==narrLast){narrLast=lastEvent;if(!/^(Protosoarele încă|Discul încă)/.test(lastEvent))say(lastEvent);}
}
$("narr").onclick=()=>{
  if(!canSpeak){$("narr").textContent="Povestitor: indisponibil aici";return;}
  narr=!narr;$("narr").textContent="Povestitor: "+(narr?"pornit":"oprit");
  if(narr){narrEpoch="";narrLast=lastEvent;}else{narrNext="";speechSynthesis.cancel();}
};

/* ---------- Sămânța zilei: aceeași pentru toți, scor verificabil prin rejucare ---------- */
let verifying=false,dSig="";
function dayKey(){const d=new Date();return d.getUTCFullYear()*10000+(d.getUTCMonth()+1)*100+d.getUTCDate();}
const dailySeed=()=>1000+hash2(dayKey(),20261211)%900000;
function dailyBest(){try{return +localStorage.getItem("viata3d-zi-"+dayKey())||0;}catch(e){return 0;}}
const dailyOn=()=>scene==="E"&&seed===dailySeed()&&!opts.wide;
function drawDaily(){
  const k=dayKey(),on=dailyOn();
  if(on&&spaceAge&&!verifying){const b=dailyBest();if(!b||spaceAge<b){try{localStorage.setItem("viata3d-zi-"+k,spaceAge);}catch(e){}}}
  const best=dailyBest();
  const txt="Sămânța de azi ("+(k%100)+"."+(Math.floor(k/100)%100)+"."+Math.floor(k/10000)+", ora universală) este E-"+dailySeed()+". Ținta: o civilizație în stadiul Spațiu în cât mai puține generații. Desenează pe planetele temperate tipare care rămân vii și în mișcare; orice intervenție e permisă și se vede în scor. "+(on?(spaceAge?"În rularea aceasta: generația "+spaceAge+". ":"În rularea aceasta: încă nu. "):"")+(best?"Recordul tău de azi: generația "+best+".":"Azi nu ai încă un record.");
  if(txt!==dSig){dSig=txt;$("dinfo").textContent=txt;}
}
$("dgo").onclick=()=>{resetOpts();restart("E",dailySeed());setRun(true);cv.scrollIntoView({block:"center"});};
$("dcopy").onclick=()=>{
  if(!dailyOn()||!spaceAge){$("dres").textContent="Scorul există după ce o civilizație din sămânța zilei ajunge în stadiul Spațiu.";return;}
  const t=universeCode()+"|"+actionsToText()+"|"+spaceAge;$("dcode").value=t;
  try{navigator.clipboard.writeText(t).then(()=>{$("dres").textContent="Scor copiat. Oricine îl poate verifica rulându-l.";},()=>{$("dres").textContent="Scorul este în căsuța de mai sus; copiază-l de acolo.";});}catch(e){$("dres").textContent="Scorul este în căsuța de mai sus; copiază-l de acolo.";}
};
$("dverify").onclick=()=>{
  const parts=$("dcode").value.trim().split("|"),c=parseCode(parts[0]||""),a=textToActions(parts[1]||""),claim=+parts[2];
  if(!c||!a||!(claim>0)||(c.scene!=="E"&&c.scene!=="N")){$("dres").textContent="Scor nerecunoscut. Formatul este cod|intervenții|generație.";return;}
  resetOpts();opts.rel=c.rel;opts.wide=c.wide;$("rel").checked=c.rel;restart(c.scene,c.seed);replay=a;verifying=true;
  $("dres").textContent="Rulez universul cu intervențiile din scor…";
  startJob({done:()=>spaceAge>0||gen>=END,end:()=>{verifying=false;setRun(true);
    $("dres").textContent=spaceAge===claim?"Scor confirmat: rularea ajunge în stadiul Spațiu exact la generația "+claim+".":spaceAge?"Scor infirmat: rularea ajunge în stadiul Spațiu la generația "+spaceAge+", nu la "+claim+".":"Scor infirmat: în această rulare nicio civilizație nu ajunge în stadiul Spațiu.";}});
};

/* ---------- Prezice, apoi rulează ---------- */
function boardFate(c,bm,sm){
  let n=new Uint8Array(BW*BH),mark=c.slice(),power=1,lam=0,p=0;
  for(let t=1;t<=60000;t++){p=lifeStep(c,n,bm,sm)[0];const x=c;c=n;n=x;lam++;
    let same=true;for(let i=0;i<c.length;i++)if(c[i]!==mark[i]){same=false;break;}
    if(same)return{pop:p,period:lam,steps:t};
    if(lam===power){mark=c.slice();power*=2;lam=0;}}
  return{pop:p,period:0,steps:60000};
}
const beltFirstGap=()=>{for(let q=0;q<BELT_RES.length;q++){const k=Math.round((BELT_RES[q][1]-2)/.025);if(k>=0&&k<BK&&beltOcc(k)<.5)return q;}return -1;};
const LESSONS=[
 {q:()=>"Centura de asteroizi pornește plină. Jupiter o lovește la fiecare conjuncție. La ce rezonanță apare prima lacună?",o:["4:1","3:1","5:2","7:3","2:1"],
  run(cb){resetOpts();restart("N",4600);startJob({done:()=>beltFirstGap()>=0||gen>=760,end:()=>{const f=beltFirstGap();setRun(true);
    cb(f,f<0?"În această rulare nu s-a golit niciun inel.":"Prima lacună a apărut la rezonanța "+BELT_RES[f][0]+", după "+(beltT/(2*Math.PI)).toFixed(1)+" ani jovieni. Acolo conjuncțiile se repetă cel mai des în același loc.");}});}},
 {seed:0,q(){if(!this.seed)this.seed=randSeed();return"Nebuloasa cu sămânța "+this.seed+" tocmai începe să se strângă. Câte planete va avea sistemul când devine stabil?";},o:["6 sau mai puține","7","8","9 sau mai multe"],
  run(cb){const sd=this.seed;this.seed=0;resetOpts();restart("E",sd);startJob({done:()=>gen>=480||age>=2400,end:()=>{const n=bodies.filter(b=>b.alive).length;setRun(true);
    cb(n<=6?0:n===7?1:n===8?2:3,"Sămânța "+sd+" a dat "+n+" planete. Șapte este răspunsul cel mai des întâlnit; opt vine pe locul al doilea.");}});}},
 {q:()=>"Pe o planetă temperată (regula lui Conway, suprafață de 48×24 care se închide pe margini) pui un singur R-pentomino: cinci celule. Ce se alege de el?",o:["se stinge de tot","încremenește: rămân doar naturi moarte","rămân oscilatoare sau planoare, la nesfârșit","nu se așază nici după 60.000 de generații"],
  run(cb){const b=new Uint8Array(BW*BH);for(const c of[[24,11],[25,11],[23,12],[24,12],[24,13]])b[c[1]*BW+c[0]]=1;const f=boardFate(b,8,12);
    cb(f.period===0?3:f.pop===0?0:f.period===1?1:2,f.period===0?"După 60.000 de generații încă se schimbă.":f.pop===0?"S-a stins după cel mult "+f.steps+" generații.":"După cel mult "+f.steps+" generații intră într-un ciclu de perioadă "+f.period+", cu "+f.pop+" celule. Pe un plan nemărginit ar trăi 1103 generații; aici marginile care se închid îi schimbă soarta.");}},
 {q:()=>"În scena „Timp reversibil”, norul rulează 60 de generații înainte, apoi 60 înapoi. Se reface starea de la început?",o:["da, celulă cu celulă","aproape: rămân câteva celule diferite","nu: haosul nu se mai desface"],
  run(cb){restart("R",randSeed());let n=0;startJob({step:()=>{stepRev(n<60?1:-1);n++;},done:()=>n>=120,end:()=>{const ok=hashCur()===revInitHash;hist=[entropy];revDir=1;setRun(false);
    cb(ok?0:2,ok?"Starea inițială s-a refăcut exact. Regula ține minte trecutul: starea următoare este combinată cu cea anterioară, deci nimic nu se pierde.":"Starea nu s-a refăcut.");}});}},
 {q:()=>"În scena „Spațiu în expansiune”, vecinii se îndepărtează și influența lor scade. Când îngheață universul?",o:["înainte de generația 100","între generațiile 100 și 200","după generația 200","niciodată"],
  run(cb){restart("X",randSeed());hist=[entropy];startJob({done:()=>expFrozen()||gen>=480,end:()=>{const fz=expFrozen();setRun(false);
    cb(!fz?3:gen<100?0:gen<200?1:2,fz?"A înghețat la generația "+gen+", când factorul de scară a ajuns la "+scaleA.toFixed(2)+" și vecinii au ieșit din raza de interacțiune.":"Nu a înghețat în 480 de generații.");}});}},
 {q:()=>"Soarele devine gigantă roșie și se umflă. Care planetă din sistemul nostru este înghițită prima?",o:["Mercur","Venus","Pământ","niciuna"],
  run(cb){resetOpts();restart("N",4600);startJob({done:()=>gen>=900,end:()=>{const ev=kymoEv.filter(e=>e[2]==="înghițită").map(e=>(PLANET_DEF.find(d=>d[1]===e[1])||["?"])[0]);setRun(true);
    const i=ev.length?["Mercur","Venus","Pământ"].indexOf(ev[0]):3;
    cb(i<0?3:i,ev.length?"Au fost înghițite, în ordine: "+ev.join(", ")+".":"Nicio planetă nu a fost înghițită.");}});}}
];
let lesIdx=0,lesPick=-1;
function lesScore(){try{return JSON.parse(localStorage.getItem("viata3d-lectii")||"{}");}catch(e){return{};}}
function lesShow(){
  const L=LESSONS[lesIdx];lesPick=-1;$("lq").textContent="Lecția "+(lesIdx+1)+" din "+LESSONS.length+". "+L.q();
  const box=$("lopts");box.innerHTML="";
  L.o.forEach((t,i)=>{const b=document.createElement("button");b.textContent=t;b.setAttribute("aria-pressed","false");
    b.onclick=()=>{lesPick=i;[...box.children].forEach((x,k)=>x.setAttribute("aria-pressed",k===i));};box.appendChild(b);});
  const sc=lesScore(),done=Object.keys(sc).length,good=Object.values(sc).filter(v=>v).length;
  $("lres").textContent=done?"Până acum: "+good+" pronosticuri corecte din "+done+" lecții încercate.":"Alege un răspuns, apoi lasă automatul să îl verifice.";
}
$("lnext").onclick=()=>{if(job)return;lesIdx=(lesIdx+1)%LESSONS.length;lesShow();};
$("lrun").onclick=()=>{
  if(job)return;
  if(lesPick<0){$("lres").textContent="Alege întâi un răspuns: pronosticul vine înaintea rulării.";return;}
  const L=LESSONS[lesIdx],pick=lesPick,at=lesIdx;$("lres").textContent="Rulez…";
  L.run((truth,why)=>{const ok=truth===pick;
    try{const sc=lesScore();sc[at]=ok?1:0;localStorage.setItem("viata3d-lectii",JSON.stringify(sc));}catch(e){}
    $("lres").textContent=(ok?"Pronostic corect. ":"Pronostic greșit: răspunsul era „"+L.o[truth]+"”. ")+why;});
};

/* ---------- Efectul fluturelui: același univers, rulat de două ori, cu o singură celulă schimbată ---------- */
const POP8=new Uint8Array(256);for(let i=1;i<256;i++)POP8[i]=POP8[i>>1]+(i&1);
function packCur(){const o=new Uint8Array(N>>3);for(let i=0;i<N;i++)if(cur[i])o[i>>3]|=1<<(i&7);return o;}
function hamming(pk){let d=0;for(let k=0;k<pk.length;k++){let b=0;const i=k<<3;for(let q=0;q<8;q++)b|=cur[i+q]<<q;d+=POP8[b^pk[k]];}return d;}
let bf=null;
const bfSummary=()=>({n:bodies.filter(b=>b.alive).length,rings:bodies.filter(b=>b.alive).map(b=>b.r).sort((a,b)=>a-b).join(" "),ign:ignAge>1e8?0:ignAge,st:age,ky:kymo.slice()});
$("bfgo").onclick=()=>{
  if(job)return;
  if(!solar()){$("bfinfo").textContent="Experimentul cere o scenă cu sistem solar.";return;}
  const sc=scene,sd=seed;restart(sc,sd);bf={sc,sd,snaps:[],ham:[],A:null,B:null,cell:-1};
  $("bfinfo").textContent="Rulez universul A…";
  startJob({each:()=>{if(age%2===0)bf.snaps.push(packCur());},done:()=>gen>=480||age>=2400,end:()=>{
    bf.A=bfSummary();restart(sc,sd);
    let i=hash2(sd,777)%N;for(let k=0;k<N&&!cur[i];k++)i=(i+1)%N;
    bf.cell=i;act({t:"x",i:i});$("bfinfo").textContent="Rulez universul B, cu celula "+i+" ștearsă…";
    startJob({each:()=>{if(age%2===0){const k=age/2-1;if(k<bf.snaps.length)bf.ham.push(hamming(bf.snaps[k]));}},done:()=>gen>=480||age>=2400,end:()=>{bf.B=bfSummary();bf.snaps=[];drawButterfly();setRun(true);}});
  }});
};
function drawButterfly(){
  const c=$("bfc"),x=c.getContext("2d"),w=c.width,h=c.height;x.fillStyle="#05070c";x.fillRect(0,0,w,h);
  if(!bf||!bf.B)return;
  const n=bf.ham.length,top=150,mx=Math.max(10,...bf.ham),ly=v=>top-8-Math.log10(v+1)/Math.log10(mx+1)*(top-24),L=Math.max(bf.A.ky.length,bf.B.ky.length),X=g=>46+g/L*(w-56);
  x.font=16+MONO;x.fillStyle="#8a94a3";x.strokeStyle="rgba(255,255,255,.12)";
  for(let v=1;v<=mx;v*=10){const y=ly(v);x.beginPath();x.moveTo(46,y);x.lineTo(w-10,y);x.stroke();x.fillText(String(v),4,y+5);}
  x.strokeStyle="#ffa45c";x.lineWidth=2;x.beginPath();for(let k=0;k<n;k++){const px=X(2*k+2),py=ly(bf.ham[k]);k?x.lineTo(px,py):x.moveTo(px,py);}x.stroke();x.lineWidth=1;
  /* jos: pe ce inele diferă cele două portrete */
  const rh=(h-top-22)/R,cw=Math.max(1,(w-56)/L);
  for(let g=0;g<Math.min(bf.A.ky.length,bf.B.ky.length);g++)for(let r=0;r<R;r++){const d=Math.abs(bf.A.ky[g][r]-bf.B.ky[g][r]);if(d){const v=Math.min(1,d/25);x.fillStyle="rgba(255,"+Math.round(110+100*v)+",107,"+(.25+.75*v)+")";x.fillRect(X(g),top+r*rh,cw+.5,rh);}}
  x.fillStyle="#8a94a3";x.fillText("celule diferite (scară logaritmică)",52,16);x.fillText("inele pe care praful diferă · timpul curge spre dreapta",52,h-5);
  const d100=bf.ham[49]||0,same=bf.A.n===bf.B.n&&bf.A.rings===bf.B.rings;
  $("bfinfo").textContent="Universul A ("+bf.sc+"-"+bf.sd+"): "+bf.A.n+" planete pe inelele "+bf.A.rings+", Soare aprins la generația "+bf.A.ign+", sistem stabil la "+bf.A.st+". Universul B, cu o singură celulă ștearsă la început: "+bf.B.n+" planete pe inelele "+bf.B.rings+", aprins la "+bf.B.ign+", stabil la "+bf.B.st+". După 100 de generații difereau "+d100+" celule; cel mult au diferit "+mx+". "+(same?"Praful s-a despărțit complet, dar planetele au ieșit pe aceleași inele: această soartă a rezistat unei celule.":"O singură celulă a schimbat planetele sistemului.")+" În scenă a rămas universul B; codul lui din „Universul rejucabil” conține intervenția.";
}

/* ---------- Observatorul: din sistem vezi doar lumina stelei ---------- */
let obs=null,obsSig="";
$("obsnew").onclick=()=>{
  if(job)return;const sd=randSeed();hideAndRun(sd);obs=null;$("obsinfo").textContent="Un sistem se formează, ascuns…";
  startJob({done:()=>gen>=480||age>=2400,end:()=>{
    const T=7000,flux=new Float32Array(T).fill(1),pl=[],sr=2.2;
    for(const b of bodies){if(!b.alive)continue;
      const rad=b.r+2,pr=bodyRadius(b),a0=((b.j+off[b.r])%S+S)%S,hw=(sr+pr)/rad/DT,depth=Math.min(.9,(pr/sr)*(pr/sr));let first=-1;
      for(let t=0;t<T;t++){let a=(a0+om[b.r]*t)%S;if(a>S/2)a-=S;const q=Math.abs(a)/hw;if(q<1){flux[t]-=depth*(q<.7?1:(1-q)/.3);if(first<0)first=t;}}
      pl.push({name:b.name,P:S/om[b.r],depth,first,r:b.r});}
    const rn=rng(sd^0x0b5e);for(let t=0;t<T;t++)flux[t]=Math.max(0,flux[t]+(rn()+rn()+rn()-1.5)*.004);
    pl.sort((a,b)=>a.P-b.P);obs={seed:sd,flux,pl,T,open:false};obsSig="";
    $("obsinfo").textContent="Sus este lumina stelei, măsurată 7000 de generații de un observator aflat departe, în planul discului: fiecare planetă care trece prin fața stelei o întunecă puțin. Jos, aceeași curbă pliată la perioada pe care o alegi: când nimerești perioada unei planete, toate trecerile ei cad una peste alta. Spune câte planete sunt și care este cea mai scurtă perioadă.";}});
};
function drawObs(){
  const P=+$("obsfold").value||150,sig=(obs?obs.seed+":"+obs.open:"-")+P+langNow();if(sig===obsSig)return;obsSig=sig;
  const c=$("obsc"),x=c.getContext("2d"),w=c.width,h=c.height;x.fillStyle="#05070c";x.fillRect(0,0,w,h);if(!obs)return;
  let mn=1;for(const v of obs.flux)if(v<mn)mn=v;mn=Math.max(0,mn-.02);
  const top=190,Y=(v,y0,hh)=>y0+hh-6-(v-mn)/(1.01-mn)*(hh-14);
  x.strokeStyle="#ffd166";x.beginPath();for(let t=0;t<obs.T;t++){const px=t/obs.T*w,py=Y(obs.flux[t],0,top);t?x.lineTo(px,py):x.moveTo(px,py);}x.stroke();
  x.fillStyle="#9fe6e6";for(let t=0;t<obs.T;t++)x.fillRect((t%P)/P*w,Y(obs.flux[t],top+6,h-top-6),2,2);
  x.font=16+MONO;x.fillStyle="#8a94a3";x.fillText("lumina stelei în timp",8,16);x.fillText("pliată la perioada "+P,8,top+22);
  if(obs.open){x.fillStyle="#e6ebf2";for(const p of obs.pl)if(p.first>=0)x.fillText(p.name,Math.min(w-110,p.first/obs.T*w+4),top-6-17*(obs.pl.indexOf(p)%6));}
}
$("obsfold").oninput=()=>{obsSig="";};
$("obscheck").onclick=()=>{
  if(!obs){$("obsinfo").textContent="Pornește întâi un sistem ascuns.";return;}
  const n=+$("obsn").value,p=+$("obsp").value,okN=n===obs.pl.length,okP=obs.pl.length?Math.abs(p/obs.pl[0].P-1)<=.05:true;
  $("obsinfo").textContent="Numărul de planete: "+(okN?"corect":"greșit")+". Perioada cea mai scurtă: "+(okP?"corectă (în limita a 5%)":"greșită")+". "+(okN&&okP?"Ai citit sistemul doar din lumina lui.":"Mai încearcă, sau deschide sistemul ca să vezi răspunsul.");
};
$("obsopen").onclick=()=>{
  if(!obs||job){if(!obs)$("obsinfo").textContent="Pornește întâi un sistem ascuns.";return;}
  obs.open=true;obsSig="";if(hidden&&seed===obs.seed){reveal();setRun(true);}
  $("obsinfo").textContent="Sistemul E-"+obs.seed+" are "+obs.pl.length+" planete. Perioada fiecăreia, în generații, și cât la sută întunecă steaua: "+obs.pl.map(p=>p.name+" "+p.P.toFixed(0)+" ("+(p.depth*100).toFixed(p.depth<.1?1:0)+"%)").join(", ")+".";
};

/* ---------- Citește portretul, citește carota ---------- */
let quiz=null;
/* portretele mici folosesc un contrast mai mare decât portretul principal, ca dungile să se vadă */
const KCOL=d=>{const v=Math.pow(Math.min(1,d/230),1.6);return"rgb("+Math.round(40+215*v)+","+Math.round(30+130*v)+","+Math.round(30+60*v*v)+")";};
function drawQuiz(){
  const c=$("quizc"),x=c.getContext("2d"),w=c.width,h=c.height;x.fillStyle="#05070c";x.fillRect(0,0,w,h);if(!quiz)return;
  if(quiz.mode==="p"){const rh=h/R,cw=w/quiz.n;
    for(let g=0;g<quiz.n;g++)for(let r=0;r<R;r++){const d=quiz.data[g*R+r];if(d){x.fillStyle=KCOL(d);x.fillRect(g*cw,r*rh,cw+.5,rh);}}}
  else{const L=quiz.rows.length,cw=w/quiz.total,rh=h/BW;
    for(let i=0;i<L;i++){const row=quiz.rows[i],z=row[BW];
      for(let k=0;k<BW;k++){const d=Math.min(1,row[k]/10);if(!d)continue;x.fillStyle=z===3?"rgba(125,255,168,"+d+")":z===1?"rgba(255,179,107,"+d+")":"rgba(191,230,255,"+d+")";x.fillRect(i*cw,k*rh,cw+.5,rh);}}}
}
$("qport").onclick=()=>{
  if(job)return;const sd=randSeed();
  loadCore().then(f=>{const v=f.port_run(sd);if(coreOn)bindCore();const n=f.port_len();
    quiz={mode:"p",seed:sd,truth:unpack(v),n,data:new Uint8Array(f.memory.buffer,f.port_ptr(),n*R).slice()};
    $("qa1").textContent="Planete";$("qa2").textContent="Giganți";drawQuiz();
    $("qinfo").textContent="Portretul unui sistem pe care nu l-ai văzut, de la nebuloasă până la faza stabilă: timpul curge spre dreapta, Soarele e sus. Fiecare planetă își curăță orbita și lasă o dungă întunecată; giganții lasă dungi late. Câte planete are sistemul și câte sunt giganți?";
  }).catch(()=>{$("qinfo").textContent="Portretele misterioase cer nucleul Rust, care nu a putut porni aici.";});
};
$("qcore").onclick=()=>{
  if(job)return;const sd=randSeed();hideAndRun(sd);quiz=null;drawQuiz();$("qinfo").textContent="Un univers își trăiește toată viața, ascuns…";
  startJob({done:()=>gen>=END||age>=2600,end:()=>{
    const ok=bodies.map((b,i)=>i).filter(i=>bodies[i].core.length>60);
    if(!ok.length){reveal();setRun(true);$("qinfo").textContent="Acest univers nu a format nicio planetă; încearcă altă carotă.";return;}
    const k=ok[hash2(sd,5)%ok.length],b=bodies[k];
    let g=0;for(const row of b.core)if(row[BW]===3)g++;
    quiz={mode:"c",seed:sd,k,pct:Math.round(100*g/b.core.length),alive:b.alive,rows:b.core,total:Math.max(age,b.core.length)};
    $("qa1").textContent="% din viață în zona locuibilă";$("qa2").textContent="A rămas până la sfârșit? (1 da, 0 nu)";drawQuiz();
    $("qinfo").textContent="Carota unei planete dintr-un univers ascuns, pe toată durata lui: timpul curge spre dreapta. Verde înseamnă suprafață vie, în zona locuibilă; portocaliu fierbinte; albastru înghețată. Unde carota se oprește, planeta a dispărut. Cât la sută din viață a stat în zona locuibilă și a rămas ea până la sfârșit?";}});
};
$("qcheck").onclick=()=>{
  if(!quiz||job){if(!quiz)$("qinfo").textContent="Alege întâi un portret sau o carotă.";return;}
  const a=+$("qi1").value,b=+$("qi2").value;
  if(quiz.mode==="p"){const t=quiz.truth;
    $("qinfo").textContent="Planete: "+(a===t[0]?"corect":Math.abs(a-t[0])===1?"aproape (sunt "+t[0]+")":"greșit (sunt "+t[0]+")")+". Giganți: "+(b===t[1]?"corect":"greșit (sunt "+t[1]+")")+". Sistemul este E-"+quiz.seed+"; îl poți încărca din „Cartea de identitate”.";}
  else{const ok1=Math.abs(a-quiz.pct)<=10,ok2=(b===1)===quiz.alive,nm=bodies[quiz.k]?bodies[quiz.k].name:"";
    if(hidden&&seed===quiz.seed){reveal();if(quiz.alive){sel=quiz.k;}}
    $("qinfo").textContent="Zona locuibilă: "+(ok1?"corect":"greșit")+" (a stat "+quiz.pct+"% din viață). Soarta: "+(ok2?"corect":"greșit")+" ("+(quiz.alive?"a rămas până la sfârșit":"a dispărut pe drum")+"). Planeta este "+nm+" din universul E-"+quiz.seed+", acum deschis în scenă.";}
};

/* ---------- Demonul pe care îl conduci ---------- */
let demSrc=-1,demMsg="",demSig="";
function drawDemon(){
  const c=$("demonc"),x=c.getContext("2d"),w=c.width,h=c.height;
  if(scene!=="R"){if(demSig!=="off"){demSig="off";x.fillStyle="#05070c";x.fillRect(0,0,w,h);$("deminfo").textContent="Demonul lucrează doar în scena „Timp reversibil”. Acolo vezi norul împărțit în căsuțe și muți tu celulele, cu un buget de biți.";}return;}
  const sig=gen+":"+pop+":"+demSrc+":"+demonCost+demMsg;if(sig===demSig)return;demSig=sig;
  const bins=new Int32Array(R*8);for(let i=0;i<N;i++)if(cur[i])bins[demonBin(i)]++;
  let mx=1;for(const v of bins)if(v>mx)mx=v;const cw=w/R,ch=h/8;x.fillStyle="#05070c";x.fillRect(0,0,w,h);
  for(let r=0;r<R;r++)for(let s=0;s<8;s++){const v=bins[r*8+s];if(v){const t=v/mx;x.fillStyle="rgb("+Math.round(40+215*t)+","+Math.round(60+104*t)+","+Math.round(92*t+40)+")";x.fillRect(r*cw+1,s*ch+1,cw-2,ch-2);}
    if(r*8+s===demSrc){x.strokeStyle="#fff";x.lineWidth=2;x.strokeRect(r*cw+1,s*ch+1,cw-2,ch-2);}}
  $("deminfo").textContent="Buget: "+demonBudget.toFixed(0)+" din "+DEMON_BITS+" biți. Cheltuiți: "+demonCost.toFixed(0)+". Ordine câștigată: "+demonGain.toFixed(0)+" biți. Inelele sunt pe orizontală, sectoarele pe verticală. Atinge o căsuță plină, apoi căsuța în care muți o celulă: fiecare mutare costă informația necesară ca să alegi celula și locul. Apoi inversează timpul și vezi dacă norul se mai reface."+(demMsg?" "+demMsg:"");
}
$("demonc").addEventListener("click",e=>{
  if(scene!=="R")return;const c=$("demonc"),r=c.getBoundingClientRect(),k=Math.min(R-1,Math.floor((e.clientX-r.left)/r.width*R))*8+Math.min(7,Math.floor((e.clientY-r.top)/r.height*8));
  if(demSrc<0){demSrc=k;demMsg="";}else{demMsg=demonMove(demSrc,k);if(!demMsg)hist.push(entropy);demSrc=-1;}
});

/* ---------- Zidul portretelor ---------- */
const wall=[];let wallLeft=0,wallNext=1;
function drawWall(){
  const c=$("wallc"),per=8,TW=128,G=4,rows=Math.max(1,Math.ceil(wall.length/per)),hh=rows*(R+G)+G;if(c.height!==hh)c.height=hh;
  const x=c.getContext("2d");x.fillStyle="#05070c";x.fillRect(0,0,c.width,hh);x.font=13+MONO;
  wall.forEach((t,k)=>{const x0=G+(k%per)*(TW+G),y0=G+Math.floor(k/per)*(R+G);
    for(let i=0;i<TW;i++)for(let r=0;r<R;r++){const d=t.data[i*R+r];if(d){x.fillStyle=KCOL(d);x.fillRect(x0+i,y0+r,1,1);}}
    x.fillStyle="#fff";x.fillText(String(t.q[0]),x0+3,y0+R-4);});
  const hist={};for(const t of wall)hist[t.q[0]]=(hist[t.q[0]]||0)+1;
  $("wallinfo").textContent=wall.length?wall.length+" portrete. Timpul curge spre dreapta, Soarele e sus; dungile întunecate sunt orbite curățate de planete, iar cifra din colț este numărul de planete. Câte sisteme au câte planete (planete: sisteme): "+Object.keys(hist).sort((a,b)=>a-b).map(k=>k+": "+hist[k]).join("; ")+". Atinge un portret ca să vizitezi sistemul."+(wallLeft>0?" Mai sunt "+wallLeft+" de calculat.":""):"Zidul e gol. Fiecare portret cere o rulare întreagă în nucleul Rust, cam o secundă. Portretele folosesc varietatea aleasă acum în scenă (clasică sau calibrată).";
}
function wallStep(){
  if(wallLeft<=0)return;
  loadCore().then(f=>{const sd=wallNext++,wide=opts.wide,v=f.port_run(sd);if(coreOn)bindCore();const n=f.port_len(),src=new Uint8Array(f.memory.buffer,f.port_ptr(),n*R),data=new Uint8Array(128*R);
    for(let i=0;i<128;i++){const g=Math.floor(i*n/128);for(let r=0;r<R;r++)data[i*R+r]=src[g*R+r];}
    wall.push({seed:sd,wide,q:unpack(v),data});wallLeft--;drawWall();setTimeout(wallStep,20);
  }).catch(()=>{wallLeft=0;$("wallinfo").textContent="Zidul cere nucleul Rust, care nu a putut porni aici.";});
}
$("wallgo").onclick=()=>{if(wallLeft>0){wallLeft=0;return;}wallLeft=12;setTimeout(wallStep,20);};
$("wallclear").onclick=()=>{wall.length=0;wallLeft=0;wallNext=1;drawWall();};
$("wallc").addEventListener("click",e=>{const c=$("wallc"),r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*c.width,y=(e.clientY-r.top)/r.height*c.height,k=Math.floor(y/(R+4))*8+Math.floor(x/132),t=wall[k];
  if(t&&!job){resetOpts();opts.wide=t.wide;restart("E",t.seed);setRun(true);cv.scrollIntoView({block:"center"});}});

/* ---------- Atlasul ciocnirilor (date calculate de unealta Rust „ciocniri”) ---------- */
(function(){
  const s=$("colsel");CIOCNIRI.reactii.forEach((r,i)=>{const o=document.createElement("option");o.value=i;o.textContent=r.n+" — "+r.c;s.appendChild(o);});
  const an=CIOCNIRI.reactii.filter(r=>/^anihilare/.test(r.n)).reduce((a,r)=>a+r.c,0),pl=CIOCNIRI.reactii.filter(r=>/planor/.test(r.n)),mxp=pl.reduce((a,r)=>Math.max(a,parseInt(r.n,10)||0),0),npl=pl.reduce((a,r)=>a+r.c,0);
  $("colinfo").textContent="Două planoare ale regulii Life 5766, puse să se întâlnească în toate orientările, fazele și decalajele dintr-o fereastră: "+CIOCNIRI.total+" întâlniri, dintre care "+CIOCNIRI.ciocniri+" ciocniri. "+Math.round(100*an/CIOCNIRI.ciocniri)+"% se anihilează complet, "+Math.round(100*npl/CIOCNIRI.ciocniri)+"% lasă în urmă un planor, restul lasă resturi stabile. "+(mxp<=1?"Nicio ciocnire nu a dat două sau mai multe planoare: în această regulă, planoarele nu se înmulțesc prin ciocnire.":"Unele ciocniri lasă până la "+mxp+" planoare.")+" Alege o reacție și privește-o în scena „Planor 3D”.";
  $("colgo").onclick=()=>{if(job)return;const r=CIOCNIRI.reactii[+s.value];restart("G",seed);loadCube(GLIDERS[0].concat(r.b));lastEvent="Ciocnire: "+r.n;setRun(true);cv.scrollIntoView({block:"center"});};
})();

/* ---------- Atlasul regulilor cu planoare (date calculate de „planor3d --atlas”) ---------- */
const atlasS=[...new Set(ATLAS.map(a=>a[0].slice(0,2)))].sort(),atlasB=[...new Set(ATLAS.map(a=>a[0].slice(2)))].sort();
const AL=60,AB=28;
function drawAtlas(pick){
  const c=$("atlasc"),x=c.getContext("2d"),w=c.width,h=c.height,L=AL,B=AB,cw=(w-L)/atlasS.length,ch=(h-B)/atlasB.length;x.fillStyle="#05070c";x.fillRect(0,0,w,h);x.font=19+MONO;
  for(const a of ATLAS){const i=atlasS.indexOf(a[0].slice(0,2)),k=atlasB.indexOf(a[0].slice(2));
    x.fillStyle=a[1]===0?"#1b2330":a[1]===1?"#5a7dff":a[1]<4?"#ffd166":"#ff6b6b";x.fillRect(L+i*cw+1,k*ch+1,cw-2,ch-2);
    if(a[0]===pick){x.strokeStyle="#fff";x.lineWidth=2;x.strokeRect(L+i*cw+1,k*ch+1,cw-2,ch-2);}}
  x.fillStyle="#8a94a3";atlasB.forEach((b,k)=>x.fillText(b[0]+"–"+b[1],6,k*ch+ch/2+6));
  atlasS.forEach((s,i)=>{if(i%4===0)x.fillText(s[0]+"–"+s[1],L+i*cw,h-7);});
}
const atlasBase=()=>{const g=ATLAS.filter(a=>a[1]>0).length;return ATLAS.length+" reguli 3D, fiecare încercată pe "+ATLAS_TRIES+" de supe aleatoare; "+g+" au cel puțin un planor. Pe orizontală: câți vecini (din 26) lasă o celulă în viață; pe verticală: câți o nasc. Gri: niciun planor găsit; albastru: o specie; galben: două sau trei; roșu: patru sau mai multe. Atinge o regulă ca să îi vezi planorul în scena „Planor 3D”.";};
$("atlasc").addEventListener("click",e=>{
  const c=$("atlasc"),r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*c.width,y=(e.clientY-r.top)/r.height*c.height,i=Math.floor((x-AL)/((c.width-AL)/atlasS.length)),k=Math.floor(y/((c.height-AB)/atlasB.length));
  if(i<0||i>=atlasS.length||k<0||k>=atlasB.length||job)return;
  const a=ATLAS.find(q=>q[0]===atlasS[i]+atlasB[k]);if(!a)return;drawAtlas(a[0]);
  if(!a[1]){$("atlasinfo").textContent="Regula "+a[0]+": niciun planor în "+ATLAS_TRIES+" de supe. "+atlasBase();return;}
  const cells=a[7].split(" ").map(t=>t.split(".").map(Number)),rule=[...a[0]].map(Number);
  restart("G",seed);loadCube(cells,rule);lastEvent="Regula "+a[0]+": planor de "+a[2]+" celule, perioadă "+a[3];setRun(true);
  $("atlasinfo").textContent="Regula "+a[0]+" (supraviețuire "+rule[0]+"–"+rule[1]+", naștere "+rule[2]+"–"+rule[3]+"): "+a[1]+" specii de planoare găsite. Cel din scenă are "+a[2]+" celule, perioadă "+a[3]+" și înaintează cu ("+a[4]+", "+a[5]+", "+a[6]+") pe perioadă. "+atlasBase();
});

function labHud(){narrate();drawDaily();drawDemon();drawObs();}
lesShow();drawWall();drawAtlas("");$("atlasinfo").textContent=atlasBase();drawButterfly();drawQuiz();
