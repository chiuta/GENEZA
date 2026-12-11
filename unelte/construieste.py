#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""Asamblează cele două pagini single-file din surse.

  python3 unelte/construieste.py            compilează nucleul WebAssembly, apoi scrie dist/viata3d.html și dist/jocul-vietii.html
  python3 unelte/construieste.py --fara-cargo   folosește nucleul deja compilat
"""
import base64, csv, json, os, re, subprocess, sys

RAD = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(RAD)
WASM = "target/wasm32-unknown-unknown/wasm/nucleu.wasm"

def citeste(cale):
    with open(cale, encoding="utf-8") as f:
        return f.read()

if "--fara-cargo" not in sys.argv:
    subprocess.run(["cargo", "build", "-p", "nucleu", "--profile", "wasm", "--target", "wasm32-unknown-unknown"], check=True)
wasm = base64.b64encode(open(WASM, "rb").read()).decode()

# ---- datele calculate de uneltele Rust (vezi README: „Date”) ----
randuri = list(csv.reader(open("date/census.csv", encoding="utf-8")))[1:]
galaxie = "\\n".join(",".join(r[:4]) for r in randuri)
ciocniri = json.dumps(json.load(open("date/ciocniri.json", encoding="utf-8")), ensure_ascii=False, separators=(",", ":"))
atlas, incercari = [], 0
for r in list(csv.reader(open("date/atlas.csv", encoding="utf-8")))[1:]:
    incercari = int(r[1])
    atlas.append([r[0], int(r[3])] + ([int(r[4]), int(r[5]), int(r[6]), int(r[7]), int(r[8]), r[9]] if int(r[3]) else []))
date = (f'const NUCLEU_WASM="{wasm}";\n'
        f'const GALAXY_CSV="{galaxie}";\n'
        f"const CIOCNIRI={ciocniri};\n"
        f"const ATLAS={json.dumps(atlas, separators=(',', ':'))},ATLAS_TRIES={incercari};\n")

# ---- pagina 3D ----
p = "pagini/3d/"
cap, sim, ui, lab, start = (citeste(p + n) for n in ("head.html", "sim.js", "ui.js", "lab.js", "start.js"))
i18n = citeste(p + "i18n_data.js") + citeste(p + "i18n_lab.js") + citeste(p + "i18n.js")
pagina = (cap + '\n<script id="sim">\n' + sim + "</script>\n<script>\n" + date + ui + lab + start
          + "</script>\n<script>\n" + i18n + "</script>\n</body>\n</html>\n")
os.makedirs("dist", exist_ok=True)
with open("dist/viata3d.html", "w", encoding="utf-8") as f:
    f.write(pagina)
folosite = set(re.findall(r'\$\("([a-z0-9]+)"\)', ui + lab + start))
existente = set(re.findall(r'id="([a-z0-9]+)"', cap))
if folosite - existente:
    sys.exit(f"elemente folosite în script, dar absente din pagină: {sorted(folosite - existente)}")

# ---- pagina clasică ----
clasic = citeste("pagini/clasic/index.html").replace("@@NUCLEU_WASM@@", wasm)
with open("dist/jocul-vietii.html", "w", encoding="utf-8") as f:
    f.write(clasic)
print(f"dist/viata3d.html {len(pagina.encode()) // 1024} KB · dist/jocul-vietii.html {len(clasic.encode()) // 1024} KB · nucleu {os.path.getsize(WASM) // 1024} KB")
