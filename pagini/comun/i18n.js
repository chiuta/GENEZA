"use strict";
/* ---------- Limbi: româna este sursa, engleza este încorporată, celelalte 25 vin ca pachete din lang/ ----------
   Un pachet traduce textele englezești (cheia este textul englez); ce lipsește dintr-un pachet rămâne în engleză. */
const LANGS=[["ro","Română"],["en","English"],["fr","Français"],["it","Italiano"],["es","Español"],["pt","Português"],["de","Deutsch"],["hu","Magyar"],["uk","Українська"],["rmy","Romani čhib"],["tr","Türkçe"],["crh","Qırımtatarca"],["ru","Русский"],["sr","Српски"],["sk","Slovenčina"],["bg","Български"],["hr","Hrvatski"],["el","Ελληνικά"],["yi","ייִדיש"],["cs","Čeština"],["pl","Polski"],["hy","Հայերեն"],["rue","Русинська"],["sq","Shqip"],["mk","Македонски"],["eo","Esperanto"],["la","Latina"]];
const I18N={lang:"ro",want:"",exact:new Map(),rules:[],small:{},cache:new Map(),packs:{}};
function i18nTables(c){
  const p=I18N.packs[c]||null,g=(o,k)=>p&&o&&typeof o[k]==="string"&&o[k]?o[k]:k;
  I18N.exact=new Map(I18N_EXACT.map(e=>[e[0],g(p&&p.x,e[1])]));
  I18N.rules=I18N_RULES.map(r=>[new RegExp(r[0]),g(p&&p.r,r[1])]);
  I18N.small={};for(const k in I18N_SMALL)I18N.small[k]=g(p&&p.s,I18N_SMALL[k]);
  I18N.cache.clear();
}
i18nTables("en");
function tr(s){
  if(I18N.lang==="ro"||typeof s!=="string"||!s)return s;
  const hit=I18N.cache.get(s);if(hit!==undefined)return hit;
  const lead=s.match(/^\s*/)[0],tail=s.match(/\s*$/)[0],core=s.trim();let out=I18N.exact.get(core);
  if(out===undefined&&core.indexOf(" · ")>0&&!/^Entropi/.test(core))out=core.split(" · ").map(tr).join(" · ");
  if(out===undefined)for(const r of I18N.rules){const m=r[0].exec(core);if(!m)continue;
    out=r[1].replace(/\$([TS]?)(\d+)/g,(_,k,i)=>m[+i]===undefined?"":k==="T"?tr(m[+i]):k==="S"?(I18N.small[m[+i]]||m[+i]):m[+i]);break;}
  if(out===undefined)out=core;
  out=lead+out+tail;if(I18N.cache.size>3000)I18N.cache.clear();I18N.cache.set(s,out);return out;
}
(function(){
  const ft=CanvasRenderingContext2D.prototype.fillText;
  CanvasRenderingContext2D.prototype.fillText=function(t,x,y,m){return m===undefined?ft.call(this,tr(t),x,y):ft.call(this,tr(t),x,y,m);};
  const ATTRS=["aria-label","placeholder"],SKIP=/^(SCRIPT|STYLE|TEXTAREA|OPTION)$/;
  const skip=n=>!n.parentNode||SKIP.test(n.parentNode.nodeName)&&(n.parentNode.nodeName!=="OPTION"||n.parentNode.parentNode&&n.parentNode.parentNode.id==="lang");
  function node(n){
    if(n.nodeType!==3||skip(n))return;
    if(n.__tr===n.nodeValue&&n.__ro!==undefined){if(I18N.lang==="ro"){n.__tr=n.__ro;n.nodeValue=n.__ro;}return;}
    n.__ro=n.nodeValue;const t=tr(n.__ro);n.__tr=t;if(t!==n.nodeValue)n.nodeValue=t;
  }
  function walk(root){
    const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;const all=[];while((n=w.nextNode()))all.push(n);
    all.forEach(node);
    if(root.querySelectorAll)root.querySelectorAll("[aria-label],[placeholder]").forEach(e=>ATTRS.forEach(a=>{if(!e.hasAttribute(a))return;const k="__ro_"+a;if(e[k]===undefined)e[k]=e.getAttribute(a);e.setAttribute(a,I18N.lang==="ro"?e[k]:tr(e[k]));}));
  }
  const sel=document.getElementById("lang");
  if(sel&&sel.nodeName==="SELECT"){LANGS.forEach(l=>{const o=document.createElement("option");o.value=l[0];o.textContent=l[1];o.lang=l[0];sel.appendChild(o);});sel.onchange=()=>setLang(sel.value);}
  function apply(l){
    I18N.lang=l;I18N.want="";i18nTables(l);document.documentElement.lang=l;document.documentElement.dir=l==="yi"?"rtl":"ltr";
    const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;const all=[];while((n=w.nextNode()))all.push(n);
    for(const x of all){if(skip(x))continue;
      if(x.__ro!==undefined&&x.__tr===x.nodeValue){const t=tr(x.__ro);x.__tr=t;x.nodeValue=t;}else node(x);}
    walk(document.body);
    if(sel)sel.value=l;
    try{localStorage.setItem("viata3d-limba",l);}catch(e){}
  }
  /* un pachet de limbă se încarcă la cerere, ca fișier separat; dacă lipsește (pagina salvată singură), rămâne engleza */
  window.I18N_PACK=(c,kind,p)=>{if(kind!==I18N_KIND)return;I18N.packs[c]=p;if(I18N.want===c)apply(c);};
  function setLang(l){
    if(!LANGS.some(x=>x[0]===l))l="en";
    if(l==="ro"||l==="en"||I18N.packs[l]){apply(l);return;}
    I18N.want=l;const s=document.createElement("script");s.src="lang/"+I18N_KIND+"-"+l+".js";
    s.onerror=()=>{if(I18N.want===l)apply("en");};document.head.appendChild(s);
  }
  new MutationObserver(list=>{if(I18N.lang==="ro")return;
    for(const m of list){if(m.type==="characterData")node(m.target);else m.addedNodes.forEach(a=>{if(a.nodeType===3)node(a);else if(a.nodeType===1)walk(a);});}
  }).observe(document.body,{subtree:true,childList:true,characterData:true});
  window.setLang=setLang;
  let saved="ro";try{saved=localStorage.getItem("viata3d-limba")||"ro";}catch(e){}
  /* pagina de prezentare deschide aplicația în limba ei: …/viata3d.html?lang=de */
  const q=/[?&]lang=([a-z]{2,3})\b/.exec(location.search);if(q)saved=q[1];
  if(saved!=="ro")setLang(saved);else if(sel)sel.value="ro";
})();
