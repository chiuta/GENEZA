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
