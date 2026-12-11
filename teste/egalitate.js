// SPDX-License-Identifier: Apache-2.0
// Calea JavaScript de rezervă și nucleul Rust trebuie să dea exact același univers.
// Utilizare: node teste/egalitate.js   (după construirea nucleului WebAssembly)
const fs = require("fs"), path = require("path"), rad = path.dirname(__dirname);
const src = fs.readFileSync(path.join(rad, "pagini/3d/sim.js"), "utf8");
const wasm = new WebAssembly.Instance(new WebAssembly.Module(fs.readFileSync(path.join(rad, "target/wasm32-unknown-unknown/wasm/nucleu.wasm"))), {}).exports;
let esecuri = 0;
eval(src + `
function sig(){let h=hashCur();for(const b of bodies){h=Math.imul(h^b.r^(b.mass<<3)^(b.alive?7:0),16777619);for(let i=0;i<b.board.length;i+=7){h^=b.board[i]+1;h=Math.imul(h,16777619);}}return (h>>>0)+"/"+pop+"/"+age+"/"+sunMass+"/"+Math.round(bodies.reduce((a,b)=>a+b.evo,0))+"/"+spaceAge}
function run(sc,sd,core,o){CORE=core?wasm:null;opts.rel=!!o.rel;opts.rule=o.rule||0;opts.phys=!!o.phys;opts.wide=!!o.wide;reset(sc,sd);const out=[];let t=Date.now();
 while(gen<END&&age<2600){if(o.lift&&gen===600&&!lifting)lifting=true;if(o.paint&&age===300)paintDust(20,5,1);if(o.flip&&age===1)applyAction({t:"x",i:1234});if(o.probe&&age===520)launchProbe();step();if(age%150===0)out.push(sig());}
 out.push(sig());return [out.join(" "),Date.now()-t];}
for(const [sc,sd,o] of [["N",4600,{}],["E",22,{}],["E",5,{paint:1,probe:1}],["N",9,{rel:1}],["N",9,{rule:1}],["E",3,{phys:1,lift:1}],["E",22,{wide:1}],["E",8,{wide:1,flip:1}]]){
 const a=run(sc,sd,false,o),b=run(sc,sd,true,o);console.log(sc,sd,JSON.stringify(o),"identic:",a[0]===b[0],"JS",a[1]+"ms","Rust",b[1]+"ms");
 if(a[0]!==b[0]){esecuri++;const x=a[0].split(" "),y=b[0].split(" ");for(let i=0;i<x.length;i++)if(x[i]!==y[i]){console.log("  prima diferență la punctul",i,x[i],y[i]);break;}}}
CORE=wasm;opts.wide=false;reset("R",7);const h0=hashCur();for(let i=0;i<50;i++)step();for(let i=0;i<50;i++)stepRev(-1);const okR=h0===hashCur();console.log("scena reversibilă după nucleu:",okR);if(!okR)esecuri++;
`);
process.exit(esecuri ? 1 : 0);
