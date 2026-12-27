# GENEZA

**Egy Életjátékból nőtt naprendszer — két, internet nélkül is működő alkalmazás, egyetlen Rust mag, kísérleti laboratórium.**

<!-- langbar -->
[Română](README.md) · [English](README.en.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · Magyar · [Українська](README.uk.md) · [Romani čhib](README.rmy.md) · [Türkçe](README.tr.md) · [Qırımtatarca](README.crh.md) · [Русский](README.ru.md) · [Српски](README.sr.md) · [Slovenčina](README.sk.md) · [Български](README.bg.md) · [Hrvatski](README.hr.md) · [Ελληνικά](README.el.md) · [ייִדיש](README.yi.md) · [Čeština](README.cs.md) · [Polski](README.pl.md) · [Հայերեն](README.hy.md) · [Русинська](README.rue.md) · [Shqip](README.sq.md) · [Македонски](README.mk.md) · [Esperanto](README.eo.md) · [Latina](README.la.md)
<!-- /langbar -->

Verzió: 0.1.1 · Utolsó frissítés: 2026. december 26. · [geneza.chiuta.ro](https://geneza.chiuta.ro/hu/)

A GENEZA Conway szabályából indul ki, és három dimenzióba viszi: egy sejtfelhő koronggá tömörül,
napot gyújt, megszüli a bolygóit, és a végén elveszíti őket. Minden bolygón egy másik Életjáték fut.
*Clean-room* megvalósítás, a nulláról írva, és **jelképes modell, nem fizikai szimuláció**.

- **Élet 3D · A Naprendszer** — [megnyitás](https://geneza.chiuta.ro/app/viata3d.html) · egyetlen HTML-fájl, internet nélkül is működik
- **Klasszikus Életjáték** — [megnyitás](https://geneza.chiuta.ro/app/jocul-vietii.html) · egyetlen HTML-fájl, internet nélkül is működik
- **Rust parancssori eszközök**: rendszerek összeírása, 3D siklókeresés, ütközési atlasz, HashLife

Semmi sem keres magától új verziót. Csak a te kérésedre: az oldalak „Új verzió keresése” gombja (a geneza.chiuta.ro-hoz kapcsolódik) vagy az eszközök `check-update` parancsa (az api.github.com-hoz kapcsolódik); a megkeresett szerver látja az IP-címedet.

> Állapot: `0.1.1`. Automatikusan ellenőrizve headless Chrome-ban. **Nincs ellenőrizve:** a hang, a narrátor hangja és
> a működés valódi telefonon.

## Mit tud

- **Naprendszer egy sejtautomatából**: polárrács 26 szomszéddal, Kepler-sebességgel forgó gyűrűk, gravitáció helyett helyi potenciál.
- **Emergens rendszerek**: a bolygók száma, helye és mérete az automatából adódik; óriási becsapódások, vándorlás, üstökösök, holdak.
- **Élet az Életben**: minden bolygón egy Életjáték fut, amelynek szabálya a hőmérsékleti zónától függ; az élet öt fokozaton át emelkedik, a felszín összetettségétől hajtva.
- **Az öv valós léptékben**: a Kirkwood-rések maguktól jelennek meg a 4:1, 3:1, 5:2, 7:3 és 2:1 rezonanciáknál, és meg is hallgathatók.
- **Újrajátszható univerzum**: az `E-4600` mindenhol ugyanaz a rendszer; a kód a beavatkozásaidat is viszi, szövegként, QR-kódként vagy képbe rejtve.
- **Megfordítható idő**: egy pontosan megfordítható automata és egy Maxwell-démon bitkerettel.
- **Laboratórium**: napi mag, „előbb jósolj, aztán futtasd” leckék, a pillangóhatás, az obszervatórium, rejtélyes portré és fúrómag, a portréfal.
- **Atlaszok**: a Life 5766 szabály siklóinak 16 200 találkozása; 250 3D szabály átkutatva siklók után.
- **A klasszikus játék**: B/S szabályok, RLE, visszavonás, kijelölés, HashLife határtalan síkon.
- **Egyetlen mag**: a por és a bolygók Rustban futnak, az oldalon WebAssembly révén, illetve a parancssorban.

## Fordítás

```bash
git clone https://github.com/chiuta/GENEZA
cd GENEZA
make          # a WebAssembly mag és mindkét oldal, a dist/ mappában
make test     # Rust tesztek, JavaScript = Rust egyezés, az oldalak headless Chrome-ban
```

Kell hozzá Rust a `wasm32-unknown-unknown` céllal, Python 3, a tesztekhez pedig Node.js (a legfrissebb; legalább 24)
és Playwright Pythonhoz, Chromiummal.

## Amit útközben találtunk

- A Life 5766 szabály két siklójának 16 200 találkozásából 5440 ütközés: 75% megsemmisül,
  10% egyetlen siklót hagy maga után, és egyik sem ad kettőt.
- 250 3D szabályból 21-ben vannak siklók; a legtöbb abba a családba tartozik, ahol a születéshez pontosan 4 szomszéd kell.
- A naprendszer nyíródó rácsán nem találtunk sem siklót, sem oszcillátort.
- Az automatikus kalibrálás csak szerény mértékben növelte a rendszerek változatosságát: 6–8 bolygóról 8–13-ra.

## Ismert korlátok

- A hangot és a beszédszintézist nem fedik le tesztek; a valódi telefonon való működést sem.
- Az alkalmazások, ez a README, a felhasználói útmutató és a bemutatóoldal 27 nyelven érhető el; a román és az angol kivételével a fordítások
  MI segítségével készültek, és anyanyelvi beszélők nem nézték át őket. Az alkalmazásokban a lefordítatlan üzenetek angolul jelennek meg.
- A naprendszerbeli szonda egyszerű szabályokat követ; nem az automata siklója.

## Licenc és eredet

Apache-2.0 — lásd: [LICENSE](LICENSE) és [NOTICE](NOTICE). A clean-room szabályok és minden, amit felhasználtunk forrásként, a
[CLEANROOM.md](CLEANROOM.md) fájlban található (román nyelven). A teljes dokumentáció a [román README-ben](README.md) és a
[felhasználói útmutatóban](docs/GUIDE.hu.md) olvasható.

A GENEZA a [chiuta.ro](https://chiuta.ro) alkalmazáscsaládjának része.
