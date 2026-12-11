# Audit GENEZA 0.1.0

Ce s-a verificat, cum și ce a rămas neverificat. Starea: 11 decembrie 2026.

## Verificat automat (`make test`, rulat și în CI)

| Ce | Cum |
|---|---|
| Nucleul Rust (viața, recensământul, planoarele) | `cargo test --release`, 25 de teste |
| Calea JavaScript = calea Rust | `teste/egalitate.js`: 8 universuri complete, stare identică |
| Paginile | `teste/test_pagini.py`, verificări numeroase într-un Chrome fără interfață (scene, laborator, replay, limbi, fără depășiri de ecran) |
| Pachetele de limbă | `unelte/verifica_traduceri.py`: chei, substituenți `$1/$T2/$S3`, spații la margini |
| Pagina de prezentare | `site/build.py --strict`: 27 de pagini, fără erori |

## Neverificat

- Sunetul și vocea (sinteza vorbirii) nu au fost ascultate de un om.
- Niciun telefon real nu a deschis paginile; verificarea s-a făcut doar la 390 și 1280 px în browser fără interfață.
- Cele 25 de limbi, în afară de română și engleză, sunt traduse de IA și nerevizuite. Cele mai nesigure: romani, tătara crimeeană, rusina; apoi macedoneana, albaneza, idișul, latina. Vezi `docs/TRADUCERI.md`.
- Constantele fizice (pragul de apariție a planetelor, masa de aprindere, exponentul duratei de viață a Soarelui) sunt alese pentru aspect, nu derivate din fizică reală.
- „Praful cu conservare” nu produce planete (78–120 de grămezi pe 400 de semințe): este un experiment separat de simularea principală. „Regula care desenează” este o căutare euristică, fără garanție de optim. Lipsa unui predecesor în căsuța aleasă nu dovedește o Grădină a Edenului.
- Rezultatele atlasurilor (ciocniri, reguli) sunt calcule proprii; originalitatea lor față de literatură nu a fost verificată.

## Securitate

- Paginile nu conțin `fetch`/`XMLHttpRequest`; pachetele de limbă se încarcă la cerere ca scripturi de pe același domeniu; CSP cu hash-uri pe pagina de prezentare.
- Codurile de univers și imaginile-portret sunt citite ca date, niciodată executate.
- Nu există conturi, cookie-uri sau urmărire; în `localStorage` se păstrează doar descoperirile și cel mai bun scor al zilei, pe dispozitivul tău.

## Cum se reproduce

```
make test
```
