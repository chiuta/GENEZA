"use strict";
/* nucleul Rust pornește sincron, înaintea primei simulări; dacă nu poate, pagina rămâne pe automatul JavaScript */
try{const bin=atob(NUCLEU_WASM),buf=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)buf[i]=bin.charCodeAt(i);CORE=new WebAssembly.Instance(new WebAssembly.Module(buf),{}).exports;}catch(e){CORE=null;}
$("coreinfo").textContent=CORE?"Automatul de praf rulează în nucleul Rust (WebAssembly).":"Nucleul Rust nu a putut porni aici; automatul rulează în JavaScript.";
(function init(){
  let c=null;try{c=parseCode(decodeURIComponent(location.hash.slice(1)));}catch(e){}
  if(c){opts.rel=c.rel;opts.wide=c.wide;$("rel").checked=c.rel;restart(c.scene,c.seed);pendingSel=c.planet;}else restart("N",4600);
  resize();hud();
  if(matchMedia("(prefers-reduced-motion:reduce)").matches)setRun(false);
  requestAnimationFrame(loop);
})();
try{if("serviceWorker" in navigator&&/^https?:$/.test(location.protocol))navigator.serviceWorker.register("sw.js");}catch(e){}
