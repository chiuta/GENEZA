"use strict";
/* ---------- Automatul (fără DOM) — SPDX-License-Identifier: Apache-2.0 ---------- */
const R=40,S=72,Z=11,ZH=5,END=1040,N=R*Z*S,BW=48,BH=24,SNOW=17,TH_EMB=21;
const EPOCHS=[
 {g:0,  t:"acum ~4,6 miliarde de ani", n:"Nebuloasa solară", d:"Un nor rece de gaz și praf. Celulele se nasc acolo unde au destui vecini și mor izolate sau sufocate — logica din Jocul Vieții, în trei dimensiuni. Un potențial gravitațional local începe să adune praful."},
 {g:80, t:"primele sute de mii de ani", n:"Colaps și disc protoplanetar", d:"Norul cade spre planul median și spre centru. Rotația îl turtește într-un disc, iar în mijloc se adună protosoarele."},
 {g:200,t:"primele zeci de milioane de ani", n:"Aprinderea Soarelui și acreția planetelor", d:"Fuziunea pornește și apare zona locuibilă (inelul verde). Planetele mătură praful de pe orbitele lor, iar vântul solar curăță discul dinspre interior."},
 {g:480,t:"astăzi", n:"Sistemul stabil", d:"Orbite curate. Praful supraviețuiește doar în centurile pe care nicio planetă nu le-a curățat, cu lacune acolo unde rezonanța cu cea mai mare planetă îl alungă."},
 {g:760,t:"peste ~5 miliarde de ani", n:"Giganta roșie", d:"Soarele se umflă și înghite planetele interioare. Zona locuibilă migrează spre exterior, iar regulile de pe suprafețele planetelor se schimbă odată cu ea."},
 {g:900,t:"peste ~8 miliarde de ani", n:"Pitica albă și nebuloasa planetară", d:"Învelișul Soarelui este aruncat ca un inel de celule în expansiune. Rămâne o pitică albă, iar toate lumile îngheață."}
];
const PLANET_DEF=[
 ["Mercur",5,.55,"#b9b1a6",0],["Venus",7,.85,"#e8c98a",1],["Pământ",9,.9,"#4f9dff",1],["Marte",11,.65,"#e0623a",0],
 ["Jupiter",19,2.3,"#e3b98c",2],["Saturn",24,1.9,"#ecd9a0",2],["Uranus",29,1.4,"#9fe6e6",1],["Neptun",33,1.35,"#5a7dff",1]
];
const RES=[[2,"2:1"],[1.5,"3:2"],[3,"3:1"],[2.5,"5:2"],[7/3,"7:3"]];
const om=new Float64Array(R);for(let r=0;r<R;r++)om[r]=7.4/Math.pow(r+2,1.5);
let cur=new Uint8Array(N),nxt=new Uint8Array(N),prev=new Uint8Array(N);
let off=new Float64Array(R);const shDn=new Int32Array(R),shUp=new Int32Array(R);
let phi=new Float32Array(R*S),phi2=new Float32Array(R*S);
let cnt=new Uint8Array(R*S),births=new Uint16Array(R),debris=new Uint8Array(R);const gapName=new Array(R).fill("");
/* Nucleul Rust (WebAssembly): când este disponibil, automatul de praf al scenelor cu sistem solar rulează în el.
   Pagina păstrează restul: planete, suprafețe, ceas, evenimente. Tablourile de mai jos devin atunci ferestre în memoria nucleului. */
let CORE=null,coreOn=false;
function bindCore(){const m=CORE.memory.buffer;cur=new Uint8Array(m,CORE.core_cur_ptr(),N);cnt=new Uint8Array(m,CORE.core_cnt_ptr(),R*S);phi=new Float32Array(m,CORE.core_phi_ptr(),R*S);
  off=new Float64Array(m,CORE.core_off_ptr(),R);debris=new Uint8Array(m,CORE.core_debris_ptr(),R);births=new Uint16Array(m,CORE.core_births_ptr(),R);
  const nb=Math.min(bodies.length,CORE.core_nbodies());for(let i=0;i<nb;i++)bodies[i].board=new Uint8Array(m,CORE.core_board_ptr(i),BW*BH);}
let scene="N",seed=4600,gen=0,pop=0,bodies=[],rnd=Math.random,probe=null,lastEvent="",scaleA=1,entropy=0,revInitHash=0;
const opts={rel:false,rule:0,phys:false,wide:false};
/* Parametrii de varietate: pragul la care se aprinde o planetă și distanța minimă dintre orbite (interior, exterior).
   Cei clasici au fost aleși de mână; cei calibrați au ieșit din „recensamant --calibreaza” și dau sisteme mai diferite între ele. */
const VAR_CLASIC=[TH_EMB,2,3],VAR_CALIBRAT=[12,1,2];
const varp=()=>opts.wide?VAR_CALIBRAT:VAR_CLASIC;
let spaceAge=0;
let kymo=[],kymoEv=[],actions=[],replay=[],swarm=0,lifting=false,m480=0,demonCost=0,demonGain=0;
/* reguli 3D pentru praf: cea implicită depinde de zonă; cele ale lui Carter Bays sunt fixe */
const RULES3D=[["implicită, după zonă",5,7,3,9],["Bays 5766",6,6,5,7],["Bays 4555",5,5,4,5]];
let comets=[];
/* ceasul epocilor: gen este timpul de fază; age numără generațiile reale. Faza așteaptă starea automatului. */
const M_IGN=12100,D_CLR=1500,M_REF=12650;let ignAge=1e9,age=0,sunMass=0,waited=0,life=280,clockAcc=0;const probeDesign=new Uint8Array([0,1,0,1,1,1,0,1,0]);const EXP_D=.3,EXP_F=.2;
const moves=[];

function rng(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const lerp=(a,b,t)=>a+(b-a)*Math.min(1,Math.max(0,t));
const smooth=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)};
const mapj=(j,sh)=>((j+sh)%S+S)%S;
function sunRadius(g){
  if(scene!=="N"&&scene!=="E")return 0;
  if(g<80)return 0;
  if(g<200)return lerp(.3,2.2,(g-80)/120);
  if(g<760)return 2.2;
  if(g<900)return 2.2+7.8*smooth((g-760)/140);
  return lerp(10,.8,(g-900)/40);
}
/* Ideea 1 — centrul zonei locuibile, în unități de rază; -99 = nu există */
function hzCenter(g){
  if(g<200)return -99;
  if(g<760)return 11*(m480?Math.sqrt(Math.pow(sunMass/m480,3)):1);
  if(g<900)return 11+15*smooth((g-760)/140);
  return lerp(26,3,(g-900)/40);
}
/* 0 fără soare, 1 fierbinte, 2 rece, 3 temperat */
function zoneOf(rad,g){const hz=hzCenter(g);if(hz<0)return 0;return rad<hz-1.5?1:rad>hz+1.5?2:3}
function epochIndex(g){let k=0;for(let i=0;i<EPOCHS.length;i++)if(g>=EPOCHS[i].g)k=i;return k}
function count(){let c=0;if(scene==="G"){for(let i=0;i<MV;i++)c+=cube[i];}else for(let i=0;i<N;i++)c+=cur[i];pop=c}
function hashCur(){let h=2166136261;for(let i=0;i<N;i++){h^=cur[i]+1;h=Math.imul(h,16777619);}return h>>>0}

function reset(sc,sd){
  if(sc)scene=sc;if(sd!==undefined)seed=sd>>>0;
  kymo=[];kymoEv=[];spaceAge=0;demonBudget=DEMON_BITS;swarm=0;lifting=false;m480=0;demonCost=0;demonGain=0;
  rnd=rng(seed);gen=0;age=0;ignAge=1e9;sunMass=0;waited=0;life=280;clockAcc=0;bodies=[];comets=[];probe=null;lastEvent="";scaleA=1;
  coreOn=!!CORE&&(scene==="N"||scene==="E");
  /* tablouri proprii, proaspete: cele vechi pot fi ferestre în memoria nucleului */
  cur=new Uint8Array(N);nxt=new Uint8Array(N);prev=new Uint8Array(N);phi=new Float32Array(R*S);phi2=new Float32Array(R*S);cnt=new Uint8Array(R*S);off=new Float64Array(R);debris=new Uint8Array(R);births=new Uint16Array(R);gapName.fill("");
  if(coreOn){const v=varp();CORE.core_set_var(opts.wide?v[0]:-1,v[1],v[2]);CORE.core_new(seed);bindCore();rnd=CORE.core_rnd;}
  resetBelt();
  if(scene==="G"){cube.fill(0);cubeRule=[5,7,6,6];addGlider(0,3,3,10);addGlider(1,14,6,4);addGlider(2,6,16,16);addGlider(3,16,15,8);}
  else if(scene==="R"){
    for(let r=8;r<15;r++)for(let z=3;z<8;z++)for(let j=0;j<11;j++)if(rnd()<.5)cur[(r*Z+z)*S+j]=1;
    revInitHash=hashCur();
  }else if(scene==="X"){
    for(let r=0;r<15;r++)for(let z=0;z<Z;z++)for(let j=0;j<S;j++)if(rnd()<EXP_D)cur[(r*Z+z)*S+j]=1;
  }else if(!coreOn){
    for(let r=0;r<R;r++){const p=.34*Math.exp(-r/45);
      for(let z=0;z<Z;z++)for(let j=0;j<S;j++)cur[(r*Z+z)*S+j]=rnd()<p?1:0;}
  }
  count();calcEntropy();
}

function neighbours(i,r,z,j){
  let n=-cur[i];
  for(let dr=-1;dr<=1;dr++){
    const rr=r+dr;if(rr<0||rr>=R)continue;
    const jc=dr===0?j:mapj(j,dr<0?shDn[r]:shUp[r]),jl=jc?jc-1:S-1,jr=jc===S-1?0:jc+1;
    for(let dz=-1;dz<=1;dz++){
      const zz=z+dz;if(zz<0||zz>=Z)continue;
      const b=(rr*Z+zz)*S;n+=cur[b+jl]+cur[b+jc]+cur[b+jr];
    }
  }
  return n;
}
function setShifts(){for(let r=0;r<R;r++){shDn[r]=r>0?Math.round(off[r]-off[r-1]):0;shUp[r]=r<R-1?Math.round(off[r]-off[r+1]):0;}}

/* Ideea 2 — potențial gravitațional local: fiecare coloană emite, câmpul difuzează la vecini */
function relaxPhi(){
  cnt.fill(0);
  for(let r=0;r<R;r++)for(let z=0;z<Z;z++){const b=(r*Z+z)*S,c=r*S;for(let j=0;j<S;j++)cnt[c+j]+=cur[b+j];}
  for(let r=0;r<R;r++){const c=r*S;
    for(let j=0;j<S;j++){
      let a=phi[c+(j?j-1:S-1)]+phi[c+(j===S-1?0:j+1)];
      if(r>0)a+=phi[c-S+mapj(j,shDn[r])];
      if(r<R-1)a+=phi[c+S+mapj(j,shUp[r])];
      phi2[c+j]=.22*a+cnt[c+j];
    }}
  for(const b of bodies)if(b.alive)phi2[b.r*S+b.j]+=6+6*b.w;
  const t=phi;phi=phi2;phi2=t;
}

function step(){
  if(scene==="G")return stepCube();
  if(scene==="R")return stepRev(1);
  if(scene==="X")return stepExp();
  while(replay.length&&replay[0].a<=age)applyAction(replay.shift());
  const g=gen,sr=sunRadius(g);
  if(coreOn){
    bindCore();
    sunMass+=CORE.core_step(g,age,ignAge,sr,hzCenter(g),opts.rel?1:0,opts.rule);bindCore();
    if(kymo.length<2400){const col=new Uint8Array(R+1);for(let r=0;r<R;r++){let c=0;for(let j=0;j<S;j++)c+=cnt[r*S+j];col[r]=Math.min(255,(c/3)|0);}col[R]=Math.min(255,Math.round(sr*20));kymo.push(col);}
    return stepTail();
  }
  setShifts();relaxPhi();births.fill(0);
  if(kymo.length<2400){const col=new Uint8Array(R+1);for(let r=0;r<R;r++){let c=0;for(let j=0;j<S;j++)c+=cnt[r*S+j];col[r]=Math.min(255,(c/3)|0);}col[R]=Math.min(255,Math.round(sr*20));kymo.push(col);}
  const h=g<80?ZH:lerp(ZH,1,(g-80)/110), rf=(age-ignAge)*.12, rs=10+(g-900)*.25;
  moves.length=0;
  for(let r=0;r<R;r++){
    const rad=r+2,deb=debris[r],zt=zoneOf(rad,g);
    const R3=RULES3D[opts.rule],bLo=opts.rule?R3[1]:zt===1?6:5,bHi=opts.rule?R3[2]:zt===2?6:7,sLo=R3[3],sHi=opts.rule?R3[4]:zt===1?6:9;
    for(let z=0;z<Z;z++){
      const dzc=Math.abs(z-ZH);
      for(let j=0;j<S;j++){
        const i=(r*Z+z)*S+j,a=cur[i];let v;
        /* Ideea 4 — timp relativist: lângă mase mari celula se actualizează mai rar */
        let per=1;
        if(opts.rel){const p=phi[r*S+j];per+=(p>14?1:0)+(p>30?1:0)+(sr>0&&rad<sr*2.5+3?1:0);}
        if(per>1&&(g+j+r)%per){v=a===1;}
        else{const n=neighbours(i,r,z,j);v=a?(n>=sLo&&n<=sHi):(n>=bLo&&n<=bHi);}
        if(g>=80&&g<200){
          if(v&&dzc>h&&rnd()<.3){v=false;if(rnd()<.7)moves.push((r*Z+z+(z<ZH?1:-1))*S+j);}
          else if(v&&r>=1&&r<12&&rnd()<.04){v=false;moves.push(((r-1)*Z+z)*S+mapj(j,shDn[r]));}
        }
        if(g>=200&&g<900){
          if(deb||zt===3){if(!v&&dzc<=1&&rnd()<.004)v=true;if(v&&(dzc>2||rnd()<.01))v=false;}
          else if(r<rf)v=v&&a===1&&rnd()>=.15;
        }
        if(g>=900){
          if(Math.abs(rad-rs)<1.6&&dzc<=4){if(rnd()<.2)v=true;}
          else if(deb){if(!v&&dzc<=1&&rnd()<.004)v=true;}
          else v=v&&a===1&&rnd()>=.25;
        }
        if(g>=80&&rad<=sr+.5){if(v)sunMass++;v=false;}
        if(v&&!a)births[r]++;
        nxt[i]=v?1:0;
      }
    }
  }
  for(const m of moves)nxt[m]=1;
  /* mișcare spre potențial mai mare, cu masa conservată */
  if(g>=40&&g<900)for(let r=1;r<R-1;r++){
    const c=r*S;
    for(let z=0;z<Z;z++){const b=(r*Z+z)*S;
      for(let j=0;j<S;j++){
        if(!nxt[b+j]||rnd()>=.12)continue;
        const p0=phi[c+j]+2,jl=j?j-1:S-1,jr=j===S-1?0:j+1,jd=mapj(j,shDn[r]),ju=mapj(j,shUp[r]);
        let best=p0,t=-1;
        if(phi[c+jl]>best){best=phi[c+jl];t=b+jl;}
        if(phi[c+jr]>best){best=phi[c+jr];t=b+jr;}
        if(phi[c-S+jd]>best){best=phi[c-S+jd];t=((r-1)*Z+z)*S+jd;}
        if(phi[c+S+ju]>best){best=phi[c+S+ju];t=((r+1)*Z+z)*S+ju;}
        if(t>=0&&!nxt[t]){nxt[t]=1;nxt[b+j]=0;}
      }}
  }
  const t=cur;cur=nxt;nxt=t;
  for(let r=0;r<R;r++)off[r]+=om[r];
  stepTail();
}
function stepTail(){
  const g0=gen;advanceClock();
  if(gen>=200&&gen<900)for(let k=0;k<6;k++)beltStep();
  if(gen!==g0)afterStep();
  else{
    /* ceasul așteaptă: doar suprafețele trăiesc mai departe */
    if(coreOn){pushRules();CORE.core_boards_only(hzCenter(gen),opts.phys?1:0);syncBodies();}
    else for(const b of bodies)if(b.alive)stepBoard(b);
    afterBoards();if(probe&&probe.state==="zbor")stepProbe();
  }
  count();
}

function looseDust(){let c=0;for(let r=4;r<R;r++){if(debris[r]||zoneOf(r+2,gen)===3)continue;const b=r*Z*S;for(let i=0;i<Z*S;i++)c+=cur[b+i];}return c}
function advanceClock(){
  age++;
  if(gen===199&&sunMass<M_IGN&&waited<150){waited++;lastEvent="Protosoarele încă adună masă: "+sunMass+" din "+M_IGN;return;}
  if(gen===479&&waited<150&&looseDust()>D_CLR){waited++;lastEvent="Discul încă nu s-a curățat: "+looseDust()+" celule libere";return;}
  if(gen===199){waited=0;ignAge=age;kymoEv.push([age,-1,"aprindere"]);lastEvent="Soarele a atins masa critică și s-a aprins după "+age+" generații";}
  if(gen===479){waited=0;m480=sunMass;kymoEv.push([age,-1,"stabil"]);life=Math.round(Math.min(420,Math.max(160,280*Math.pow(M_REF/Math.max(1,sunMass),8))));lastEvent="Sistem stabil după "+age+" generații. Cu masa "+sunMass+", Soarele va arde "+life+" generații";}
  if(gen>=480&&gen<760){
    if(lifting&&sunMass>8500)sunMass-=8;
    life=Math.round(Math.min(900,Math.max(160,280*Math.pow(M_REF/Math.max(1,sunMass),8))));
    clockAcc+=280/life;const k=Math.floor(clockAcc);clockAcc-=k;gen=Math.min(760,gen+k);return;}
  gen++;
}
function seedBoard(){const b=new Uint8Array(BW*BH);for(let i=0;i<b.length;i++)b[i]=rnd()<.3?1:0;return b}
function mkBody(name,r,j,size,color,w,scripted,mirror){
  /* mirror: planeta trăiește în nucleul Rust, care i-a însămânțat deja suprafața */
  return{name,r,j,size,color,w,mass:1,alive:true,scorched:false,scripted,evo:0,stage:0,cx:0,pb:null,gB:8,gS:12,core:[],aliveN:0,act:0,board:mirror?null:seedBoard(),bn:mirror?null:new Uint8Array(BW*BH),turn:0,chime:false,born:gen};
}
function bodyRadius(b){
  if(b.scripted){const need=60*b.size*b.size*b.size;
    return b.size*Math.cbrt(Math.min(1,Math.max(b.mass/need,(gen-200)/260,.02)));}
  return Math.min(2.5,.3+.0085*Math.sqrt(b.mass));
}
function moonCount(b){const k=bodies.indexOf(b),hm=hash2(seed+k,b.r);
  return b.scripted?({"Pământ":1,Marte:2,Jupiter:4,Saturn:5,Uranus:3,Neptun:2}[b.name]||0):(b.w===2?3+hm%3:b.w+hm%2)}
function bodyType(b){const rad=b.r+2;return rad<SNOW?(b.w===2?"super-Pământ":"stâncoasă"):b.w===2?"gigant gazos":"lume de gheață"}
function absAngle(b){return b.j+off[b.r]}
function angDist(a,b){let d=((absAngle(a)-absAngle(b))%S+S)%S;return d>S/2?d-S:d}

function updDebris(){
  let big=null;for(const b of bodies)if(b.alive&&(!big||bodyRadius(b)>bodyRadius(big)))big=b;
  for(let r=0;r<R;r++){
    let cov=r<4;gapName[r]="";
    for(const b of bodies)if(b.alive&&Math.abs(b.r-r)<=b.w+1)cov=true;
    let res="";
    /* Ideea 5 — lacune Kirkwood: inelele comensurabile cu planeta cea mai mare se golesc */
    if(big&&!cov&&bodyRadius(big)>1.2){const rb=big.r+2,rad=r+2,ratio=Math.pow(Math.max(rb,rad)/Math.min(rb,rad),1.5);
      for(const q of RES)if(Math.abs(ratio/q[0]-1)<.02)res=q[1];}
    debris[r]=(!cov&&!res)?1:0;if(!cov&&res)gapName[r]=res;
  }
}

function afterStep(){
  const sr=sunRadius(gen);
  if(coreOn)coreBodies(sr);else jsBodies(sr);
  for(const b of bodies){
    if(!b.alive)continue;
    if(sr>8.5&&Math.abs(b.r+2-sr)<3)b.scorched=true;
    const tn=Math.floor(absAngle(b)/S);if(tn!==b.turn){b.turn=tn;b.chime=true;}
  }
  afterBoards();
  stepComets();
  if(probe&&probe.state==="zbor")stepProbe();
}
/* Partea comună ambelor căi, după ce suprafețele au făcut un pas: carota, evoluția vieții, fizicile locale */
function afterBoards(){
  for(const b of bodies){
    if(!b.alive)continue;
    if(b.pb){b.cx=complexity(b.board,b.pb);b.pb.set(b.board);}else{b.pb=b.board.slice();b.cx=0;}
    if(b.core.length<1600){const c=b.board,row=new Uint8Array(BW+1);for(let x=0;x<BW;x++){let s=0;for(let y=0;y<BH;y++)s+=c[y*BW+x];row[x]=s;}row[BW]=zoneOf(b.r+2,gen);b.core.push(row);}
    evolve(b,b.aliveN);
  }
  if(opts.phys&&gen%40===0)for(const b of bodies)if(b.alive&&zoneOf(b.r+2,gen)===3)mutateRule(b);
}
/* Calea Rust: planetele trăiesc în nucleu; pagina le ține oglinzi cu nume, viață și evenimente */
function pushRules(){for(let i=0;i<bodies.length;i++)CORE.core_body_rule(i,bodies[i].gB,bodies[i].gS);}
function coreBodies(sr){
  if(gen===200&&scene==="N")for(const d of PLANET_DEF){const j=Math.floor(rnd()*S);CORE.core_add_scripted(d[1],j,d[4],d[2]);}
  pushRules();
  CORE.core_after(gen,sr,hzCenter(gen),scene==="E"?1:0,opts.phys?1:0);
  syncBodies();
  if(gen>=200&&gen%10===0)updDebris();
}
function syncBodies(){
  const n=CORE.core_nbodies(),F=CORE.core_body_f;
  for(let i=0;i<n;i++){
    let b=bodies[i];const r=F(i,0),alive=F(i,4)===1;
    if(!b){
      if(scene==="N"){const d=PLANET_DEF[i];b=mkBody(d[0],r,F(i,1),d[2],d[3],d[4],true,true);}
      else{const nm=procName(seed,i+1);b=mkBody(nm,r,F(i,1),1,"",0,false,true);kymoEv.push([age,r,"planetă"]);lastEvent="S-a aprins sămânța planetei "+nm+" pe inelul "+r;}
      bodies.push(b);
    }
    if(b.alive&&!alive){const why=F(i,5);b.alive=false;
      if(why===1){kymoEv.push([age,b.r,"înghițită"]);lastEvent=b.name+" a fost înghițită de Soare";}
      else{kymoEv.push([age,b.r,"impact"]);lastEvent="Impact gigantic: "+bodies[why-2].name+" a absorbit "+b.name;}}
    else if(alive&&r!==b.r&&b.mass>1)lastEvent=b.name+" migrează spre interior, pe inelul "+r;
    b.r=r;b.j=F(i,1);b.w=F(i,2);b.mass=F(i,3);b.aliveN=F(i,6);b.act=F(i,7);
  }
  bindCore();
}
/* Calea JavaScript (rezervă, când nucleul nu poate porni): aceeași logică, pas cu pas */
function jsBodies(sr){
  if(gen===200&&scene==="N")bodies=PLANET_DEF.map(d=>mkBody(d[0],d[1],Math.floor(rnd()*S),d[2],d[3],d[4],true));
  if(scene==="E"&&gen>=200&&gen<440&&gen%4===0){
    const vp=varp();let bp=vp[0],br=-1,bj=0;
    for(let r=4;r<R-1;r++){
      const need=(r+2>=SNOW)?vp[2]:vp[1];let free=true;
      for(const b of bodies)if(b.alive&&Math.abs(b.r-r)<=need){free=false;break;}
      if(!free)continue;
      for(let j=0;j<S;j++)if(phi[r*S+j]>bp){bp=phi[r*S+j];br=r;bj=j;}
    }
    if(br>=0){const k=bodies.length+1;const nm=procName(seed,k);bodies.push(mkBody(nm,br,bj,1,"",0,false));kymoEv.push([age,br,"planetă"]);lastEvent="S-a aprins sămânța planetei "+nm+" pe inelul "+br;}
  }
  for(const b of bodies){
    if(!b.alive)continue;
    if(b.r+2<sr+.5){b.alive=false;kymoEv.push([age,b.r,"înghițită"]);lastEvent=b.name+" a fost înghițită de Soare";continue;}
    if(gen<900){
      const gain=(!b.scripted&&b.r+2>=SNOW)?2:1;
      for(let rr=Math.max(0,b.r-b.w);rr<=Math.min(R-1,b.r+b.w);rr++){
        const pj=mapj(b.j,Math.round(off[b.r]-off[rr]));
        for(let z=0;z<Z;z++){const base=(rr*Z+z)*S;
          for(let j=0;j<S;j++)if(cur[base+j]){
            let d=Math.abs(j-pj);if(d>S/2)d=S-d;
            if(rnd()<(d<=3?.5:.03)){cur[base+j]=0;b.mass+=gain;}
          }}
      }
      if(!b.scripted)b.w=b.mass<1500?0:b.mass<12000?1:2;
    }
    stepBoard(b);
  }
  /* impacturi gigantice: corpuri pe inele apropiate care ajung în conjuncție se contopesc */
  if(scene==="E")for(let a=0;a<bodies.length;a++)for(let c=a+1;c<bodies.length;c++){
    const A=bodies[a],B=bodies[c];if(!A.alive||!B.alive)continue;
    if(Math.abs(A.r-B.r)<=A.w+B.w+1&&Math.abs(angDist(A,B))<=3){
      const big=A.mass>=B.mass?A:B,small=big===A?B:A;
      big.mass+=small.mass;small.alive=false;kymoEv.push([age,small.r,"impact"]);lastEvent="Impact gigantic: "+big.name+" a absorbit "+small.name;
    }
  }
  /* migrație planetară: un gigant fără vecini spre interior alunecă încet spre Soare cât mai există disc */
  if(scene==="E"&&gen>=260&&gen<440&&gen%25===0)for(const b of bodies){
    if(!b.alive||b.w<2||b.r<=8)continue;let free=true;
    for(const o of bodies)if(o.alive&&o!==b&&o.r<b.r&&b.r-o.r<=4)free=false;
    if(free){b.j=mapj(b.j,Math.round(off[b.r]-off[b.r-1]));b.r--;lastEvent=b.name+" migrează spre interior, pe inelul "+b.r;}
  }
  if(gen>=200&&gen%10===0)updDebris();
}
/* Ideea 3 — Viață în Viață: fiecare planetă are pe suprafață un Joc al Vieții a cărui regulă depinde de zonă */
const BOARD_RULES={0:["B3/S12345","înghețată (labirint)",8,62],1:["B2/S","fierbe (Semințe)",4,0],2:["B3/S12345","înghețată (labirint)",8,62],3:["B3/S23","vie (Conway)",8,12]};
const maskStr=(bm,sm)=>{let b="B",s="/S";for(let i=0;i<9;i++){if(bm>>i&1)b+=i;if(sm>>i&1)s+=i;}return b+s};
/* regula efectivă a suprafeței: cea a zonei sau, cu „fizici locale”, genomul propriu al planetei temperate */
function boardRule(b){const z=zoneOf(b.r+2,gen),rule=BOARD_RULES[z];
  return(opts.phys&&z===3)?[maskStr(b.gB,b.gS),"vie (fizică locală)",b.gB,b.gS]:rule}
function lifeStep(c,nx,bm,sm){let alive=0,act=0;
  for(let y=0;y<BH;y++){const u=((y||BH)-1)*BW,m=y*BW,d=((y+1)%BH)*BW;
    for(let x=0;x<BW;x++){const l=(x||BW)-1,r=(x+1)%BW;
      const n=c[u+l]+c[u+x]+c[u+r]+c[m+l]+c[m+r]+c[d+l]+c[d+x]+c[d+r];
      const v=((c[m+x]?sm:bm)>>n)&1;nx[m+x]=v;alive+=v;if(v!==c[m+x])act++;}}
  return[alive,act]}
function stepBoard(b){
  const rule=boardRule(b),c=b.board,nx=b.bn,q=lifeStep(c,nx,rule[2],rule[3]);b.aliveN=q[0];b.act=q[1];
  if(q[0]===0&&rule[0]==="B2/S")for(let k=0;k<6;k++)nx[Math.floor(rnd()*BW*BH)]=1;
  b.board=nx;b.bn=c;
}

/* Ideea 7 — sonda: pleacă de pe o planetă, urcă inel cu inel peste forfecare, primește asistență gravitațională */
function launchProbe(src){
  if(scene!=="N"&&scene!=="E")return"Sonda există doar în scenele cu sistem solar.";
  let from=src||null;
  if(!from)for(const b of bodies)if(b.alive&&b.name==="Pământ")from=b;
  if(!from)for(const b of bodies)if(b.alive&&zoneOf(b.r+2,gen)===3)from=b;
  if(!from)for(const b of bodies)if(b.alive&&(!from||b.r<from.r))from=b;
  if(!from)return"Nu există încă nicio planetă de pe care să plece sonda.";
  let m=0;for(const c of probeDesign)m+=c;m=Math.max(1,m);
  const fuel=/heliu|hidrogen/.test(bodyResources(from))?.03:0;
  probe={r:from.r,j:mapj(from.j,2),v:.2-.012*m+fuel,armor:5+(m>>1),prog:0,state:"zbor",assists:0,seen:{},from:from.name,t0:age,trail:[]};
  probe.seen[from.name]=1;lastEvent="Sonda a plecat de pe "+from.name;return"";
}
function stepProbe(){
  const p=probe;p.trail.push(p.r,p.j+off[p.r]);if(p.trail.length>800)p.trail.splice(0,2);
  p.prog+=p.v;
  while(p.prog>=1&&p.r<R-1){p.j=mapj(p.j,Math.round(off[p.r]-off[p.r+1]));p.r++;p.prog-=1;}
  if(p.r>=R-1){p.state="reușit";lastEvent="Sonda a ieșit din sistem după "+(age-p.t0)+" generații, cu "+p.assists+" asistențe";return;}
  if(p.r+2<sunRadius(gen)+.5){p.state="pierdut";lastEvent="Sonda a fost înghițită de Soare";return;}
  let dust=0;for(let dz=-1;dz<=1;dz++)for(let dj=-1;dj<=1;dj++)dust+=cur[(p.r*Z+ZH+1+dz)*S+mapj(p.j,dj)];
  if(scene==="N"&&p.r>=13&&p.r<=15){dust=0;const k=Math.max(0,Math.min(BK-1,Math.round((p.r+2+p.prog-14.6)/2.8*(BK-1)))),th=(p.j+off[p.r])*2*Math.PI/S;
    const s0=Math.round((th-beltNk[k]*beltT)/(2*Math.PI/BS));
    for(let dk=-1;dk<=1;dk++)for(let ds=-1;ds<=1;ds++){const kk=k+dk;if(kk>=0&&kk<BK)dust+=beltOn[kk*BS+((s0+ds)%BS+BS)%BS];}}
  if(dust>=p.armor){p.state="pierdut";lastEvent="Sonda s-a zdrobit în praf pe inelul "+p.r;return;}
  for(const b of bodies){
    if(!b.alive||p.seen[b.name]||Math.abs(b.r-p.r)>1)continue;
    let d=((p.j+off[p.r]-absAngle(b))%S+S)%S;if(d>S/2)d-=S;
    if(Math.abs(d)<=1&&b.r===p.r){p.state="pierdut";lastEvent="Sonda s-a prăbușit pe "+b.name;return;}
    if(Math.abs(d)<=5){p.seen[b.name]=1;const k=.03*bodyRadius(b);
      if(d<0){p.v+=k;p.assists++;lastEvent="Asistență gravitațională la "+b.name+": sonda accelerează";}
      else{p.v=Math.max(.05,p.v-k*.5);lastEvent=b.name+" a frânat sonda";}}
  }
}

/* comete: vin din marginea sistemului, ocolesc Soarele și pleacă; pe o lume temperată aduc apă */
function stepComets(){
  if(scene!=="N"&&scene!=="E")return;
  const h=hash2(seed,gen);
  if(gen>=240&&gen<900&&h%97===0&&comets.length<3)comets.push({r:R-1,j:(h>>>8)%S,dir:-1,prog:0,peri:3+(h>>>16)%4});
  const sr=sunRadius(gen);
  for(const c of comets){
    c.prog+=.35;
    while(c.prog>=1&&!c.gone){c.prog-=1;const nr=c.r+c.dir;
      if(nr>=R){c.gone=true;break;}
      c.j=mapj(c.j,Math.round(off[c.r]-off[nr]));c.r=nr;
      if(c.dir<0&&c.r<=Math.max(c.peri,Math.ceil(sr)+1))c.dir=1;
      for(const b of bodies){if(!b.alive||b.r!==c.r)continue;
        let d=Math.abs(c.j-b.j);if(d>S/2)d=S-d;
        if(d<=2){c.gone=true;
          if(zoneOf(b.r+2,gen)===3){b.evo=Math.min(100,b.evo+8);lastEvent="O cometă a adus apă pe "+b.name;}
          else lastEvent="O cometă a lovit "+b.name;break;}}
    }
  }
  comets=comets.filter(c=>!c.gone);
}
/* pensulă: utilizatorul adaugă sau șterge praf în planul discului */
function paintDust(r,j,val){if(r<0||r>=R)return;for(let dz=-1;dz<=1;dz++)for(let dj=-1;dj<=1;dj++)cur[(r*Z+ZH+dz)*S+mapj(j,dj)]=val;}
/* Ideea 6 — automat de ordinul doi, exact reversibil: următor = f(curent) XOR anterior */
function fRev(){
  for(let r=0;r<R;r++)for(let z=0;z<Z;z++)for(let j=0;j<S;j++){
    const i=(r*Z+z)*S+j,n=neighbours(i,r,z,j);nxt[i]=(n===4||n===5)?1:0;}
}
function stepRev(dir){
  if(dir>0){
    for(let r=0;r<R;r++)off[r]=om[r]*gen;setShifts();fRev();
    for(let i=0;i<N;i++)nxt[i]^=prev[i];
    const t=prev;prev=cur;cur=nxt;nxt=t;gen++;
  }else{
    if(gen<=0)return;
    /* avem (prev=s(T-1), cur=s(T)); s(T-2) = f_{T-1}(s(T-1)) XOR s(T) */
    for(let r=0;r<R;r++)off[r]=om[r]*(gen-1);setShifts();
    const keep=cur;cur=prev;fRev();
    for(let i=0;i<N;i++)nxt[i]^=keep[i];
    prev=nxt;nxt=keep;gen--;
  }
  for(let r=0;r<R;r++)off[r]=om[r]*gen;
  count();calcEntropy();
}
function calcEntropy(){
  if(!pop){entropy=0;return;}
  const bins=new Float64Array(R*8);
  for(let r=0;r<R;r++)for(let z=0;z<Z;z++){const b=(r*Z+z)*S;for(let j=0;j<S;j++)if(cur[b+j])bins[r*8+((j/9)|0)]++;}
  let h=0;for(let k=0;k<bins.length;k++)if(bins[k]){const p=bins[k]/pop;h-=p*Math.log(p);}
  entropy=h/Math.log(bins.length);
}

/* Ideea 10 — spațiu în expansiune: vecinii se îndepărtează, influența lor scade cu 1/a² */
function stepExp(){
  scaleA=1+gen/120;const w=1/(scaleA*scaleA);
  if(w>=EXP_F){
    setShifts();
    for(let r=0;r<R;r++)for(let z=0;z<Z;z++)for(let j=0;j<S;j++){
      const i=(r*Z+z)*S+j,nw=neighbours(i,r,z,j)*w;
      nxt[i]=(cur[i]?(nw>=3&&nw<=9):(nw>=5&&nw<=7))?1:0;}
    const t=cur;cur=nxt;nxt=t;
  }
  gen++;scaleA=1+gen/120;count();calcEntropy();
}
function expFrozen(){return 1/(scaleA*scaleA)<EXP_F}

/* Ideea 12 — cartea de identitate: scenă + sămânță (+T pentru timp relativist) */
/* Inspirat de jocurile de evoluție în stadii: viața de pe o planetă temperată urcă trepte, iar o civilizație spațială migrează când lumea ei moare */
const STAGES=["Celulă","Creatură","Trib","Civilizație","Spațiu"];
/* Complexitatea unei suprafețe: cât de greu se comprimă ce s-a schimbat de la o generație la alta.
   Se ia harta celulelor schimbate, se taie în blocuri de 2×2 și se măsoară entropia lor (0 = nimic nu se mișcă, 1 = zgomot).
   O suprafață moartă sau încremenită dă 0, una haotică aproape 1; structurile care persistă și se mișcă dau valori mici, dar nenule. */
const cxHist=new Float64Array(16);
function complexity(a,b){
  cxHist.fill(0);
  for(let y=0;y<BH;y++){const m=y*BW,d=((y+1)%BH)*BW;
    for(let x=0;x<BW;x++){const r=x===BW-1?0:x+1;cxHist[(a[m+x]^b[m+x])|(a[m+r]^b[m+r])<<1|(a[d+x]^b[d+x])<<2|(a[d+r]^b[d+r])<<3]++;}}
  let H=0;for(let k=0;k<16;k++)if(cxHist[k]){const p=cxHist[k]/(BW*BH);H-=p*Math.log2(p);}
  return H/4;
}
/* viața urcă cel mai repede la complexitate medie (în jur de 0,25): nici încremenită, nici haotică */
const CX_PEAK=.25,cxBump=c=>c/CX_PEAK*Math.exp(1-c/CX_PEAK);
function evolve(b,alive){
  const z=zoneOf(b.r+2,gen);
  /* stadiul urmează structura: o suprafață cu tipare care persistă și se mișcă urcă repede, una încremenită abia se clintește; fierul și cuprul ajută */
  /* mareele lunilor amestecă oceanele: fiecare lună adaugă 5%, până la 20% */
  const bonus=(/fier|cupru/.test(bodyResources(b))?1.2:1)*(1+.05*Math.min(4,moonCount(b)));
  if(z===3&&alive>=5&&alive<=700)b.evo=Math.min(100,b.evo+(.025+.2*cxBump(b.cx))*bonus);
  else if(b.stage<4)b.evo=Math.max(0,b.evo-.5);
  else if(z!==3){
    let t=null;for(const o of bodies)if(o.alive&&o!==b&&o.stage<4&&zoneOf(o.r+2,gen)===3)t=o;
    if(t){t.board.set(b.board);t.evo=b.evo;t.stage=4;b.evo=40;b.stage=2;lastEvent="Civilizația de pe "+b.name+" a colonizat "+t.name;}
    else b.evo=Math.max(0,b.evo-.2);
  }
  /* scara Kardașev: o civilizație spațială culege celule din centură și clădește un roi în jurul Soarelui */
  if(b.stage===4&&gen<900){const i=hash2(seed,age)%BN;if(beltOn[i]){beltOn[i]=0;swarm++;if(swarm===300)lastEvent="Roiul din jurul Soarelui e complet: civilizație de tip II";}}
  const st=b.evo<15?0:b.evo<35?1:b.evo<60?2:b.evo<90?3:4;
  if(st!==b.stage){
    lastEvent=st>b.stage?"Pe "+b.name+" viața a ajuns la stadiul "+STAGES[st]:"Pe "+b.name+" viața a regresat la stadiul "+STAGES[st];
    b.stage=st;
    if(st===4&&!spaceAge)spaceAge=age;
    if(st===4&&(!probe||probe.state!=="zbor"))launchProbe(b);
  }
}
/* Inspirat de universurile procedurale: nume și resurse deduse determinist din sămânță, fără să atingă generatorul automatului */
const SYL=["ka","lu","mir","tor","ve","shan","dro","el","ny","oth","ra","zu","bel","io","quen","ax","um","thea","vor","sil"];
function hash2(a,b){let h=(a*2654435761^b*40503)>>>0;h^=h>>>13;h=Math.imul(h,1274126177)>>>0;return(h^h>>>16)>>>0}
function procName(sd,k){const h=hash2(sd,k),n=2+h%2;let s="";for(let i=0;i<n;i++)s+=SYL[(h>>>(5*i+1))%SYL.length];
  return s[0].toUpperCase()+s.slice(1)+(h%7===0?" "+["II","III","IV","Prime"][(h>>>20)%4]:"")}
const RES_IN=["fier","siliciu","sulf","nichel","cupru"],RES_OUT=["gheață de apă","metan","amoniac","heliu-3","hidrogen"];
function bodyResources(b){const L=b.r+2<SNOW?RES_IN:RES_OUT,h=hash2(seed+b.r,b.born+7),a=h%L.length,c=(a+1+(h>>>8)%(L.length-1))%L.length;return L[a]+", "+L[c]}
function universeCode(){return scene+"-"+seed+(opts.rel?"-T":"")+(opts.wide?"-V":"")}
function parseCode(s){const m=/^([NERXG])-(\d{1,9})(-T)?(-V)?(?:-P(\d{1,2}))?$/.exec(String(s).trim().toUpperCase());
  return m?{scene:m[1],seed:+m[2],rel:!!m[3],wide:!!m[4],planet:m[5]?+m[5]-1:-1}:null}

/* Scena G — planor adevărat: grilă cubică, regula Life 5766 a lui Carter Bays (supraviețuire 5–7, naștere 6).
   Formele de mai jos au fost găsite de căutarea noastră (planor3d): 10 celule, perioadă 4, un pas pe diagonală. */
const M=24,MV=M*M*M;let cubeRule=[5,7,6,6];let cube=new Uint8Array(MV),cubeA=new Uint8Array(MV),cubeB=new Uint8Array(MV),cubeN=new Uint8Array(MV);
const GLIDERS=[
 [[0,0,0],[0,1,0],[1,0,0],[1,0,2],[1,1,0],[1,1,2],[2,0,0],[2,0,1],[2,1,0],[2,1,1]],
 [[0,0,0],[0,1,0],[1,0,1],[1,0,2],[1,1,1],[1,1,2],[2,0,0],[2,0,1],[2,1,0],[2,1,1]],
 [[0,0,0],[0,0,1],[0,1,0],[0,1,1],[1,0,1],[1,0,2],[1,1,1],[1,1,2],[2,0,0],[2,1,0]],
 [[0,1,0],[0,1,1],[0,2,0],[0,2,1],[1,0,0],[1,0,1],[1,1,0],[1,1,1],[2,2,0],[2,2,1]],
 [[0,0,0],[0,0,1],[0,1,0],[0,1,2],[0,2,0],[1,0,0],[1,0,1],[1,1,0],[1,1,2],[1,2,0]]];
const cidx=(x,y,z)=>(z*M+y)*M+x;
function addGlider(k,ox,oy,oz){for(const c of GLIDERS[k%GLIDERS.length])cube[cidx((ox+c[0])%M,(oy+c[1])%M,(oz+c[2])%M)]=1;}
/* pune în cub o listă de celule, centrată; folosit de atlasul ciocnirilor și de atlasul regulilor */
function loadCube(cells,rule){cube.fill(0);cubeRule=rule||[5,7,6,6];let mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];
  for(const c of cells)for(let k=0;k<3;k++){if(c[k]<mn[k])mn[k]=c[k];if(c[k]>mx[k])mx[k]=c[k];}
  const o=[0,1,2].map(k=>Math.floor((M-(mx[k]-mn[k]+1))/2)-mn[k]);
  for(const c of cells)cube[cidx(((c[0]+o[0])%M+M)%M,((c[1]+o[1])%M+M)%M,((c[2]+o[2])%M+M)%M)]=1;gen=0;count();}
function stepCube(){
  for(let z=0;z<M;z++)for(let y=0;y<M;y++)for(let x=0;x<M;x++)cubeA[cidx(x,y,z)]=cube[cidx((x+M-1)%M,y,z)]+cube[cidx(x,y,z)]+cube[cidx((x+1)%M,y,z)];
  for(let z=0;z<M;z++)for(let y=0;y<M;y++)for(let x=0;x<M;x++)cubeB[cidx(x,y,z)]=cubeA[cidx(x,(y+M-1)%M,z)]+cubeA[cidx(x,y,z)]+cubeA[cidx(x,(y+1)%M,z)];
  let p=0;
  for(let z=0;z<M;z++)for(let y=0;y<M;y++)for(let x=0;x<M;x++){const i=cidx(x,y,z),n=cubeB[cidx(x,y,(z+M-1)%M)]+cubeB[i]+cubeB[cidx(x,y,(z+1)%M)]-cube[i];
    const v=cube[i]?(n>=cubeRule[0]&&n<=cubeRule[1]):(n>=cubeRule[2]&&n<=cubeRule[3]);cubeN[i]=v?1:0;p+=cubeN[i];}
  const t=cube;cube=cubeN;cubeN=t;gen++;pop=p;
}
/* Centura la scară reală: 60 de inele între 2,0 și 3,5 UA. La fiecare conjuncție cu Jupiter, celula primește un impuls
   în direcția conjuncției. În rezonanță conjuncțiile se repetă în aceleași locuri, impulsurile se adună și celula e aruncată;
   altfel se anulează. Lacunele nu sunt desenate: ies din aritmetica perioadelor. */
const BK=60,BS=64,BN=BK*BS,B_TH=[0,5,6,7,8];
const beltOn=new Uint8Array(BN),beltE=new Float32Array(BN*8),beltA=new Float64Array(BK),beltNk=new Float64Array(BK);
for(let k=0;k<BK;k++){beltA[k]=2+k*.025;beltNk[k]=Math.pow(5.2/beltA[k],1.5);}
let beltT=0,beltRnd=Math.random;
function resetBelt(){beltOn.fill(1);beltE.fill(0);beltT=0;beltRnd=rng(seed^0x5bd1e995);}
function beltStep(){
  const dt=.05,t0=beltT,t1=beltT+dt,TWO=2*Math.PI;beltT=t1;
  for(let k=0;k<BK;k++){const w=beltNk[k]-1;
    for(let s=0;s<BS;s++){const i=k*BS+s;
      if(!beltOn[i]){if(beltRnd()<.0002){beltOn[i]=1;for(let q=0;q<8;q++)beltE[i*8+q]=0;}continue;}
      const a0=s*TWO/BS;
      if(Math.floor((a0+w*t0)/TWO)===Math.floor((a0+w*t1)/TWO))continue;
      for(let h=1;h<=4;h++){const ex=beltE[i*8+2*h-2]+=Math.cos(h*t1),ey=beltE[i*8+2*h-1]+=Math.sin(h*t1);
        if(ex*ex+ey*ey>B_TH[h]*B_TH[h]){beltOn[i]=0;break;}}
    }}
}
function beltOcc(k){let c=0;for(let s=0;s<BS;s++)c+=beltOn[k*BS+s];return c/BS}
const BELT_RES=[["4:1",4],["3:1",3],["5:2",2.5],["7:3",7/3],["2:1",2]].map(q=>[q[0],5.2/Math.pow(q[1],2/3)]);
const beltRad=a=>14.6+(a-2)/1.5*2.8;
function kardashev(){let sp=false;for(const b of bodies)if(b.alive&&b.stage===4)sp=true;return swarm>=300?2:sp||swarm>0?1:0}
/* Fizici locale: genomul regulii (9 biți naștere, 9 biți supraviețuire) suferă o mutație; rămâne varianta care ține suprafața mai activă */
function ruleFitness(board,bm,sm){let c=board.slice(),n=new Uint8Array(BW*BH),tot=0,q=[0,0];
  for(let i=0;i<24;i++){q=lifeStep(c,n,bm,sm);tot+=q[1];const t=c;c=n;n=t;}
  const frac=q[0]/(BW*BH);return frac<.03||frac>.5?0:tot}
function mutateRule(b){
  const h=hash2(seed+b.r,age),bit=h%18;let gB=b.gB,gS=b.gS;
  if(bit<9){if(bit===0)return;gB^=1<<bit;}else gS^=1<<(bit-9);
  const f0=ruleFitness(b.board,b.gB,b.gS),f1=ruleFitness(b.board,gB,gS);
  if(f1>f0*1.05){b.gB=gB;b.gS=gS;lastEvent="Pe "+b.name+" fizica s-a schimbat: "+maskStr(gB,gS);}
}
/* Profeția: soarta suprafeței dacă zona nu s-ar mai schimba — se caută ciclul în care intră automatul */
function prophecy(b){
  const rule=boardRule(b);let c=b.board.slice(),n=new Uint8Array(BW*BH),mark=c.slice(),power=1,lam=0,pop1=0;
  for(let t=1;t<=60000;t++){
    pop1=lifeStep(c,n,rule[2],rule[3])[0];const x=c;c=n;n=x;lam++;
    let same=true;for(let i=0;i<c.length;i++)if(c[i]!==mark[i]){same=false;break;}
    if(same)return{pop:pop1,period:lam,steps:t,rule:rule[0]};
    if(lam===power){mark=c.slice();power*=2;lam=0;}
  }
  return{pop:pop1,period:0,steps:60000,rule:rule[0]};
}
/* RLE pentru suprafețe: același format ca în Jocul Vieții clasic */
function gridToRLE(cells,w,h,rule){
  let x0=w,y0=h,x1=-1,y1=-1;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(cells[y*w+x]){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}
  if(x1<0)return"x = 0, y = 0, rule = "+rule+"\n!";
  let out="";const emit=(n,ch)=>{if(n>0)out+=(n>1?n:"")+ch;};
  for(let y=y0;y<=y1;y++){let run=0,ch="",last=x1;while(last>=x0&&!cells[y*w+last])last--;
    for(let x=x0;x<=last;x++){const c=cells[y*w+x]?"o":"b";if(c===ch)run++;else{emit(run,ch);ch=c;run=1;}}
    emit(run,ch);out+=y<y1?"$":"!";}
  out=out.replace(/\$+/g,m=>m.length>1?m.length+"$":"$");
  return"x = "+(x1-x0+1)+", y = "+(y1-y0+1)+", rule = "+rule+"\n"+out;}
function rleToCells(text){
  let body="",w=0,h=0;
  for(const ln of text.split(/\r?\n/)){const t=ln.trim();if(!t||t[0]==="#"||/^x\s*=/i.test(t))continue;body+=t;}
  const cells=[];let x=0,y=0,n="";
  for(const ch of body){if(ch>="0"&&ch<="9"){n+=ch;continue;}const k=n?+n:1;n="";
    if(ch==="b")x+=k;else if(ch==="o"){for(let i=0;i<k;i++)cells.push([x+i,y]);x+=k;if(x>w)w=x;}
    else if(ch==="$"){y+=k;x=0;}else if(ch==="!")break;else if(/\s/.test(ch))continue;else return null;}
  if(!cells.length)return null;for(const c of cells)if(c[1]+1>h)h=c[1]+1;return{w,h,cells};}
/* Universul rejucabil: fiecare intervenție se notează cu generația la care a avut loc */
function applyAction(x){
  if(x.t==="b")paintDust(x.r,x.j,x.v);
  else if(x.t==="e"){const b=bodies[x.p];if(b)b.board[x.i]=x.v;}
  else if(x.t==="s"){for(let i=0;i<9;i++)probeDesign[i]=x.d>>i&1;launchProbe();}
  else if(x.t==="r")opts.rule=x.v;
  else if(x.t==="t")opts.rel=!!x.v;
  else if(x.t==="f")opts.phys=!!x.v;
  else if(x.t==="l")lifting=!!x.v;
  else if(x.t==="x"){if(x.i>=0&&x.i<N)cur[x.i]^=1;}
}
function act(x){x.a=age;applyAction(x);actions.push(x);}
const ACT_KEYS={b:["r","j","v"],e:["p","i","v"],s:["d"],r:["v"],t:["v"],f:["v"],l:["v"],x:["i"]};
function actionsToText(){return actions.map(x=>x.a+x.t+ACT_KEYS[x.t].map(k=>x[k]).join(",")).join(";")}
function textToActions(s){const out=[];if(!s)return out;
  for(const part of s.split(";")){const m=/^(\d+)([bersrtflx])([\d,]*)$/.exec(part.trim());if(!m||!ACT_KEYS[m[2]])return null;
    const v=m[3].split(",").map(Number),x={a:+m[1],t:m[2]};ACT_KEYS[m[2]].forEach((k,i)=>x[k]=v[i]||0);out.push(x);}
  return out.sort((p,q)=>p.a-q.a)}
/* Demonul condus de utilizator: mută o celulă dintr-o căsuță în alta și plătește informația din buget */
const DEMON_BITS=600;let demonBudget=DEMON_BITS;
const demonBin=i=>Math.floor(i/(Z*S))*8+(((i%S)/9)|0);
function demonMove(src,dst){
  if(scene!=="R"||pop<2||src===dst)return"Alege două căsuțe diferite.";
  const cost=Math.log2(pop)+Math.log2(R*8);if(demonBudget<cost)return"Bugetul de biți s-a terminat.";
  const from=[],to=[];
  for(let i=0;i<N;i++){const k=demonBin(i);if(k===src&&cur[i])from.push(i);else if(k===dst&&!cur[i])to.push(i);}
  if(!from.length)return"Căsuța de plecare este goală.";if(!to.length)return"Căsuța de sosire este plină.";
  const before=entropy*Math.log2(R*8)*pop;
  cur[from[Math.floor(beltRnd()*from.length)]]=0;cur[to[Math.floor(beltRnd()*to.length)]]=1;
  demonCost+=cost;demonBudget-=cost;count();calcEntropy();demonGain+=before-entropy*Math.log2(R*8)*pop;return"";
}
/* Demonul lui Maxwell (scena reversibilă): mută celule spre zona cea mai densă și ține socoteala biților */
function demonMoves(n){
  if(scene!=="R"||pop<2)return;
  const nb=R*8,bins=new Int32Array(nb),binOf=i=>{const r=Math.floor(i/(Z*S)),j=i%S;return r*8+((j/9)|0)};
  for(let i=0;i<N;i++)if(cur[i])bins[binOf(i)]++;
  let D=0;for(let k=1;k<nb;k++)if(bins[k]>bins[D])D=k;
  const bitsBefore=entropy*Math.log2(nb)*pop;
  for(let m=0;m<n;m++){
    let src=-1;for(let tries=0;tries<200&&src<0;tries++){const i=Math.floor(beltRnd()*N);if(cur[i]&&binOf(i)!==D)src=i;}
    if(src<0)break;
    const r=Math.floor(D/8),j0=(D%8)*9;let dst=-1;
    for(let tries=0;tries<200&&dst<0;tries++){const i=(r*Z+Math.floor(beltRnd()*Z))*S+j0+Math.floor(beltRnd()*9);if(!cur[i])dst=i;}
    if(dst<0)break;
    cur[src]=0;cur[dst]=1;demonCost+=Math.log2(pop)+Math.log2(nb);
  }
  count();calcEntropy();demonGain+=bitsBefore-entropy*Math.log2(nb)*pop;
}
/* Cod QR versiunea 1-L (21×21, până la 17 octeți), scris de la zero */
function qrMatrix(text){
  const bytes=[];for(const ch of text)bytes.push(ch.charCodeAt(0)&255);
  if(bytes.length>17)return null;
  const bits=[];const pushBits=(v,n)=>{for(let i=n-1;i>=0;i--)bits.push((v>>>i)&1)};
  pushBits(4,4);pushBits(bytes.length,8);for(const b of bytes)pushBits(b,8);
  pushBits(0,Math.min(4,152-bits.length));while(bits.length%8)bits.push(0);
  const data=[];for(let i=0;i<bits.length;i+=8){let v=0;for(let k=0;k<8;k++)v=v<<1|bits[i+k];data.push(v);}
  for(let pad=0xEC;data.length<19;pad^=0xEC^0x11)data.push(pad);
  const mul=(x,y)=>{let z=0;for(let i=7;i>=0;i--){z=(z<<1)^((z>>>7)*0x11D);z^=((y>>>i)&1)*x;}return z};
  const deg=7,div=new Array(deg).fill(0);div[deg-1]=1;let root=1;
  for(let i=0;i<deg;i++){for(let j=0;j<deg;j++){div[j]=mul(div[j],root);if(j+1<deg)div[j]^=div[j+1];}root=mul(root,2);}
  const ec=new Array(deg).fill(0);
  for(const b of data){const f=b^ec.shift();ec.push(0);for(let i=0;i<deg;i++)ec[i]^=mul(div[i],f);}
  const all=data.concat(ec),n=21,m=[],fn=[];
  for(let y=0;y<n;y++){m.push(new Array(n).fill(0));fn.push(new Array(n).fill(false));}
  const set=(x,y,v)=>{m[y][x]=v?1:0;fn[y][x]=true};
  for(let i=0;i<n;i++){set(6,i,i%2===0);set(i,6,i%2===0);}
  for(const[cx,cy]of[[3,3],[n-4,3],[3,n-4]])for(let dy=-4;dy<=4;dy++)for(let dx=-4;dx<=4;dx++){
    const x=cx+dx,y=cy+dy;if(x<0||y<0||x>=n||y>=n)continue;const d=Math.max(Math.abs(dx),Math.abs(dy));set(x,y,d!==2&&d!==4);}
  const fb=0x77C4,bit=i=>(fb>>>i)&1;
  for(let i=0;i<=5;i++)set(8,i,bit(i));
  set(8,7,bit(6));set(8,8,bit(7));set(7,8,bit(8));
  for(let i=9;i<15;i++)set(14-i,8,bit(i));
  for(let i=0;i<8;i++)set(n-1-i,8,bit(i));
  for(let i=8;i<15;i++)set(8,n-15+i,bit(i));
  set(8,n-8,1);
  let k=0;
  for(let right=n-1;right>=1;right-=2){if(right===6)right=5;
    for(let vert=0;vert<n;vert++)for(let j=0;j<2;j++){
      const x=right-j,up=((right+1)&2)===0,y=up?n-1-vert:vert;
      if(!fn[y][x]&&k<all.length*8){m[y][x]=(all[k>>>3]>>>(7-(k&7)))&1;k++;}
    }}
  for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(!fn[y][x]&&(x+y)%2===0)m[y][x]^=1;
  return m;
}
