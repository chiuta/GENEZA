"use strict";
/* ---------- Interfață și redare 3D proprie pe canvas 2D ---------- */
const $=id=>document.getElementById(id);
const cv=$("cv"),ctx=cv.getContext("2d"),gl=$("globe"),gctx=gl.getContext("2d"),sp=$("spark"),sctx=sp.getContext("2d"),qr=$("qr"),qctx=qr.getContext("2d");
let W=0,H=0,dpr=1,yaw=.6,pitch=.62,zoom=1,running=true,speed=8,last=0,frac=0,ffTarget=-1,showLabels=true;
let brush=0,follow=false,TX=0,TY=0,SUNYY=0,pendingSel=-1,jsig="",recorded="",painting=-1;
/* sistem ascuns: laboratorul rulează un univers pe care utilizatorul trebuie să îl ghicească */
let hidden=false,keepHidden=false;
let stereo=0,sound=false,ac=null,revDir=1,sel=-1,bodySig="",hist=[],hits=[];
const SCENES={N:"Sistemul nostru",E:"Sistem emergent",R:"Timp reversibil",X:"Spațiu în expansiune",G:"Planor 3D"};
const SCENE_INFO={
 G:["experiment","Planor 3D adevărat","Grilă cubică, regula Life 5766 a lui Carter Bays: o celulă vie supraviețuiește cu 5–7 vecini din 26, una moartă se naște cu exact 6. Cele patru forme de 10 celule sunt planoare autentice ale automatului, găsite de căutarea noastră în supe aleatoare: își reiau forma la fiecare 4 generații, un pas mai departe pe diagonală. Butonul lansează încă unul; ciocnirile lasă resturi sau se sting."],
 R:["experiment","Timp reversibil","Automat de ordinul doi: starea următoare este regula aplicată stării curente, combinată prin XOR cu starea anterioară. Nimic nu se pierde, așa că timpul poate fi rulat exact înapoi până la norul inițial. Graficul arată entropia distribuției de masă."],
 X:["experiment","Spațiu în expansiune","Grila nu se mai rotește, ci se dilată. Influența fiecărui vecin scade cu pătratul factorului de scară, structurile se răresc, iar când vecinii ies din raza de interacțiune universul îngheață în relicve care se îndepărtează."]};
const solar=()=>scene==="N"||scene==="E";
const DT=2*Math.PI/S,cosJ=new Float64Array(S),sinJ=new Float64Array(S);
for(let j=0;j<S;j++){cosJ[j]=Math.cos(j*DT);sinJ[j]=Math.sin(j*DT);}
const pal=[];for(let r=0;r<R;r++)pal.push("hsla("+Math.round(28+185*r/(R-1))+",85%,62%,.6)");
const C_SUN=pal.length;pal.push("#fff");const C_RING=pal.length;pal.push("rgba(236,217,160,.7)");
const C_GREEN=pal.length;pal.push("hsla(135,80%,58%,.7)");const C_PROBE=pal.length;pal.push("#ffffff");
const C_BURNT=pal.length;pal.push("#8a5a3c");const C_PL=pal.length;for(let k=0;k<40;k++)pal.push("#ccc");
const stars=Array.from({length:140},()=>[Math.random(),Math.random(),Math.random()]);
const back=[],front=[],backS=[],frontS=[];let cyw,syw,cp,spn,f,cx,cyc;const DIST=95;

function put(x,y,z,size,ci,solid){
  x-=TX;y-=TY;
  const xr=x*cyw-y*syw,yr=x*syw+y*cyw,yy=yr*cp-z*spn,zz=yr*spn+z*cp,d=DIST+yy;
  if(d<8)return;const s=f/d,a=solid?(yy>SUNYY?backS:frontS):(yy>SUNYY?back:front);
  a.push(cx+xr*s,cyc-zz*s,Math.max(1,size*s),ci);
}
function proj(x,y,z){x-=TX;y-=TY;const xr=x*cyw-y*syw,yr=x*syw+y*cyw,yy=yr*cp-z*spn,zz=yr*spn+z*cp,s=f/Math.max(8,DIST+yy);return[cx+xr*s,cyc-zz*s,s];}
function ball(x,y,z,rad,n,ci,shell,solid){
  const st=rad/n;
  for(let a=-n;a<=n;a++)for(let b=-n;b<=n;b++)for(let c=-n;c<=n;c++){
    const d=Math.sqrt(a*a+b*b+c*c)*st;
    if(d<=rad&&(!shell||d>rad-st*1.2))put(x+a*st,y+b*st,z+c*st,st*(solid?1.15:.95),ci,solid);
  }
}
function drawList(a){let lastC=-1;
  for(let k=0;k<a.length;k+=4){if(a[k+3]!==lastC){lastC=a[k+3];ctx.fillStyle=pal[lastC];}
    const s=a[k+2];ctx.fillRect(a[k]-s/2,a[k+1]-s/2,s,s);}}
function sunColor(g){
  if(g<200)return[150,60,35];
  if(g<760)return[255,214,110];
  if(g<900){const t=smooth((g-760)/140);return[255,Math.round(214-120*t),Math.round(110-70*t)];}
  return[205,225,255];
}
function bodyColor(b){
  if(b.scorched)return"#8a5a3c";if(b.scripted)return b.color;
  const z=zoneOf(b.r+2,gen);
  if(b.r+2<SNOW)return z===3?"#4f9dff":z===1?"#e8c98a":"#c96f4a";
  return b.w===2?"#e3b98c":"#9fe6e6";
}
const fo=r=>off[r]+(solar()?om[r]*frac:0);
function circle(rad,style,dash){
  ctx.strokeStyle=style;ctx.setLineDash(dash||[]);ctx.beginPath();
  for(let k=0;k<=72;k++){const a=k*DT,q=proj(rad*Math.cos(a),rad*Math.sin(a),0);k?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1]);}
  ctx.stroke();ctx.setLineDash([]);
}

function renderView(vx,vw,yawOff,main){
  ctx.save();ctx.beginPath();ctx.rect(vx,0,vw,H);ctx.clip();
  ctx.globalCompositeOperation="source-over";
  for(const s of stars){ctx.fillStyle="rgba(200,215,255,"+(.25+.5*s[2])+")";ctx.fillRect(vx+s[0]*vw,s[1]*H,dpr,dpr);}
  cyw=Math.cos(yaw+yawOff);syw=Math.sin(yaw+yawOff);cp=Math.cos(pitch);spn=Math.sin(pitch);
  cx=vx+vw/2;cyc=H/2;f=.4*Math.min(vw,H*1.5)*DIST/42*zoom;
  /* zbor continuu din spațiu spre o planetă: camera își mută ținta pe planeta aleasă */
  TX=0;TY=0;const fb=follow&&solar()?bodies[sel]:null;
  if(fb&&fb.alive){const a=(fb.j+fo(fb.r))*DT;TX=(fb.r+2)*Math.cos(a);TY=(fb.r+2)*Math.sin(a);}
  SUNYY=(-TX*syw-TY*cyw)*cp;
  back.length=0;front.length=0;backS.length=0;frontS.length=0;
  const sr=sunRadius(gen+frac),sc=scaleA,hz=solar()?hzCenter(gen):-99;
  ctx.lineWidth=dpr;
  if(solar()){
    for(const b of bodies)if(b.alive)circle(b.r+2,"rgba(255,255,255,.13)");
    if(hz>0&&gen<900){circle(Math.max(.5,hz-1.5),"rgba(110,230,140,.4)",[4*dpr,4*dpr]);circle(hz+1.5,"rgba(110,230,140,.4)",[4*dpr,4*dpr]);}
    if(probe&&probe.trail.length>2){ctx.strokeStyle="rgba(255,255,255,.55)";ctx.beginPath();
      for(let k=0;k<probe.trail.length;k+=2){const rad=probe.trail[k]+2,a=probe.trail[k+1]*DT,q=proj(rad*Math.cos(a),rad*Math.sin(a),.85);k?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1]);}
      ctx.stroke();}
  }
  if(scene==="G"){const k=1.7,o=M/2-.5;
    for(let z=0;z<M;z++)for(let y=0;y<M;y++)for(let x=0;x<M;x++)if(cube[cidx(x,y,z)])put((x-o)*k,(y-o)*k,(z-o)*k,1.5,Math.floor(z*(R-1)/(M-1)));
    ctx.strokeStyle="rgba(255,255,255,.18)";const e=M/2*k;
    for(const[a,b]of[[0,1],[1,3],[3,2],[2,0],[4,5],[5,7],[7,6],[6,4],[0,4],[1,5],[2,6],[3,7]]){const p=proj(a&1?e:-e,a&2?e:-e,a&4?e:-e),q=proj(b&1?e:-e,b&2?e:-e,b&4?e:-e);ctx.beginPath();ctx.moveTo(p[0],p[1]);ctx.lineTo(q[0],q[1]);ctx.stroke();}
  }else for(let r=0;r<R;r++){
    if(scene==="N"&&gen>=200&&r>=13&&r<=15)continue;
    const a0=fo(r)*DT,c0=Math.cos(a0),s0=Math.sin(a0),rad=(r+2)*sc,ci=(solar()&&zoneOf(r+2,gen)===3)?C_GREEN:r;
    for(let z=0;z<Z;z++){const b=(r*Z+z)*S,wz=(z-ZH)*.85*sc;
      for(let j=0;j<S;j++)if(cur[b+j])put(rad*(c0*cosJ[j]-s0*sinJ[j]),rad*(s0*cosJ[j]+c0*sinJ[j]),wz,.5,ci);}
  }
  const tags=[];
  if(solar()){
    bodies.forEach((b,k)=>{if(!b.alive)return;
      const a=(b.j+fo(b.r))*DT,x=(b.r+2)*Math.cos(a),y=(b.r+2)*Math.sin(a),pr=bodyRadius(b);
      pal[C_PL+k%40]=bodyColor(b);ball(x,y,0,pr,3,C_PL+k%40,false,true);
      const ringed=b.scripted?b.name==="Saturn":(b.w===2&&b.r+2>=SNOW&&k%2===0);
      if(ringed&&pr>.8)for(let q=0;q<56;q++){const t=q/56*2*Math.PI,rr=pr*(1.6+.5*(q%2));put(x+rr*Math.cos(t),y+rr*Math.sin(t),0,.28,C_RING);}
      if(b.stage===4){const t=(gen+frac)*.4;put(x+(pr+.5)*Math.cos(t),y+(pr+.5)*Math.sin(t),.3,.3,C_PROBE,true);put(x-(pr+.8)*Math.cos(t*.7),y-(pr+.8)*Math.sin(t*.7),-.3,.3,C_PROBE,true);}
      {const nm=moonCount(b);
        for(let q=0;q<nm;q++){const t=(gen+frac)*(.5-.07*q)+q*2.1,rr=pr+.55+q*.38;put(x+rr*Math.cos(t),y+rr*Math.sin(t),.25*Math.sin(t+q),.24,C_RING,true);}}
      tags.push([b.name+(b.stage?" · "+STAGES[b.stage]:""),x,y,pr,k]);});
    if(probe&&probe.state==="zbor"){const a=(probe.j+fo(probe.r))*DT,rad=probe.r+2+probe.prog;
      for(let q=-1;q<=1;q++)put(rad*Math.cos(a)+q*.3,rad*Math.sin(a),.85+Math.abs(q)*.3,.45,C_PROBE);}
    for(const c of comets){const a=(c.j+fo(c.r))*DT,ca=Math.cos(a),sa=Math.sin(a),rad=c.r+2;
      put(rad*ca,rad*sa,0,.5,C_PROBE,true);for(let q=1;q<8;q++)put((rad+q*.7)*ca,(rad+q*.7)*sa,0,.45-q*.04,C_SUN);}
    if(scene==="N"&&gen>=200){for(let k=0;k<BK;k++){const rad=beltRad(beltA[k]);for(let s=0;s<BS;s++)if(beltOn[k*BS+s]){const a=s*2*Math.PI/BS+beltNk[k]*beltT;put(rad*Math.cos(a),rad*Math.sin(a),0,.2,14);}}}
    for(let q=0,nq=Math.min(150,swarm>>1);q<nq;q++){const t=q*2.399+(gen+frac)*.05,rr=4.4+.5*Math.sin(q);put(rr*Math.cos(t),rr*Math.sin(t),.6*Math.sin(q*1.7),.22,C_PROBE,true);}
    if(sr>0)ball(0,0,0,sr,6,C_SUN,true);
  }
  ctx.globalCompositeOperation="lighter";drawList(back);ctx.globalCompositeOperation="source-over";drawList(backS);ctx.globalCompositeOperation="lighter";
  if(sr>0){const c=sunColor(gen),sq=proj(0,0,0),s0=sq[2],rr=sr*s0,sx=sq[0],sy=sq[1];pal[C_SUN]="rgba("+c[0]+","+c[1]+","+c[2]+",.55)";
    ctx.globalCompositeOperation="source-over";
    ctx.fillStyle="rgb("+Math.round(c[0]*.55)+","+Math.round(c[1]*.5)+","+Math.round(c[2]*.45)+")";
    ctx.beginPath();ctx.arc(sx,sy,rr,0,7);ctx.fill();
    ctx.globalCompositeOperation="lighter";
    const g2=ctx.createRadialGradient(sx,sy,rr*.2,sx,sy,rr*2.6+6*dpr);
    g2.addColorStop(0,"rgba("+c[0]+","+c[1]+","+c[2]+",.55)");g2.addColorStop(1,"rgba("+c[0]+","+c[1]+","+c[2]+",0)");
    ctx.fillStyle=g2;ctx.beginPath();ctx.arc(sx,sy,rr*2.6+6*dpr,0,7);ctx.fill();}
  drawList(front);
  ctx.globalCompositeOperation="source-over";drawList(frontS);
  if(main)hits=tags.map(t=>{const q=proj(t[1],t[2],0);return[q[0],q[1],t[4]]});
  if(showLabels&&solar()){ctx.font=(11*dpr)+"px ui-monospace,Menlo,Consolas,monospace";
    for(const t of tags){const q=proj(t[1],t[2],0);ctx.fillStyle=t[4]===sel?"#ffd166":"rgba(230,236,246,.85)";ctx.fillText(t[0],q[0]+t[3]*q[2]+5*dpr,q[1]-t[3]*q[2]-3*dpr);}
    ctx.fillStyle="rgba(230,236,246,.85)";
    if(sr>0){const nm=gen<200?"Protosoare":gen<760?"Soare":gen<900?"Gigantă roșie":"Pitică albă";const sq=proj(0,0,0);ctx.fillText(nm,sq[0]+sr*sq[2]+6*dpr,sq[1]-sr*sq[2]-4*dpr);}
    if(hz>0&&gen<900){const q=proj(0,-(hz+1.5),0);ctx.fillStyle="rgba(110,230,140,.8)";ctx.fillText("zona locuibilă",q[0],q[1]+12*dpr);}
    ctx.fillStyle="rgba(230,236,246,.5)";
    for(let r=0;r<R;r++)if(gapName[r]&&!(scene==="N"&&r>=13&&r<=15)){const q=proj(r+2,0,0);ctx.fillText("lacună "+gapName[r],q[0],q[1]);}
  }
  ctx.restore();
}
function render(){
  ctx.setTransform(1,0,0,1,0,0);ctx.globalCompositeOperation="source-over";ctx.fillStyle="#05070c";ctx.fillRect(0,0,W,H);
  if(hidden){ctx.fillStyle="rgba(230,236,246,.85)";ctx.font=(16*dpr)+"px ui-monospace,Menlo,Consolas,monospace";ctx.textAlign="center";ctx.fillText("Sistem ascuns — răspunde în laborator, apoi deschide-l",W/2,H/2);ctx.textAlign="left";return;}
  /* Ideea 11 — două camere decalate, imagine alăturată */
  if(stereo){const e=.035*(stereo===1?1:-1);renderView(0,W/2,-e,true);renderView(W/2,W/2,e,false);}
  else renderView(0,W,0,true);
}

function drawGlobe(){
  const w=gl.width,c=w/2,Rg=w*.44;gctx.clearRect(0,0,w,w);
  const b=bodies[sel];
  if(!solar()||!b||!b.alive){$("ginfo").textContent=solar()?"Alege o planetă din listă sau atinge-o în scenă, după ce apar planetele.":"Suprafețele există doar în scenele cu sistem solar.";return;}
  const z=zoneOf(b.r+2,gen),rule=BOARD_RULES[z];
  gctx.fillStyle=z===3?"#0c2540":z===1?"#40140c":"#1a2230";gctx.beginPath();gctx.arc(c,c,Rg,0,7);gctx.fill();
  gctx.fillStyle=z===3?"#7dffa8":z===1?"#ffb36b":"#bfe6ff";
  const spin=gen*.02+frac*.02;let alive=0;
  for(let y=0;y<BH;y++){const lat=((y+.5)/BH-.5)*Math.PI*.94,cl=Math.cos(lat),sl=Math.sin(lat);
    for(let x=0;x<BW;x++)if(b.board[y*BW+x]){alive++;
      const lon=(x+.5)/BW*2*Math.PI+spin,zc=cl*Math.cos(lon);if(zc<=0)continue;
      const s=Math.max(1.5,Rg*.11*zc);gctx.fillRect(c+cl*Math.sin(lon)*Rg-s/2,c-sl*Rg-s/2,s,s);}}
  $("ginfo").textContent=b.name+" — "+bodyType(b)+", inel "+b.r+". Suprafața este "+rule[1]+", regula "+rule[0]+", "+alive+" celule vii. Stadiu: "+STAGES[b.stage]+" ("+Math.round(b.evo)+"/100), complexitate "+b.cx.toFixed(2)+". Luni: "+moonCount(b)+". Resurse: "+bodyResources(b)+". Adresa: "+universeCode()+"-P"+(sel+1)+".";
  drawEditor(b,z);
}
/* editor: harta plană a planetei, pe care desenezi organismele cu mouse-ul sau degetul */
const ed=$("editor"),ectx=ed.getContext("2d");
function drawEditor(b,z){
  const cw=ed.width/BW;ectx.fillStyle=z===3?"#0c2540":z===1?"#40140c":"#1a2230";ectx.fillRect(0,0,ed.width,ed.height);
  ectx.fillStyle=z===3?"#7dffa8":z===1?"#ffb36b":"#bfe6ff";
  for(let y=0;y<BH;y++)for(let x=0;x<BW;x++)if(b.board[y*BW+x])ectx.fillRect(x*cw+1,y*cw+1,cw-1,cw-1);
}
function edCell(e){const r=ed.getBoundingClientRect(),x=Math.floor((e.clientX-r.left)/r.width*BW),y=Math.floor((e.clientY-r.top)/r.height*BH);
  return(x<0||y<0||x>=BW||y>=BH)?-1:y*BW+x}
ed.addEventListener("pointerdown",e=>{const b=bodies[sel],i=edCell(e);if(!b||!b.alive||i<0)return;painting=b.board[i]?0:1;act({t:"e",p:sel,i:i,v:painting});ed.setPointerCapture(e.pointerId);});
ed.addEventListener("pointermove",e=>{if(painting<0)return;const b=bodies[sel],i=edCell(e);if(b&&i>=0&&b.board[i]!==painting)act({t:"e",p:sel,i:i,v:painting});});
ed.addEventListener("pointerup",()=>{painting=-1;});ed.addEventListener("pointercancel",()=>{painting=-1;});
/* jurnal de descoperiri: catalogul lumilor din universul curent */
function drawJournal(){
  const rows=bodies.map((b,i)=>b.alive?[i,b.name,bodyType(b),["fără soare","fierbinte","rece","temperată"][zoneOf(b.r+2,gen)],STAGES[b.stage],bodyResources(b)]:null).filter(Boolean);
  const sig=scene+seed+sel+rows.map(r=>r.join("|")).join(";");if(sig===jsig)return;jsig=sig;
  const tb=$("jbody");tb.innerHTML="";
  for(const r of rows){const tr=document.createElement("tr");if(r[0]===sel)tr.className="on";
    for(let k=1;k<r.length;k++){const td=document.createElement("td");td.textContent=r[k];tr.appendChild(td);}
    tr.onclick=()=>{sel=r[0];$("psel").value=sel;};tb.appendChild(tr);}
  let seen=[];try{seen=JSON.parse(localStorage.getItem("viata3d-descoperiri")||"[]");}catch(e){}
  $("jinfo").textContent=(solar()?(rows.length?(scene==="E"?"Steaua "+procName(seed,0)+" · ":"")+rows.length+" lumi catalogate.":"Catalogul se umple când apar planetele."):"Catalogul există doar în scenele cu sistem solar.")+(seen.length?" Universuri explorate pe acest dispozitiv: "+seen.length+".":"");
}
function recordDiscovery(){
  const code=scene+"-"+seed;if(!solar()||gen<480||recorded===code)return;recorded=code;
  try{const seen=JSON.parse(localStorage.getItem("viata3d-descoperiri")||"[]");
    if(seen.indexOf(code)<0){seen.push(code);localStorage.setItem("viata3d-descoperiri",JSON.stringify(seen.slice(-200)));jsig="";}}catch(e){}
}
/* centura la scară reală: vedere de sus și histograma ocupării pe inele */
const bc=$("beltc"),bctx=bc.getContext("2d");
function drawBelt(){
  const w=bc.width,h=bc.height;bctx.fillStyle="#05070c";bctx.fillRect(0,0,w,h);
  if(!solar()){$("binfo").textContent="Centura există doar în scenele cu sistem solar.";return;}
  const c=h/2,sc=(h/2-6)/3.5;bctx.fillStyle="#ffd166";bctx.beginPath();bctx.arc(c,c,4,0,7);bctx.fill();
  bctx.fillStyle="rgba(255,164,92,.85)";
  for(let k=0;k<BK;k++){const rad=beltA[k]*sc;for(let s=0;s<BS;s++)if(beltOn[k*BS+s]){const a=s*2*Math.PI/BS+beltNk[k]*beltT;bctx.fillRect(c+rad*Math.cos(a)-1,c+rad*Math.sin(a)-1,2,2);}}
  const x0=h+30,x1=w-14,base=h-34,top=26,xa=a=>x0+(a-2)/(3.5-2)*(x1-x0);
  bctx.fillStyle="#ffa45c";const bw=(x1-x0)/BK;
  for(let k=0;k<BK;k++){const o=beltOcc(k);bctx.fillRect(xa(beltA[k])-bw/2+1,base-o*(base-top),bw-1,o*(base-top));}
  bctx.font="20px ui-monospace,Menlo,Consolas,monospace";bctx.textAlign="center";
  for(const q of BELT_RES){const x=xa(q[1]);bctx.strokeStyle="rgba(255,255,255,.35)";bctx.beginPath();bctx.moveTo(x,top-4);bctx.lineTo(x,base);bctx.stroke();bctx.fillStyle="#e6ebf2";bctx.fillText(q[0],x,top-8);}
  bctx.fillStyle="#8a94a3";for(const a of[2,2.5,3,3.5])bctx.fillText(a.toFixed(1),xa(a),base+24);
  bctx.textAlign="left";
  $("binfo").textContent=gen<200?"Centura începe să fie modelată după aprinderea Soarelui.":"Au trecut "+(beltT/(2*Math.PI)).toFixed(1)+" ani jovieni. Axa este distanța față de Soare în unități astronomice; liniile marchează rezonanțele reale cu Jupiter. Lacunele nu sunt desenate: apar acolo unde conjuncțiile se repetă în aceleași locuri.";
}
/* carota geologică și cerul planetei alese; portretul universului; harta galaxiei */
const co=$("core"),coctx=co.getContext("2d"),sk=$("sky"),skctx=sk.getContext("2d"),ky=$("kymo"),kyctx=ky.getContext("2d"),ga=$("gal"),gactx=ga.getContext("2d");
let kymoDrawn=-1,galaxy=[],galHits=[];
function drawExtras(){
  const b=bodies[sel];coctx.fillStyle="#05070c";coctx.fillRect(0,0,co.width,co.height);skctx.fillStyle="#05070c";skctx.fillRect(0,0,sk.width,sk.height);
  const k=kardashev();$("lift").disabled=k<2;$("lift").textContent=k<2?"Ridicare stelară (cere tipul II)":lifting?"Oprește ridicarea stelară":"Ridicare stelară";
  if(document.activeElement!==$("rep"))$("rep").value=universeCode()+"|"+actionsToText();
  $("repinfo").textContent=actions.length+" intervenții notate. Codul de mai sus reface universul cu tot cu ele."+(replay.length?" Mai sunt "+replay.length+" de rejucat.":"");
  if(!solar()||!b||!b.alive){$("skyinfo").textContent="Cerul și carota apar după ce alegi o planetă.";return;}
  const L=b.core.length,cw=co.width/BW,rowH=Math.max(1,co.height/Math.max(L,1)),st=Math.max(1,Math.ceil(L/co.height));
  for(let i=0;i<L;i+=st){const row=b.core[i],z=row[BW],y=i/L*co.height;
    for(let x=0;x<BW;x++){const d=Math.min(1,row[x]/10);if(!d)continue;coctx.fillStyle=z===3?"rgba(125,255,168,"+d+")":z===1?"rgba(255,179,107,"+d+")":"rgba(191,230,255,"+d+")";coctx.fillRect(x*cw,y,cw,Math.max(1,rowH*st));}}
  /* cerul: panoramă de 360°, centrată pe direcția în care planeta „privește” acum */
  const w=sk.width,h=sk.height,pa=(b.j+fo(b.r))*DT,px=(b.r+2)*Math.cos(pa),py=(b.r+2)*Math.sin(pa),spin=(age+frac)*.09;
  const sr=sunRadius(gen),dS=Math.hypot(px,py),bS=Math.atan2(-py,-px),day=sr>0?Math.max(0,Math.cos(bS-spin)):0,c=sunColor(gen);
  const g=skctx.createLinearGradient(0,0,0,h);g.addColorStop(0,"rgb("+Math.round(8+c[0]*.25*day)+","+Math.round(12+c[1]*.35*day)+","+Math.round(24+c[2]*.6*day)+")");g.addColorStop(1,"rgb("+Math.round(20+c[0]*.5*day)+","+Math.round(22+c[1]*.4*day)+","+Math.round(30+c[2]*.3*day)+")");
  skctx.fillStyle=g;skctx.fillRect(0,0,w,h-30);skctx.fillStyle="#1b1f24";skctx.fillRect(0,h-30,w,30);
  const X=bear=>{let d=(bear-spin)%(2*Math.PI);if(d<-Math.PI)d+=2*Math.PI;if(d>Math.PI)d-=2*Math.PI;return w/2+d/Math.PI*w/2};
  skctx.font="18px ui-monospace,Menlo,Consolas,monospace";skctx.textAlign="center";
  if(sr>0){const rad=Math.max(5,Math.min(h*.8,sr/dS*260));skctx.fillStyle="rgb("+c[0]+","+c[1]+","+c[2]+")";skctx.beginPath();skctx.arc(X(bS),h-30-rad*.6-10,rad,0,7);skctx.fill();}
  bodies.forEach(o=>{if(!o.alive||o===b)return;const a=(o.j+fo(o.r))*DT,dx=(o.r+2)*Math.cos(a)-px,dy=(o.r+2)*Math.sin(a)-py,d=Math.hypot(dx,dy),x=X(Math.atan2(dy,dx));
    skctx.fillStyle=bodyColor(o);skctx.beginPath();skctx.arc(x,h-90,Math.max(2,Math.min(22,bodyRadius(o)/d*70)),0,7);skctx.fill();skctx.fillStyle="rgba(230,236,246,.8)";skctx.fillText(o.name,x,h-120);});
  for(const cm of comets){const a=(cm.j+fo(cm.r))*DT,dx=(cm.r+2)*Math.cos(a)-px,dy=(cm.r+2)*Math.sin(a)-py,x=X(Math.atan2(dy,dx));skctx.strokeStyle="rgba(255,255,255,.8)";skctx.lineWidth=2;skctx.beginPath();skctx.moveTo(x,h-150);skctx.lineTo(x+26,h-166);skctx.stroke();}
  skctx.textAlign="left";
  $("skyinfo").textContent="Cerul de pe "+b.name+": "+(sr<=0?"încă fără soare":day>.02?"zi":"noapte")+". Soarele se află la "+dS.toFixed(1)+" unități. Carota de alături are "+L+" straturi, cele mai noi jos; verde înseamnă suprafață vie, portocaliu fierbinte, albastru înghețată.";
}
function drawKymo(){
  const w=ky.width,h=ky.height,rh=(h-24)/R;
  if(!solar()){if(kymoDrawn!==-2){kyctx.fillStyle="#05070c";kyctx.fillRect(0,0,w,h);kymoDrawn=-2;$("kinfo").textContent="Portretul se desenează în scenele cu sistem solar.";}return;}
  if(kymoDrawn<0){kyctx.fillStyle="#05070c";kyctx.fillRect(0,0,w,h);kymoDrawn=0;
  $("kinfo").textContent="Timpul curge spre dreapta, Soarele este sus, marginea sistemului jos. Culoarea arată cât praf are fiecare inel; punctele verzi sunt nașteri de planete, cele roșii impacturi, cele albe planete înghițite. Banda de jos este codul universului, în pixeli.";
    /* codul universului, scris ca bandă de pixeli sub imagine: 8 pixeli pe caracter */
    const code=universeCode();for(let i=0;i<code.length;i++)for(let q=0;q<8;q++){kyctx.fillStyle=(code.charCodeAt(i)>>q&1)?"#ffd166":"#2a3340";kyctx.fillRect(8+(i*8+q)*4,h-10,3,6);}}
  for(;kymoDrawn<kymo.length;kymoDrawn++){const col=kymo[kymoDrawn],x=kymoDrawn*.8;if(x>=w)break;
    for(let r=0;r<R;r++){const d=col[r];if(d){const v=Math.min(1,d/110);kyctx.fillStyle="rgb("+Math.round(40+215*v)+","+Math.round(30+130*v)+","+Math.round(30+60*v*v)+")";kyctx.fillRect(x,r*rh,1,rh);}}
    const sr=col[R]/20;if(sr>0){kyctx.fillStyle="#ffe9a8";kyctx.fillRect(x,0,1,Math.max(1,(sr-2)*rh));}}
  for(const e of kymoEv){if(e.done)continue;e.done=1;const x=e[0]*.8;
    if(e[1]<0){kyctx.fillStyle="rgba(255,255,255,.6)";kyctx.fillRect(x,0,1,h-24);kyctx.font="18px ui-monospace,Menlo,Consolas,monospace";kyctx.fillText(e[2],x+4,h-30);}
    else{kyctx.fillStyle=e[2]==="planetă"?"#7dffa8":e[2]==="impact"?"#ff6b6b":"#ffffff";kyctx.fillRect(x-2,e[1]*rh-2,5,5);}}
}
/* Ideea 8 — centura ca instrument: fiecare inel cântă frecvența lui orbitală peste isonul lui Jupiter */
function listenBelt(off){
  if(!off&&!ac){try{ac=new(window.AudioContext||window.webkitAudioContext)();}catch(e){$("binfo").textContent="Sunetul nu poate porni în acest browser.";return;}}
  if(!off&&ac.state==="suspended")ac.resume().catch(()=>{});
  const A=off||ac;return beltScore(A);
}
function beltScore(ac){
  const t0=ac.currentTime+.05,drone=ac.createOscillator(),dg=ac.createGain();drone.frequency.value=55;dg.gain.value=.05;drone.connect(dg);dg.connect(ac.destination);drone.start(t0);drone.stop(t0+BK*.12+.6);
  for(let k=BK-1;k>=0;k--){const o=beltOcc(k);if(o<.05)continue;const t=t0+(BK-1-k)*.12,os=ac.createOscillator(),g=ac.createGain();
    os.frequency.value=55*beltNk[k];g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.09*o*o,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+.11);os.connect(g);g.connect(ac.destination);os.start(t);os.stop(t+.14);}
  $("binfo").textContent="Se aude centura dinspre exterior spre interior, peste nota lui Jupiter (55 Hz). Notele aproape dispar pe octavă (2:1, 110 Hz), pe 7:3, pe 5:2, pe duodecimă (3:1, 165 Hz) și pe dubla octavă (4:1, 220 Hz).";
}
function drawGalaxy(){
  const w=ga.width,h=ga.height,f=$("gfilter").value;gactx.fillStyle="#05070c";gactx.fillRect(0,0,w,h);galHits=[];let shown=0;
  for(const s of galaxy){const ours=s[1]===8&&s[3]&&s[2]>=2;
    if(f==="ours"?!ours:(f!=="all"&&s[1]!==+f))continue;shown++;
    const hh=hash2(s[0],911),x=12+hh%(w-24),y=12+(hh>>>12)%(h-24);
    gactx.fillStyle=["#8a94a3","#8a94a3","#8a94a3","#8a94a3","#8a94a3","#9fe6e6","#5a7dff","#ffd166","#ffa45c","#ff6b6b"][Math.min(9,s[1])];
    gactx.beginPath();gactx.arc(x,y,2+s[2]*1.2,0,7);gactx.fill();
    if(scene==="E"&&s[0]===seed){gactx.strokeStyle="#fff";gactx.lineWidth=2;gactx.beginPath();gactx.arc(x,y,10,0,7);gactx.stroke();}
    galHits.push([x,y,s[0]]);}
  $("galinfo").textContent=shown+" din "+galaxy.length+" sisteme. Culoarea arată numărul de planete (5 turcoaz, 6 albastru, 7 galben, 8 portocaliu, 9 roșu), mărimea numărul de giganți. Atinge o stea ca să vizitezi sistemul.";
}
function loadGalaxy(text){const out=[];
  for(const ln of text.split(/\r?\n/)){const p=ln.split(",");if(p.length<4||!/^\d+$/.test(p[0]))continue;out.push([+p[0],+p[1],+p[2],+p[3]]);}
  if(out.length){galaxy=out;drawGalaxy();}return out.length;}
function drawSpark(){
  const w=sp.width,h=sp.height;sctx.clearRect(0,0,w,h);
  if(scene!=="R"&&scene!=="X"){$("sinfo").textContent="Graficul entropiei apare în scenele „Timp reversibil” și „Spațiu în expansiune”.";return;}
  sctx.strokeStyle="#ffa45c";sctx.lineWidth=2;sctx.beginPath();
  const n=hist.length,st=Math.max(1,n/w);
  for(let k=0;k<n;k+=st){const i=Math.floor(k),x=n>1?i/(n-1)*w:0,y=h-4-hist[i]*(h-8);k?sctx.lineTo(x,y):sctx.moveTo(x,y);}
  sctx.stroke();
  $("sinfo").textContent=scene==="R"?("Entropie "+entropy.toFixed(3)+" · direcția timpului: "+(revDir>0?"înainte":"înapoi")+(gen===0?" · stare inițială "+(demonCost?"modificată de demon":hashCur()===revInitHash?"refăcută exact":"diferită"):"")):("Entropie "+entropy.toFixed(3)+" · factor de scară "+scaleA.toFixed(2)+(expFrozen()?" · univers înghețat":""));
}
function drawQR(){
  const code=universeCode(),m=qrMatrix(code),w=qr.width;qctx.fillStyle="#fff";qctx.fillRect(0,0,w,w);
  if(!m)return;const q=Math.floor(w/29);qctx.fillStyle="#000";
  for(let y=0;y<21;y++)for(let x=0;x<21;x++)if(m[y][x])qctx.fillRect((x+4)*q,(y+4)*q,q,q);
}

/* Ideea 9 — muzica sferelor: fiecare inel are nota vitezei lui de rotație */
function blip(fr,g,d,type){
  if(!ac)return;const t=ac.currentTime,o=ac.createOscillator(),ga=ac.createGain();
  o.type=type||"sine";o.frequency.value=fr;ga.gain.setValueAtTime(.0001,t);ga.gain.linearRampToValueAtTime(g,t+.012);ga.gain.exponentialRampToValueAtTime(.0001,t+d);
  o.connect(ga);ga.connect(ac.destination);o.start(t);o.stop(t+d+.05);
}
const ringFreq=r=>110*Math.pow(om[r]/om[R-1],.6);
function playStep(){
  if(!sound||!ac)return;
  const top=[];for(let r=0;r<R;r++)if(births[r])top.push([births[r],r]);
  top.sort((a,b)=>b[0]-a[0]);
  for(let k=0;k<Math.min(4,top.length);k++)blip(ringFreq(top[k][1]),Math.min(.07,.006*top[k][0]),.28);
  for(const b of bodies)if(b.chime){b.chime=false;if(b.alive)blip(ringFreq(b.r)*2,.1,.9,"triangle");}
}

let shownKey="";
function hud(){
  if(hidden){$("gen").textContent="?";$("pop").textContent="?";$("npl").textContent="?";$("event").textContent="";$("etime").textContent="";$("ename").textContent="";$("desc").textContent="Un univers rulează ascuns. Răspunde la întrebarea din laborator ca să îl deschizi.";shownKey="";labHud();return;}
  $("gen").textContent=solar()?age:gen;$("pop").textContent=pop;$("npl").textContent=bodies.filter(p=>p.alive).length;
  $("event").textContent=lastEvent;
  $("prog").style.width=(solar()?100*Math.min(1,gen/END):scene==="X"?100*Math.min(1,gen/480):0)+"%";
  const k=solar()?epochIndex(gen):-1,key=scene+k;
  if(key!==shownKey){shownKey=key;
    if(solar()){const e=EPOCHS[k];$("etime").textContent=e.t+" · "+SCENES[scene];$("ename").textContent=e.n;$("desc").textContent=e.d+(scene==="E"&&k===2?" În această scenă numărul, locul și mărimea planetelor ies din automat și diferă de la o sămânță la alta.":"");}
    else{const i=SCENE_INFO[scene];$("etime").textContent=i[0];$("ename").textContent=i[1];$("desc").textContent=i[2];}
    [...$("chips").children].forEach((b,i)=>b.setAttribute("aria-current",i===k));
    $("chips").style.display=solar()?"flex":"none";
    [...$("tabs").children].forEach(b=>b.setAttribute("aria-current",b.dataset.s===scene));
    $("rev").style.display=scene==="R"?"":"none";$("demon").style.display=scene==="R"?"":"none";$("lift").style.display=solar()?"":"none";$("phys").parentElement.style.display=solar()?"":"none";$("probe").style.display=solar()||scene==="G"?"":"none";$("probe").textContent=scene==="G"?"Lansează planor":"Lansează sonda";$("rel").parentElement.style.display=solar()?"":"none";$("brush").style.display=solar()?"":"none";$("rule3d").parentElement.style.display=solar()?"":"none";$("follow").parentElement.style.display=solar()?"":"none";$("wide").parentElement.style.display=scene==="E"?"":"none";
  }
  const sig=scene+bodies.map(b=>b.alive?1:0).join("");
  if(sig!==bodySig){bodySig=sig;const s=$("psel");s.innerHTML="";
    bodies.forEach((b,i)=>{if(!b.alive)return;const o=document.createElement("option");o.value=i;o.textContent=b.name;s.appendChild(o);});
    if(!bodies[sel]||!bodies[sel].alive){sel=-1;for(let i=0;i<bodies.length;i++)if(bodies[i].alive&&(sel<0||bodies[i].name==="Pământ"))sel=i;}
    /* fără planete, lista nu rămâne goală: spune de ce și se dezactivează */
    if(!s.options.length){const o=document.createElement("option");o.value=-1;o.textContent=solar()?"— încă nicio planetă —":"— scena nu are planete —";s.appendChild(o);}
    s.disabled=sel<0;s.value=sel;}
  {const has=solar()&&sel>=0&&bodies[sel]&&bodies[sel].alive;
    $("pbody").style.display=has?"":"none";$("skybody").style.display=has?"":"none";$("pnone").style.display=has?"none":"";
    $("pjump").textContent=solar()?"Sari la apariția planetelor":"Deschide „Sistemul nostru”";
    $("entcard").style.display=scene==="R"||scene==="X"?"":"none";}
  if(pendingSel>=0&&bodies[pendingSel]&&bodies[pendingSel].alive){sel=pendingSel;pendingSel=-1;$("psel").value=sel;}
  drawGlobe();drawSpark();drawBelt();drawJournal();recordDiscovery();drawKymo();drawExtras();labHud();
}
function setRun(on){running=on;$("play").textContent=on?"❚❚ Oprește":"▶ Pornește";last=0;}
function resize(){dpr=Math.min(2,window.devicePixelRatio||1);const r=cv.getBoundingClientRect();
  W=cv.width=Math.round(r.width*dpr);H=cv.height=Math.round(r.height*dpr);render();}
function restart(sc,sd,keepReplay){
  if(!keepHidden){if(hidden){bodySig="";jsig="";}hidden=false;}
  reset(sc,sd);actions=[];if(!keepReplay)replay=[];kymoDrawn=-1;
  if(opts.rule)actions.push({a:0,t:"r",v:opts.rule});if(opts.phys)actions.push({a:0,t:"f",v:1});if(opts.rel)actions.push({a:0,t:"t",v:1});
  frac=0;ffTarget=-1;revDir=1;hist=[entropy];shownKey="";bodySig="";sel=-1;
  $("wide").checked=opts.wide;
  if(!hidden){$("code").value=universeCode();drawQR();
    try{location.hash=universeCode();}catch(e){}}
  $("rev").textContent="⏪ Inversează timpul";
}
function finished(){return solar()?gen>=END:scene==="X"?gen>=480:(revDir<0&&gen<=0)}
function advance(){
  if(scene==="R"){stepRev(revDir);if(revDir>0)hist.push(entropy);else hist.pop();}
  else{step();if(scene==="X")hist.push(entropy);playStep();}
}
function loop(t){
  if(labJob()){frac=0;last=0;}
  else if(ffTarget>gen){const t0=performance.now();while(gen<ffTarget&&performance.now()-t0<14)step();frac=0;if(gen>=ffTarget)ffTarget=-1;last=0;}
  else if(running){
    if(last){frac+=(t-last)*speed/1000;let k=0;
      while(frac>=1&&k<6){if(finished()){frac=0;setRun(false);break;}advance();frac-=1;k++;}
      if(frac>=1)frac=0;}
    last=t;
  }
  render();hud();requestAnimationFrame(loop);
}

Object.keys(SCENES).forEach(k=>{const b=document.createElement("button");b.textContent=SCENES[k];b.dataset.s=k;
  b.onclick=()=>{restart(k,seed);setRun(true);};$("tabs").appendChild(b);});
EPOCHS.forEach((e,i)=>{const b=document.createElement("button");b.textContent=(i+1)+". "+e.n;
  b.onclick=()=>{if(e.g<gen)restart(scene,seed);ffTarget=e.g;frac=0;if(!running)setRun(true);};$("chips").appendChild(b);});
$("play").onclick=()=>{if(finished()&&scene!=="R")restart(scene,seed);setRun(!running);};
$("restart").onclick=()=>{restart(scene,seed);setRun(true);};
$("newseed").onclick=()=>{restart(scene,1+Math.floor(Math.random()*999999));setRun(true);};
$("labels").onchange=e=>{showLabels=e.target.checked;};
$("follow").onchange=e=>{follow=e.target.checked;zoom=follow?2.4:1;$("zoom").value=Math.round(zoom*100);};
$("wide").onchange=e=>{opts.wide=e.target.checked;restart(scene,seed);setRun(true);};
$("rel").onchange=e=>{act({t:"t",v:e.target.checked?1:0});$("code").value=universeCode();drawQR();};
$("stereo").onclick=()=>{stereo=(stereo+1)%3;$("stereo").textContent="3D: "+["oprit","paralel (VR)","încrucișat"][stereo];};
$("sound").onclick=()=>{sound=!sound;
  if(sound&&!ac){try{ac=new(window.AudioContext||window.webkitAudioContext)();}catch(e){sound=false;}}
  if(ac&&sound&&ac.state==="suspended")ac.resume().catch(()=>{});
  $("sound").textContent="Sunet: "+(sound?"pornit":"oprit");};
$("full").onclick=()=>{const w=$("wrap");try{(document.fullscreenElement?document.exitFullscreen():w.requestFullscreen()).catch(()=>{});}catch(e){}};
$("probe").onclick=()=>{if(scene==="G"){const q=()=>Math.floor(Math.random()*M);addGlider(q(),q(),q(),q());count();lastEvent="Planor lansat";return;}let d=0;for(let i=0;i<9;i++)d|=probeDesign[i]<<i;const had=probe;act({t:"s",d:d});if(probe===had&&(!probe||probe.state!=="zbor"))lastEvent="Nu există încă nicio planetă de pe care să plece sonda.";};
$("exitfs").onclick=()=>{try{document.exitFullscreen().catch(()=>{});}catch(e){}};
$("rev").onclick=()=>{revDir=-revDir;$("rev").textContent=revDir>0?"⏪ Inversează timpul":"⏩ Timp înainte";if(!running)setRun(true);};
$("speed").oninput=e=>{speed=+e.target.value;$("spv").textContent=speed+"/s";};
$("zoom").oninput=e=>{zoom=e.target.value/100;};
$("psel").onchange=e=>{sel=+e.target.value;};
$("pjump").onclick=()=>{if(!solar()){restart("N",seed);}else if(gen>=END||!bodies.some(b=>b.alive)&&gen>=440)restart(scene,seed);ffTarget=scene==="E"?260:205;frac=0;setRun(true);};
$("phys").onchange=e=>{act({t:"f",v:e.target.checked?1:0});};
$("lift").onclick=()=>{act({t:"l",v:lifting?0:1});lastEvent=lifting?"Ridicare stelară: Soarele pierde masă, trăiește mai mult, iar zona locuibilă se strânge":"Ridicarea stelară s-a oprit";};
$("demon").onclick=()=>{demonMoves(50);hist.push(entropy);lastEvent="Demonul a cheltuit "+demonCost.toFixed(0)+" biți și a câștigat "+demonGain.toFixed(0)+" biți de ordine";};
$("blisten").onclick=()=>listenBelt();
$("sexp").onclick=()=>{const b=bodies[sel];if(!b){$("pinfo2").textContent="Alege întâi o planetă.";return;}$("srle").value=gridToRLE(b.board,BW,BH,boardRule(b)[0]);$("pinfo2").textContent="Suprafața a fost scrisă ca RLE; o poți lipi în Jocul Vieții clasic.";};
$("simp").onclick=()=>{const b=bodies[sel],p=rleToCells($("srle").value);
  if(!b||!p){$("pinfo2").textContent=b?"Text RLE nerecunoscut.":"Alege întâi o planetă.";return;}
  if(p.w>BW||p.h>BH){$("pinfo2").textContent="Tiparul are "+p.w+"×"+p.h+" celule; suprafața are doar "+BW+"×"+BH+".";return;}
  const ox=(BW-p.w)>>1,oy=(BH-p.h)>>1;for(const c of p.cells)act({t:"e",p:sel,i:(oy+c[1])*BW+ox+c[0],v:1});$("pinfo2").textContent="Lipite "+p.cells.length+" celule pe "+b.name+".";};
$("sproph").onclick=()=>{const b=bodies[sel];if(!b){$("pinfo2").textContent="Alege întâi o planetă.";return;}const q=prophecy(b);
  profBase="Profeție pentru "+b.name+", cu regula "+q.rule+" neschimbată: "+(q.period===0?"după 60.000 de generații încă nu s-a așezat ("+q.pop+" celule).":q.pop===0?"viața se stinge în cel mult "+q.steps+" generații.":"în cel mult "+q.steps+" generații intră într-un ciclu de perioadă "+q.period+" cu "+q.pop+" celule, care se repetă la nesfârșit — și peste un milion de generații.");$("pinfo2").textContent=profBase;
  /* a doua părere: aceeași suprafață întinsă pe un plan nemărginit, avansată cu HashLife din nucleul Rust */
  const rule=boardRule(b),cells=[];for(let y=0;y<BH;y++)for(let x=0;x<BW;x++)if(b.board[y*BW+x])cells.push([x,y]);
  if(rule[2]&1){$("pinfo2").textContent=profBase+" Regula naște celule din nimic, deci planul nemărginit nu poate fi calculat.";return;}
  loadCore().then(f=>{f.hl_reset();for(const c of cells)f.hl_add(c[0],c[1]);const t=performance.now(),pop=f.hl_run(rule[2],rule[3],1e6);if(coreOn)bindCore();
    $("pinfo2").textContent=profBase+(pop<0?" Pe un plan nemărginit, fără marginile planetei, regula "+rule[0]+" face tiparul să crească fără limită; HashLife s-a oprit singur.":" Pe un plan nemărginit, fără marginile planetei, HashLife dă după un milion de generații "+pop.toLocaleString("ro-RO")+" celule (calculat în "+Math.round(performance.now()-t)+" ms).");
  }).catch(()=>{});};
$("repcopy").onclick=()=>{try{navigator.clipboard.writeText($("rep").value).then(()=>{$("repinfo").textContent="Copiat.";},()=>{});}catch(e){}};
$("repload").onclick=()=>{const parts=$("rep").value.trim().split("|"),c=parseCode(parts[0]),a=textToActions(parts[1]||"");
  if(!c||!a){$("repinfo").textContent="Cod nerecunoscut.";return;}
  opts.rel=false;opts.rule=0;opts.phys=false;opts.wide=c.wide;$("rel").checked=false;$("phys").checked=false;$("rule3d").value=0;
  restart(c.scene,c.seed);replay=a;setRun(true);};
$("gfilter").onchange=drawGalaxy;
/* portretul cu cod ascuns: biții codului stau în bitul cel mai puțin semnificativ al canalului albastru, pe primul rând */
const STEG="V3D:";
function portraitBlob(done){
  const c=document.createElement("canvas");c.width=ky.width;c.height=ky.height;const x=c.getContext("2d");x.drawImage(ky,0,0);
  const msg=STEG+universeCode()+"|"+actionsToText()+"\u0000",row=x.getImageData(0,0,c.width,1),n=Math.min(msg.length,Math.floor(c.width/8));
  for(let i=0;i<n;i++)for(let q=0;q<8;q++){const p=(i*8+q)*4;row.data[p+2]=(row.data[p+2]&254)|(msg.charCodeAt(i)>>q&1);row.data[p+3]=255;}
  x.putImageData(row,0,0);c.toBlob(done,"image/png");
}
$("kcopy").onclick=()=>{try{portraitBlob(bl=>{navigator.clipboard.write([new ClipboardItem({"image/png":bl})]).then(()=>{$("kinfo").textContent="Portretul a fost copiat ca imagine PNG, cu codul universului ascuns în pixeli. Lipește-l într-un mesaj sau într-un editor de imagini.";},()=>{$("kinfo").textContent="Copierea imaginii a fost refuzată de browser.";});});}catch(e){$("kinfo").textContent="Acest browser nu poate copia imagini.";}};
$("kfile").onchange=e=>{const fl=e.target.files[0];if(!fl)return;const im=new Image();
  im.onload=()=>{const c=document.createElement("canvas");c.width=im.width;c.height=1;const x=c.getContext("2d");x.drawImage(im,0,0);const d=x.getImageData(0,0,im.width,1).data;let s="";
    for(let i=0;i<Math.floor(im.width/8);i++){let ch=0;for(let q=0;q<8;q++)ch|=(d[(i*8+q)*4+2]&1)<<q;if(!ch)break;s+=String.fromCharCode(ch);}
    URL.revokeObjectURL(im.src);
    if(s.indexOf(STEG)!==0){$("kinfo").textContent="Imaginea nu conține un cod de univers (sau a fost recomprimată).";return;}
    $("rep").value=s.slice(STEG.length);$("repload").click();$("kinfo").textContent="Cod citit din imagine: "+s.slice(STEG.length).split("|")[0]+". Universul a fost încărcat.";};
  im.onerror=()=>{$("kinfo").textContent="Fișierul nu este o imagine.";};im.src=URL.createObjectURL(fl);};
$("gload").onclick=()=>{const n=loadGalaxy($("gcsv").value);$("galinfo").textContent=n?n+" sisteme încărcate din CSV.":"Nu am recunoscut nicio linie. Lipește ieșirea comenzii recensamant --csv.";};
ga.addEventListener("click",e=>{const r=ga.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*ga.width,y=(e.clientY-r.top)/r.height*ga.height;let best=18,sd=-1;
  for(const hh of galHits){const d=Math.hypot(hh[0]-x,hh[1]-y);if(d<best){best=d;sd=hh[2];}}
  if(sd>=0){restart("E",sd);setRun(true);drawGalaxy();cv.scrollIntoView({block:"center"});}});
loadGalaxy(GALAXY_CSV);
/* Nucleul Rust, compilat în WebAssembly și încorporat în pagină: același cod ca în recensământ */
let core=null,exploring=0,profBase="";
function loadCore(){
  if(CORE)return Promise.resolve(CORE);
  if(core)return Promise.resolve(core);
  const bin=atob(NUCLEU_WASM),buf=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)buf[i]=bin.charCodeAt(i);
  return WebAssembly.instantiate(buf,{}).then(m=>{core=m.instance.exports;return core;});
}
const unpack=v=>[v&15,(v>>4)&15,(v>>8)&1,v>>>9];
function exploreNext(){
  if(exploring<=0)return;
  loadCore().then(f=>{let sd;do{sd=1000+Math.floor(Math.random()*900000);}while(galaxy.some(s=>s[0]===sd));
    const q=unpack(f.ruleaza_samanta(sd));if(coreOn)bindCore();galaxy.push([sd,q[0],q[1],q[2]]);exploring--;drawGalaxy();
    $("galinfo").textContent="Nucleul Rust a explorat sămânța "+sd+": "+q[0]+" planete, "+q[1]+" giganți. Mai sunt "+exploring+".";
    setTimeout(exploreNext,30);
  }).catch(e=>{exploring=0;$("galinfo").textContent="Nucleul WebAssembly nu a putut porni aici ("+e.message+").";});
}
/* căutare după țintă: semințele nu au vecinătate (o schimbare mică dă alt univers), deci nu există gradient;
   căutarea dirijată este rulare cu buget și oprire la prima potrivire, raportând și câte semințe a costat */
let seeking=0;
function seekNext(tp,tg,th,left,tried){
  if(!seeking)return;
  if(left<=0){seeking=0;$("gseek").textContent="Caută (cel mult 400 de semințe)";$("galinfo").textContent="Nicio potrivire în "+tried+" de semințe. Ținta este rară sau imposibilă cu regulile curente; încearcă alta.";return;}
  loadCore().then(f=>{let sd;do{sd=1000+Math.floor(Math.random()*900000);}while(galaxy.some(s=>s[0]===sd));
    const q=unpack(f.ruleaza_samanta(sd));if(coreOn)bindCore();galaxy.push([sd,q[0],q[1],q[2]]);
    if(q[0]===tp&&(tg<0||q[1]===tg)&&(!th||q[2])){seeking=0;$("gseek").textContent="Caută (cel mult 400 de semințe)";drawGalaxy();
      $("galinfo").textContent="Găsit după "+(tried+1)+" de semințe: sămânța "+sd+" ("+q[0]+" planete, "+q[1]+" giganți"+"). Se deschide.";
      restart("E",sd);setRun(true);cv.scrollIntoView({block:"center"});return;}
    if(tried%10===9){drawGalaxy();$("galinfo").textContent="Caut… "+(tried+1)+" de semințe încercate, nicio potrivire încă.";}
    setTimeout(()=>seekNext(tp,tg,th,left-1,tried+1),0);
  }).catch(e=>{seeking=0;$("galinfo").textContent="Nucleul WebAssembly nu a putut porni aici ("+e.message+").";});
}
$("gseek").onclick=()=>{if(seeking){seeking=0;$("gseek").textContent="Caută (cel mult 400 de semințe)";return;}
  seeking=1;$("gseek").textContent="Oprește căutarea";$("galinfo").textContent="Pornesc căutarea…";
  seekNext(+$("gtp").value,+$("gtg").value,$("gth").checked,400,0);};
$("gexplore").onclick=()=>{if(exploring>0){exploring=0;return;}exploring=10;$("galinfo").textContent="Pornesc nucleul Rust…";setTimeout(exploreNext,30);};
$("gverify").onclick=()=>{
  if(scene!=="E"||gen<480){$("galinfo").textContent="Verificarea cere scena „Sistem emergent”, după ce sistemul a devenit stabil.";return;}
  if(actions.length){$("galinfo").textContent="Universul a fost modificat de intervenții; verificarea compară doar universuri neatinse.";return;}
  loadCore().then(f=>{const q=unpack(f.ruleaza_samanta(seed));if(coreOn)bindCore();const al=bodies.filter(b=>b.alive),js=[al.length,al.filter(b=>b.w===2).length];
    $("galinfo").textContent="Sămânța "+seed+": nucleul Rust dă "+q[0]+" planete și "+q[1]+" giganți; pagina are acum "+js[0]+" planete și "+js[1]+" giganți. "+(gen<760&&q[0]===js[0]?"Se potrivesc.":"Numărătoarea Rust este făcută la începutul fazei stabile; după aceea planetele pot crește sau pot fi înghițite.");
  }).catch(e=>{$("galinfo").textContent="Nucleul WebAssembly nu a putut porni aici ("+e.message+").";});};
RULES3D.forEach((r,i)=>{const o=document.createElement("option");o.value=i;o.textContent=r[0];$("rule3d").appendChild(o);});
$("rule3d").onchange=e=>{act({t:"r",v:+e.target.value});};
$("brush").onclick=()=>{brush=(brush+1)%3;$("brush").textContent="Pensulă: "+["oprită","adaugă praf","șterge praf"][brush];cv.style.cursor=brush?"crosshair":"";};
[...$("pgrid").children].forEach((b,i)=>{b.setAttribute("aria-label","Celula sondei "+(Math.floor(i/3)+1)+","+(i%3+1));b.setAttribute("aria-pressed",!!probeDesign[i]);
  b.onclick=()=>{probeDesign[i]^=1;b.setAttribute("aria-pressed",!!probeDesign[i]);probeInfo();};});
function probeInfo(){let m=0;for(const c of probeDesign)m+=c;m=Math.max(1,m);
  $("pinfo").textContent=m+" celule: viteză de plecare "+(.2-.012*m).toFixed(2)+" inele pe generație, rezistă până la "+(4+(m>>1))+" celule de praf în jur. O sondă ușoară e rapidă, dar fragilă; una grea trece prin centuri, dar încet. Planetele cu hidrogen sau heliu-3 dau un plus de viteză."}
probeInfo();
/* pensula: raza de la cameră se intersectează cu planul discului */
function paintAt(e){
  const r=cv.getBoundingClientRect(),sx=(e.clientX-r.left)*dpr,sy=(e.clientY-r.top)*dpr;
  if(stereo||!solar())return;
  const v=cyc-sy,den=spn*f-v*cp;if(Math.abs(den)<1e-6)return;
  const yr=v*DIST/den,s=f/(DIST+yr*cp);if(s<=0)return;const xr=(sx-cx)/s;
  const x=xr*cyw+yr*syw+TX,y=-xr*syw+yr*cyw+TY,ring=Math.round(Math.hypot(x,y)-2);
  if(ring<0||ring>=R)return;
  act({t:"b",r:ring,j:mapj(Math.round(Math.atan2(y,x)/DT-fo(ring)),0),v:brush===1?1:0});
}
$("load").onclick=()=>{const c=parseCode($("code").value);
  if(!c){$("cinfo").textContent="Cod nerecunoscut. Formatul este scenă-sămânță, de exemplu E-4600 sau N-12-T.";return;}
  opts.rel=c.rel;opts.wide=c.wide;$("rel").checked=c.rel;restart(c.scene,c.seed);pendingSel=c.planet;setRun(true);$("cinfo").textContent=c.planet>=0?"Univers încărcat; planeta "+(c.planet+1)+" va fi aleasă când apare.":"Univers încărcat.";};
$("copy").onclick=()=>{try{navigator.clipboard.writeText(universeCode()).then(()=>{$("cinfo").textContent="Cod copiat.";},()=>{$("cinfo").textContent="Copierea a fost refuzată; selectează codul manual.";});}catch(e){$("cinfo").textContent="Selectează codul manual.";}};
let drag=null,moved=0;
cv.addEventListener("pointerdown",e=>{if(brush)paintAt(e);drag=[e.clientX,e.clientY];moved=0;cv.setPointerCapture(e.pointerId);});
cv.addEventListener("pointermove",e=>{if(!drag)return;const dx=e.clientX-drag[0],dy=e.clientY-drag[1];moved+=Math.abs(dx)+Math.abs(dy);
  if(brush){paintAt(e);drag=[e.clientX,e.clientY];return;}
  yaw+=dx*.008;pitch=Math.min(1.5,Math.max(-1.5,pitch+dy*.008));drag=[e.clientX,e.clientY];});
cv.addEventListener("pointerup",e=>{
  if(drag&&moved<6&&!brush){const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)*dpr,y=(e.clientY-r.top)*dpr;let best=40*dpr,bi=-1;
    for(const h of hits){const d=Math.hypot(h[0]-x,h[1]-y);if(d<best){best=d;bi=h[2];}}
    if(bi>=0){sel=bi;$("psel").value=bi;}}
  drag=null;});
cv.addEventListener("pointercancel",()=>{drag=null;});
cv.addEventListener("wheel",e=>{e.preventDefault();zoom=Math.min(3,Math.max(.5,zoom*Math.exp(-e.deltaY*.001)));$("zoom").value=Math.round(zoom*100);},{passive:false});
addEventListener("keydown",e=>{if(e.key===" "&&!/^(INPUT|BUTTON|SELECT)$/.test(e.target.tagName)){e.preventDefault();$("play").click();}});
addEventListener("resize",resize);

