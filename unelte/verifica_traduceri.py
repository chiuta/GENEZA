#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""Verifică pachetele de limbă i18n/<cod>.json față de i18n/app.en.json: aceleași chei, nimic gol,
aceleași marcaje ($1, $T2, $S3) în șabloane și aceleași spații la capete. Iese cu 1 dacă găsește ceva."""
import collections, glob, json, os, re, sys
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
src = json.load(open("i18n/app.en.json", encoding="utf-8"))
tok = lambda s: collections.Counter(re.findall(r"\$[TS]?\d+", s))
rau = 0
for cale in sorted(glob.glob("i18n/*.json")):
    cod = os.path.basename(cale)[:-5]
    if cod.startswith("app."):
        continue
    try:
        p = json.load(open(cale, encoding="utf-8"))
    except Exception as e:
        print(cod, "JSON invalid:", e); rau += 1; continue
    for fel in ("3d", "clasic"):
        for grup in ("x", "r", "s"):
            d = p.get(fel, {}).get(grup, {})
            lipsa = [k for k in src[fel][grup] if not isinstance(d.get(k), str) or not d[k].strip()]
            plus = [k for k in d if k not in src[fel][grup]]
            if lipsa or plus:
                print(f"{cod} {fel}.{grup}: lipsesc {len(lipsa)}, în plus {len(plus)}", (lipsa + plus)[:2]); rau += 1
            for k, v in d.items():
                if not isinstance(v, str):
                    continue
                if tok(k) != tok(v):
                    print(f"{cod} {fel}.{grup}: marcaje diferite: {k[:60]!r} → {v[:60]!r}"); rau += 1
                if (k[:1] == " ") != (v[:1] == " ") or (k[-1:] == " ") != (v[-1:] == " "):
                    print(f"{cod} {fel}.{grup}: spații la capete diferite: {k[:50]!r}"); rau += 1
print("pachete verificate:", len([c for c in glob.glob("i18n/*.json") if "app." not in c]), "· probleme:", rau)
sys.exit(1 if rau else 0)
