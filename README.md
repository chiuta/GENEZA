# Viața — Jocul Vieții și Viața 3D (Sistemul Solar)

Două pagini HTML care merg fără internet, dintr-un singur fișier fiecare, și uneltele Rust care le hrănesc.
Totul este scris clean-room și publicat sub licența Apache-2.0.

- **Jocul Vieții** (`dist/jocul-vietii.html`) — automatul lui Conway, cu reguli B/S, import și export RLE, anulare, selecție și salt HashLife.
- **Viața 3D · Sistemul Solar** (`dist/viata3d.html`) — un automat celular 3D pe o grilă polară care simbolizează formarea, viața și moartea unui sistem solar, plus un laborator de experimente.

Este un model simbolic, nu o simulare fizică.

## Construire

```
make          # nucleul WebAssembly și cele două pagini, în dist/
make test     # teste Rust, egalitatea JavaScript = Rust, paginile într-un Chrome fără interfață
```

Cere Rust cu ținta `wasm32-unknown-unknown`, Python 3 și, pentru teste, Node.js (cel mai recent; minimum 24)
și Playwright pentru Python cu un Chromium (variabila `CHROME` îi dă calea).

## Ce este unde

| Cale | Ce conține |
| --- | --- |
| `crates/recensamant` | Automatul scenei emergente și recensământul pe semințe; aici stă nucleul comun (praf și planete) |
| `crates/nucleu` | Același nucleu, compilat în WebAssembly pentru pagină, plus puntea HashLife |
| `crates/viata` | Jocul Vieții în terminal și HashLife |
| `crates/planor3d` | Căutare de planoare în automate 3D; atlasul regulilor; unealta `ciocniri` |
| `pagini/3d` | Sursele paginii 3D: `head.html`, `sim.js` (automatul, fără DOM), `ui.js`, `lab.js` (laboratorul), `start.js`, traduceri |
| `pagini/clasic` | Pagina clasică; nucleul WebAssembly este pus la construire |
| `date` | Rezultatele uneltelor Rust, încorporate în pagină |
| `teste` | `test_pagini.py` (paginile, în browser) și `egalitate.js` (JavaScript = Rust) |
| `unelte/construieste.py` | Asamblează paginile |

## Un singur nucleu

Praful și planetele rulează în `crates/recensamant`. Pagina folosește același cod prin WebAssembly; recensământul îl
folosește direct. Pagina păstrează și o cale JavaScript de rezervă, pentru browserele în care WebAssembly nu pornește;
`teste/egalitate.js` verifică la fiecare rulare că cele două căi dau exact același univers.

## Date

`make date` recalculează tot ce pagina încorporează. Durează zeci de minute.

| Fișier | Comandă | Ce este |
| --- | --- | --- |
| `date/census.csv` | `recensamant --seminte 400 --csv` | Harta galaxiei |
| `date/ciocniri.json`, `.txt` | `ciocniri --fereastra 7 --json …` | Toate întâlnirile dintre două planoare ale regulii Life 5766 |
| `date/atlas.csv` | `planor3d --atlas … --incercari 8000` | 250 de reguli 3D și planoarele găsite în fiecare |
| `date/calibrare.txt` | `recensamant --calibreaza --seminte 100` | Căutarea parametrilor de varietate |

Parametrii de varietate calibrați se trec de mână în `VAR_CALIBRAT` din `pagini/3d/sim.js`, după ce calibrarea
este rulată din nou.

## Unelte în linia de comandă

```
recensamant --seminte 400                 # statistica sistemelor emergente
recensamant --planete 9 --giganti 3       # problema inversă: care semințe dau sistemul cerut
recensamant --seminte 60 --portrete zid.ppm   # zidul portretelor, ca imagine
recensamant --calibreaza                  # caută parametri care dau sisteme mai variate
planor3d --regula 5766 --toate            # planoare într-o regulă 3D
planor3d --atlas atlas.csv                # aceeași căutare peste 250 de reguli
ciocniri                                  # atlasul ciocnirilor dintre două planoare
viata --hashlife 1000000 --rle tipar.rle  # Jocul Vieții în terminal
```

## Limite cunoscute

- Sunetul și sinteza vocală nu sunt acoperite de teste; nici comportarea pe un telefon real.
- Traducerea în engleză se face prin potrivire de text (`i18n_data.js`, `i18n_lab.js`): un mesaj nou rămâne în română
  până primește o intrare.
- Sonda din sistemul solar urmează reguli simple, nu este un planor al automatului.
