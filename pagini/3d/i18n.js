"use strict";
/* ---------- Limbi: româna este sursa; engleza se aplică peste pagină ---------- */
const I18N={lang:"ro",exact:new Map(I18N_EXACT),rules:I18N_RULES.map(r=>[new RegExp(r[0]),r[1]]),small:I18N_SMALL,cache:new Map()};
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
  const ATTRS=["aria-label","placeholder"];
  function node(n){
    if(n.nodeType!==3)return;
    if(n.__tr===n.nodeValue&&n.__ro!==undefined){if(I18N.lang==="ro"){n.__tr=n.__ro;n.nodeValue=n.__ro;}return;}
    n.__ro=n.nodeValue;const t=tr(n.__ro);n.__tr=t;if(t!==n.nodeValue)n.nodeValue=t;
  }
  function walk(root){
    const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;const all=[];while((n=w.nextNode()))if(n.parentNode&&!/^(SCRIPT|STYLE|TEXTAREA)$/.test(n.parentNode.nodeName))all.push(n);
    all.forEach(node);
    if(root.querySelectorAll)root.querySelectorAll("[aria-label],[placeholder]").forEach(e=>ATTRS.forEach(a=>{if(!e.hasAttribute(a))return;const k="__ro_"+a;if(e[k]===undefined)e[k]=e.getAttribute(a);e.setAttribute(a,I18N.lang==="ro"?e[k]:tr(e[k]));}));
  }
  function setLang(l){
    I18N.lang=l;I18N.cache.clear();document.documentElement.lang=l;
    const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;const all=[];while((n=w.nextNode()))all.push(n);
    for(const x of all){if(x.parentNode&&/^(SCRIPT|STYLE|TEXTAREA)$/.test(x.parentNode.nodeName))continue;
      if(x.__ro!==undefined&&x.__tr===x.nodeValue){const t=tr(x.__ro);x.__tr=t;x.nodeValue=t;}else node(x);}
    walk(document.body);
    const b=document.getElementById("lang");if(b)b.textContent=l==="ro"?"English":"Română";
    try{localStorage.setItem("viata3d-limba",l);}catch(e){}
  }
  new MutationObserver(list=>{if(I18N.lang==="ro")return;
    for(const m of list){if(m.type==="characterData")node(m.target);else m.addedNodes.forEach(a=>{if(a.nodeType===3)node(a);else if(a.nodeType===1)walk(a);});}
  }).observe(document.body,{subtree:true,childList:true,characterData:true});
  window.setLang=setLang;
  const b=document.getElementById("lang");if(b)b.onclick=()=>setLang(I18N.lang==="ro"?"en":"ro");
  let saved="ro";try{saved=localStorage.getItem("viata3d-limba")||"ro";}catch(e){}
  if(saved==="en")setLang("en");
})();
