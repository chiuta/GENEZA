# GENEZA

**Un sistem solar crescut dintr-un Joc al Vieții — două aplicații care merg fără internet, un nucleu Rust, un laborator de experimente.**

<!-- langbar -->
Română · [English](README.en.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Magyar](README.hu.md) · [Українська](README.uk.md) · [Romani čhib](README.rmy.md) · [Türkçe](README.tr.md) · [Qırımtatarca](README.crh.md) · [Русский](README.ru.md) · [Српски](README.sr.md) · [Slovenčina](README.sk.md) · [Български](README.bg.md) · [Hrvatski](README.hr.md) · [Ελληνικά](README.el.md) · [ייִדיש](README.yi.md) · [Čeština](README.cs.md) · [Polski](README.pl.md) · [Հայերեն](README.hy.md) · [Русинська](README.rue.md) · [Shqip](README.sq.md) · [Македонски](README.mk.md) · [Esperanto](README.eo.md) · [Latina](README.la.md)
<!-- /langbar -->

Versiune: 0.1.1 · Ultima actualizare: 26 decembrie 2026 · [geneza.chiuta.ro](https://geneza.chiuta.ro)

GENEZA pornește de la regula lui Conway și o duce în trei dimensiuni: un nor de celule se strânge într-un disc,
aprinde un soare, își naște planetele și, la sfârșit, le pierde. Pe fiecare planetă rulează un alt Joc al Vieții.
Este o implementare *clean-room*, scrisă de la zero, și un **model simbolic, nu o simulare fizică**.

- **Viața 3D · Sistemul Solar** — [deschide](https://geneza.chiuta.ro/app/viata3d.html) · un singur fișier HTML, fără internet
- **Jocul Vieții clasic** — [deschide](https://geneza.chiuta.ro/app/jocul-vietii.html) · un singur fișier HTML, fără internet
- **Unelte Rust** în linia de comandă: recensământ de sisteme, căutare de planoare 3D, atlas de ciocniri, HashLife

Nimic nu caută singur o versiune nouă. Numai la cererea ta: butonul „Caută versiune nouă” din pagini (contactează geneza.chiuta.ro) sau comanda `check-update` a uneltelor (contactează api.github.com); serverul contactat vede adresa ta IP.

> Stare: `0.1.1`. Verificat automat într-un Chrome fără interfață. **Neverificat:** sunetul, vocea povestitorului și
> comportarea pe un telefon real — vezi [Limite cunoscute](#limite-cunoscute).

## Ce face

| Funcție | Cum este făcută în GENEZA |
|---|---|
| Sistem solar din automat celular | grilă polară 40 × 72 × 11, 26 de vecini, inele care se rotesc keplerian, potențial local în loc de gravitație |
| Sisteme emergente | numărul, locul și mărimea planetelor ies din automat; impacturi gigantice, migrație, comete, luni |
| Viață în Viață | fiecare planetă are un Joc al Vieții pe suprafață, cu regula dată de zona termică; viața urcă în cinci stadii, după complexitatea suprafeței |
| Centura la scară reală | lacunele Kirkwood apar singure la 4:1, 3:1, 5:2, 7:3 și 2:1; pot fi și ascultate |
| Universul rejucabil | `E-4600` este același sistem oriunde; codul duce și intervențiile, ca text, cod QR sau ascuns într-o imagine |
| Timp reversibil | automat de ordinul doi, exact reversibil, și un demon al lui Maxwell cu buget de biți |
| Laborator | sămânța zilei, lecții cu pronostic, efectul fluturelui, observatorul, portret și carotă misterioase, zidul portretelor |
| Atlase | 16.200 de întâlniri între planoare ale regulii Life 5766; 250 de reguli 3D cercetate pentru planoare |
| Jocul clasic | reguli B/S, RLE, anulare, selecție, HashLife pe plan nemărginit |
| Un singur nucleu | praful și planetele rulează în Rust, în pagină prin WebAssembly și în linia de comandă |

## Construire

```bash
git clone https://github.com/chiuta/GENEZA
cd GENEZA
make          # nucleul WebAssembly și cele două pagini, în dist/
make test     # teste Rust, egalitatea JavaScript = Rust, paginile într-un Chrome fără interfață
```

Cere Rust cu ținta `wasm32-unknown-unknown`, Python 3 și, pentru teste, Node.js (cel mai recent; minimum 24)
și Playwright pentru Python cu un Chromium (variabila `CHROME` îi dă calea).

## Unelte în linia de comandă

```bash
recensamant --seminte 400                     # statistica sistemelor emergente
recensamant --planete 9 --giganti 3           # problema inversă: care semințe dau sistemul cerut
recensamant --seminte 60 --portrete zid.ppm   # zidul portretelor, ca imagine
recensamant --calibreaza                      # caută parametri care dau sisteme mai variate
planor3d --regula 5766 --toate                # planoare într-o regulă 3D
planor3d --atlas atlas.csv                    # aceeași căutare peste 250 de reguli
ciocniri                                      # atlasul ciocnirilor dintre două planoare
viata --hashlife 1000000 --rle tipar.rle      # Jocul Vieții în terminal
```

## Ce este unde

| Cale | Ce conține |
|---|---|
| `crates/recensamant` | automatul scenei emergente și recensământul; aici stă nucleul comun (praf și planete) |
| `crates/nucleu` | același nucleu, compilat în WebAssembly pentru pagină, plus puntea HashLife |
| `crates/viata` | Jocul Vieții în terminal și HashLife |
| `crates/planor3d` | căutare de planoare 3D, atlasul regulilor, unealta `ciocniri` |
| `pagini/3d`, `pagini/clasic` | sursele celor două pagini |
| `date` | rezultatele uneltelor, încorporate în pagină (`make date` le recalculează) |
| `teste` | paginile în browser și egalitatea JavaScript = Rust |
| `site` | pagina de prezentare, în 27 de limbi (`python3 site/build.py`) |
| `i18n` | pachetele de limbă ale aplicațiilor (25 de limbi; româna și engleza stau în paginile-sursă) |
| `docs` | [ghidul de utilizare](docs/GHID.md), în 27 de limbi, și notele de traducere |

## Ce am aflat pe drum

- Din 16.200 de întâlniri între două planoare ale regulii Life 5766, 5.440 sunt ciocniri: 75% se anihilează,
  10% lasă un singur planor și niciuna nu dă două.
- Din 250 de reguli 3D, 21 au planoare; cele mai multe sunt în familia cu naștere la exact 4 vecini.
- Pe grila cu forfecare a sistemului solar nu am găsit niciun planor și niciun oscilator.
- Calibrarea automată a lărgit varietatea sistemelor doar modest: de la 6–8 planete la 8–13.

## Limite cunoscute

- Sunetul și sinteza vocală nu sunt acoperite de teste; nici comportarea pe un telefon real.
- Aplicațiile, README-ul, ghidul de utilizare și pagina de prezentare sunt în 27 de limbi; traducerile, în afară de română și
  engleză, sunt asistate de IA și nerevizuite (vezi [docs/TRADUCERI.md](docs/TRADUCERI.md)). În aplicații, un mesaj fără traducere
  apare în engleză, iar pachetele de limbă stau în `lang/`, lângă pagină.
- Sonda din sistemul solar urmează reguli simple, nu este un planor al automatului.

## Licență și proveniență

Apache-2.0 — vezi [LICENSE](LICENSE) și [NOTICE](NOTICE). Regulile clean-room și tot ce a fost consultat sunt în
[CLEANROOM.md](CLEANROOM.md). Contribuții: [CONTRIBUTING.md](CONTRIBUTING.md). Securitate: [SECURITY.md](SECURITY.md).

GENEZA face parte din familia de aplicații de pe [chiuta.ro](https://chiuta.ro).

## Calitate și securitate

Verificări rulate local (18 dec. 2026, `CARGO_BUILD_JOBS=1`):

- `cargo fmt --check`: ok (după `cargo fmt`, 0 diferențe).
- `cargo clippy --workspace --all-targets -- -D warnings`: ok, 0 avertismente (corecții automate, `&mut [u8]` în loc de `&mut Vec<u8>`, `#[allow]` țintit pentru `type_complexity`, `manual_clamp` și `should_implement_trait`, fără schimbarea comportamentului).
- `cargo test --workspace`: toate testele trec (20 de teste).
- `cargo audit`: nerulat (nu este instalat în mediul de verificare); dependențele sunt urmărite prin Dependabot.
- Raportarea vulnerabilităților: vezi [SECURITY.md](SECURITY.md) (alexio@trom.tf).
