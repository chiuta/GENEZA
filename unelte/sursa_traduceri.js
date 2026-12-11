// SPDX-License-Identifier: Apache-2.0
// Scrie i18n/app.en.json: toate textele englezești ale celor două aplicații, sursa pentru pachetele de limbă.
// Utilizare: node unelte/sursa_traduceri.js
const fs = require("fs"), path = require("path"), rad = path.dirname(__dirname);
function extrage(fisiere) {
  const cod = fisiere.map(f => fs.readFileSync(path.join(rad, f), "utf8")).join("\n");
  const [x, r, s] = new Function(cod + ";return [I18N_EXACT,I18N_RULES,I18N_SMALL];")();
  const uniq = a => [...new Set(a)];
  return { x: uniq(x.map(e => e[1])), r: uniq(r.map(e => e[1])), s: uniq(Object.values(s)) };
}
const out = { "3d": extrage(["pagini/3d/i18n_data.js", "pagini/3d/i18n_lab.js"]), clasic: extrage(["pagini/clasic/i18n_data.js"]) };
fs.writeFileSync(path.join(rad, "i18n/app.en.json"), JSON.stringify(out, null, 1));
for (const k in out) console.log(k, out[k].x.length, "texte,", out[k].r.length, "șabloane,", out[k].s.length, "cuvinte;", JSON.stringify(out[k]).length, "octeți");
