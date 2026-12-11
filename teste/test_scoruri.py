# SPDX-License-Identifier: Apache-2.0
"""Verificatorul de scoruri acceptă un scor adevărat și respinge unul fals, o sămânță greșită și un duplicat.
Utilizare: python3 teste/test_scoruri.py dist/viata3d.html"""
import asyncio, datetime, os, sys, tempfile
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "unelte"))
import verifica_scor as v
from playwright.async_api import async_playwright

async def scor_adevarat(pagina):
    """Prima zi (din decembrie 2026) a cărei sămânță ajunge în stadiul Spațiu fără intervenții; întoarce (data, sămânța, generația)."""
    async with async_playwright() as pw:
        b = await pw.chromium.launch(executable_path=v.CHROME) if v.CHROME else await pw.chromium.launch()
        pg = await b.new_page(); await pg.goto("file://" + os.path.abspath(pagina)); await pg.wait_for_timeout(400)
        for k in range(40):
            d = datetime.date(2026, 12, 1) + datetime.timedelta(days=k)
            r = await pg.evaluate(f"""(()=>{{const sd=1000+hash2({d.year*10000+d.month*100+d.day},20261211)%900000;resetOpts();restart('E',sd);
              while(!spaceAge&&gen<END)step();return [sd,spaceAge]}})()""")
            if r[1]:
                await b.close(); return d.isoformat(), r[0], r[1]
        await b.close()
    return None

async def main(pagina):
    ad = await scor_adevarat(pagina)
    if not ad:
        sys.exit("niciuna dintre cele 40 de zile nu ajunge în stadiul Spațiu fără intervenții: testul nu are scor adevărat")
    data, sd, g = ad
    f = tempfile.NamedTemporaryFile("w", suffix=".txt", delete=False, encoding="utf-8")
    f.write(f"{data}\tE-{sd}||{g}\tAdevărat\n{data}\tE-{sd}||{g + 1}\tFals\n{data}\tE-{sd + 1}||{g}\tSămânță greșită\n{data}\tE-{sd}||{g}\tadevărat\n")
    f.close()
    rez = await v.verifica(v.citeste(f.name), pagina)
    bune = [bool(r[1]) for r in rez]
    ok = bune == [True, False, False, False]
    print(("  ok   " if ok else "  EȘEC ") + "verificatorul: adevărat acceptat; fals, sămânță greșită și duplicat respinse", "" if ok else rez)
    os.unlink(f.name)
    sys.exit(0 if ok else 1)

asyncio.run(main(sys.argv[1]))
