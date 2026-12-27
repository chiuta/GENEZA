/* „Caută versiune nouă” — SPDX-License-Identifier: Apache-2.0
   Numai la apăsare citește app.json publicat pe geneza.chiuta.ro; nu descarcă altceva și nu reîncarcă pagina.
   Textele românești de aici sunt traduse de i18n.js. */
(function(){
  "use strict";
  const LOCALA="@@VERSIUNE@@",SIT="https://geneza.chiuta.ro/";
  const buton=document.getElementById("updbtn"),stare=document.getElementById("updst");
  let ocupat=false;
  const parti=v=>{const m=typeof v==="string"&&/^(\d+(?:\.\d+){0,3})(?:-([0-9A-Za-z.-]+))?$/.exec(v);
    return m?{n:m[1].split(".").map(Number),p:m[2]?m[2].split("."):null}:null;};
  /* ordinea semver: pozitiv dacă a este mai nouă decât b */
  function compara(a,b){
    for(let i=0;i<Math.max(a.n.length,b.n.length);i++){const d=(a.n[i]||0)-(b.n[i]||0);if(d)return d;}
    if(!a.p||!b.p)return a.p?-1:b.p?1:0;
    for(let i=0;i<Math.max(a.p.length,b.p.length);i++){
      const s=a.p[i],t=b.p[i];
      if(s===undefined)return -1;if(t===undefined)return 1;
      const ns=/^\d+$/.test(s),nt=/^\d+$/.test(t);
      if(ns&&nt){if(+s!==+t)return +s-+t;}else if(ns!==nt)return ns?-1:1;else if(s!==t)return s<t?-1:1;
    }
    return 0;
  }
  async function cauta(){
    if(ocupat)return;
    ocupat=true;stare.textContent="Se verifică…";
    const oprire=new AbortController(),ceas=setTimeout(()=>oprire.abort(),10000);
    try{
      const r=await fetch(SIT+"app.json",{cache:"no-store",credentials:"omit",referrerPolicy:"no-referrer",signal:oprire.signal});
      const d=r.ok?await r.json():null,noua=d&&parti(d.version);
      if(!noua)throw new Error("răspuns neașteptat");
      if(compara(noua,parti(LOCALA))>0){
        const a=document.createElement("a");a.href=SIT;a.target="_blank";a.rel="noopener";a.textContent=d.version;
        stare.replaceChildren("Există o versiune nouă: ",a);
      }else stare.textContent="Ai cea mai nouă versiune.";
    }catch(e){stare.textContent="Nu s-a putut verifica (fără internet sau server indisponibil).";}
    finally{clearTimeout(ceas);ocupat=false;}
  }
  buton.addEventListener("click",cauta);
})();
