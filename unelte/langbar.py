#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""Scrie bara de limbi în fiecare README (între <!-- langbar --> și <!-- /langbar -->)."""
import os, re
RAD = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LIMBI = [("ro", "Română"), ("en", "English"), ("fr", "Français"), ("it", "Italiano"), ("es", "Español"), ("pt", "Português"),
         ("de", "Deutsch"), ("hu", "Magyar"), ("uk", "Українська"), ("rmy", "Romani čhib"), ("tr", "Türkçe"),
         ("crh", "Qırımtatarca"), ("ru", "Русский"), ("sr", "Српски"), ("sk", "Slovenčina"), ("bg", "Български"),
         ("hr", "Hrvatski"), ("el", "Ελληνικά"), ("yi", "ייִדיש"), ("cs", "Čeština"), ("pl", "Polski"), ("hy", "Հայերեն"),
         ("rue", "Русинська"), ("sq", "Shqip"), ("mk", "Македонски"), ("eo", "Esperanto"), ("la", "Latina")]
fisier = lambda c: "README.md" if c == "ro" else f"README.{c}.md"
n = 0
for cod, _ in LIMBI:
    cale = os.path.join(RAD, fisier(cod))
    if not os.path.exists(cale):
        continue
    bara = " · ".join(nume if c == cod else f"[{nume}]({fisier(c)})" for c, nume in LIMBI if os.path.exists(os.path.join(RAD, fisier(c))))
    text = open(cale, encoding="utf-8").read()
    nou = re.sub(r"<!-- langbar -->.*?<!-- /langbar -->", "<!-- langbar -->\n" + bara + "\n<!-- /langbar -->", text, flags=re.S)
    if "<!-- langbar -->" not in text:
        print("fără marcaj de bară:", fisier(cod))
    open(cale, "w", encoding="utf-8").write(nou); n += 1
print(n, "fișiere README cu bara de limbi")
