# SPDX-License-Identifier: Apache-2.0
"""Verifică registrul scorurilor zilei: fiecare linie se rejoacă în pagină, exact ca butonul „Verifică”.

Format (câmpuri separate prin TAB, linii care încep cu # sunt comentarii):
    AAAA-LL-ZZ <TAB> cod|intervenții|generație <TAB> nume

O linie este bună dacă (1) data este reală, (2) sămânța din cod este sămânța zilei acelei date,
(3) rejucarea ajunge în stadiul Spațiu exact la generația declarată, (4) perechea (data, nume) nu se repetă.
Utilizare: python3 unelte/verifica_scor.py scoruri/scoruri.txt dist/viata3d.html [--scrie]
Cere: pip install playwright și un Chrome/Chromium (variabila CHROME îi dă calea).
"""
import asyncio, datetime, os, re, sys
from playwright.async_api import async_playwright

CHROME = os.environ.get("CHROME")

def citeste(cale):
    ok = []
    for n, ln in enumerate(open(cale, encoding="utf-8"), 1):
        ln = ln.rstrip("\n")
        if not ln.strip() or ln.startswith("#"):
            continue
        p = ln.split("\t")
        ok.append((n, p))
    return ok

async def verifica(linii, pagina):
    rez, vazute = [], set()
    async with async_playwright() as pw:
        b = await pw.chromium.launch(executable_path=CHROME) if CHROME else await pw.chromium.launch()
        for n, p in linii:
            if len(p) != 3:
                rez.append((n, None, "format: aștept trei câmpuri separate prin TAB")); continue
            data, scor, nume = p[0].strip(), p[1].strip(), p[2].strip()
            try:
                d = datetime.date.fromisoformat(data)
            except ValueError:
                rez.append((n, None, f"data nu este reală: {data}")); continue
            if not 1 <= len(nume) <= 40 or "\t" in nume:
                rez.append((n, None, "nume gol sau mai lung de 40 de caractere")); continue
            if (data, nume.lower()) in vazute:
                rez.append((n, None, "(data, nume) apare de două ori")); continue
            vazute.add((data, nume.lower()))
            m = re.match(r"^E-(\d+)\|([^|]*)\|(\d+)$", scor)
            if not m:
                rez.append((n, None, "scorul trebuie să fie E-sămânță|intervenții|generație")); continue
            pg = await b.new_page()
            await pg.goto("file://" + os.path.abspath(pagina)); await pg.wait_for_timeout(500)
            zi = await pg.evaluate(f"1000+hash2({d.year*10000+d.month*100+d.day},20261211)%900000")
            if int(m[1]) != zi:
                rez.append((n, None, f"sămânța E-{m[1]} nu este sămânța zilei {data} (aceea este E-{zi})")); await pg.close(); continue
            await pg.fill("#dcode", scor); await pg.click("#dverify")
            try:
                await pg.wait_for_function("(()=>{const t=document.getElementById('dres').textContent;return t.startsWith('Scor confirmat')||t.startsWith('Scor infirmat')||t.startsWith('Scor nerecunoscut')||t.startsWith('Scor imposibil')})()", timeout=180000)
            except Exception:
                rez.append((n, None, "rejucarea nu s-a încheiat în 180 s")); await pg.close(); continue
            t = await pg.inner_text("#dres")
            rez.append((n, (data, nume, int(m[3])) if t.startswith("Scor confirmat") else None, t))
            await pg.close()
        await b.close()
    return rez

def clasament(bune):
    z = {}
    for data, nume, g in bune:
        z.setdefault(data, []).append((g, nume))
    s = "# Clasamentul zilei\n\nGenerat de `unelte/verifica_scor.py`; fiecare scor a fost rejucat. Mai puține generații = mai bine.\n"
    for data in sorted(z, reverse=True):
        s += f"\n## {data}\n\n| Loc | Nume | Generația în care apare stadiul Spațiu |\n| --- | --- | --- |\n"
        for i, (g, nume) in enumerate(sorted(z[data]), 1):
            s += f"| {i} | {nume} | {g} |\n"
    return s

if __name__ == "__main__":
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    linii = citeste(sys.argv[1])
    rez = asyncio.run(verifica(linii, sys.argv[2]))
    rele = [r for r in rez if r[1] is None]
    for n, ok, t in rez:
        print(f"  {'ok  ' if ok else 'EȘEC'} linia {n}: {t if not ok else ok[1] + ' · ' + str(ok[2])}")
    if "--scrie" in sys.argv and not rele:
        open(os.path.join(os.path.dirname(sys.argv[1]), "CLASAMENT.md"), "w", encoding="utf-8").write(clasament([r[1] for r in rez]))
    print(f"{len(rez) - len(rele)} din {len(rez)} scoruri confirmate")
    sys.exit(1 if rele else 0)
