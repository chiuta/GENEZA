# GENEZA

**Sluneční soustava vyrostlá z Hry života — dvě aplikace, které fungují bez internetu, jedno jádro v jazyce Rust, laboratoř pokusů.**

<!-- langbar -->
[Română](README.md) · [English](README.en.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Magyar](README.hu.md) · [Українська](README.uk.md) · [Romani čhib](README.rmy.md) · [Türkçe](README.tr.md) · [Qırımtatarca](README.crh.md) · [Русский](README.ru.md) · [Српски](README.sr.md) · [Slovenčina](README.sk.md) · [Български](README.bg.md) · [Hrvatski](README.hr.md) · [Ελληνικά](README.el.md) · [ייִדיש](README.yi.md) · Čeština · [Polski](README.pl.md) · [Հայերեն](README.hy.md) · [Русинська](README.rue.md) · [Shqip](README.sq.md) · [Македонски](README.mk.md) · [Esperanto](README.eo.md) · [Latina](README.la.md)
<!-- /langbar -->

Verze: 0.1.1 · Poslední aktualizace: 26. prosince 2026 · [geneza.chiuta.ro](https://geneza.chiuta.ro/cs/)

GENEZA vychází z Conwayova pravidla a přenáší ho do tří rozměrů: oblak buněk se shlukne do disku,
zažehne slunce, zrodí své planety a nakonec je ztratí. Na každé planetě běží další Hra života.
Je to *clean-room* implementace, napsaná od nuly, a **symbolický model, ne fyzikální simulace**.

- **Život 3D · Sluneční soustava** — [otevřít](https://geneza.chiuta.ro/app/viata3d.html) · jediný soubor HTML, funguje bez internetu
- **Klasická Hra života** — [otevřít](https://geneza.chiuta.ro/app/jocul-vietii.html) · jediný soubor HTML, funguje bez internetu
- **Nástroje příkazového řádku v jazyce Rust**: sčítání soustav, hledání 3D kluzáků, atlas srážek, HashLife

Nic samo od sebe nehledá novou verzi. Jen na vaši žádost: tlačítko „Zkontrolovat novou verzi“ na stránkách (kontaktuje geneza.chiuta.ro) nebo příkaz `check-update` nástrojů (kontaktuje api.github.com); kontaktovaný server vidí vaši IP adresu.

> Stav: `0.1.1`. Automaticky zkontrolováno v headless Chrome. **Neověřeno:** zvuk, hlas vypravěče a
> chování na skutečném telefonu.

## Co to dělá

- **Sluneční soustava z celulárního automatu**: polární mřížka s 26 sousedy, prstence otáčející se keplerovskými rychlostmi, lokální potenciál místo gravitace.
- **Emergentní soustavy**: počet, poloha a velikost planet vyplývají z automatu; obří srážky, migrace, komety, měsíce.
- **Život v Životě**: každá planeta nese Hru života, jejíž pravidlo závisí na teplotní zóně; život stoupá přes pět stupňů, poháněn složitostí povrchu.
- **Pás ve skutečném měřítku**: Kirkwoodovy mezery vznikají samy u 4:1, 3:1, 5:2, 7:3 a 2:1 a dají se poslechnout.
- **Vesmír, který lze přehrát znovu**: `E-4600` je všude tatáž soustava; kód nese i vaše zásahy, jako text, QR kód nebo ukrytý v obrázku.
- **Vratný čas**: přesně vratný automat a Maxwellův démon s rozpočtem bitů.
- **Laboratoř**: semínko dne, lekce typu „nejdřív předpověz, pak spusť“, motýlí efekt, observatoř, záhadný portrét a vrtné jádro, stěna portrétů.
- **Atlasy**: 16 200 setkání kluzáků pravidla Life 5766; 250 3D pravidel prohledaných kvůli kluzákům.
- **Klasická hra**: pravidla B/S, RLE, krok zpět, výběr, HashLife na neohraničené rovině.
- **Jedno jádro**: prach i planety běží v jazyce Rust, na stránce přes WebAssembly i v příkazovém řádku.

## Sestavení

```bash
git clone https://github.com/chiuta/GENEZA
cd GENEZA
make          # jádro WebAssembly a obě stránky, v dist/
make test     # testy Rust, shoda JavaScript = Rust, stránky v headless Chrome
```

Potřeba je Rust s cílem `wasm32-unknown-unknown`, Python 3 a pro testy Node.js (nejnovější; alespoň 24)
a Playwright pro Python s prohlížečem Chromium.

## Co jsme zjistili cestou

- Z 16 200 setkání dvou kluzáků pravidla Life 5766 je 5 440 srážek: 75 % se anihiluje,
  10 % zanechá jediný kluzák a žádná nedá dva.
- Z 250 3D pravidel má kluzáky 21; většina patří do rodiny se zrodem při přesně 4 sousedech.
- Na smykové mřížce sluneční soustavy jsme nenašli žádný kluzák ani oscilátor.
- Automatická kalibrace rozšířila rozmanitost soustav jen mírně: z 6–8 planet na 8–13.

## Známá omezení

- Zvuk a syntéza řeči nejsou pokryty testy; chování na skutečném telefonu také ne.
- Aplikace, tento README, uživatelská příručka a prezentační stránka jsou ve 27 jazycích; překlady kromě rumunštiny a angličtiny
  vznikly s pomocí umělé inteligence a neprošly kontrolou rodilých mluvčích. V aplikacích se zpráva bez překladu zobrazí v angličtině.
- Sonda ve sluneční soustavě se řídí jednoduchými pravidly; není to kluzák automatu.

## Licence a původ

Apache-2.0 — viz [LICENSE](LICENSE) a [NOTICE](NOTICE). Pravidla clean-room a vše, do čeho se nahlédlo, jsou v
[CLEANROOM.md](CLEANROOM.md) (v rumunštině). Úplná dokumentace je v [rumunském README](README.md) a v
[uživatelské příručce](docs/GUIDE.cs.md).

GENEZA je součástí rodiny aplikací na [chiuta.ro](https://chiuta.ro).
