# GENEZA

**Slnečná sústava vyrastená z Hry života — dve aplikácie, ktoré fungujú bez internetu, jedno jadro v jazyku Rust, laboratórium pokusov.**

<!-- langbar -->
[Română](README.md) · [English](README.en.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Magyar](README.hu.md) · [Українська](README.uk.md) · [Romani čhib](README.rmy.md) · [Türkçe](README.tr.md) · [Qırımtatarca](README.crh.md) · [Русский](README.ru.md) · [Српски](README.sr.md) · Slovenčina · [Български](README.bg.md) · [Hrvatski](README.hr.md) · [Ελληνικά](README.el.md) · [ייִדיש](README.yi.md) · [Čeština](README.cs.md) · [Polski](README.pl.md) · [Հայերեն](README.hy.md) · [Русинська](README.rue.md) · [Shqip](README.sq.md) · [Македонски](README.mk.md) · [Esperanto](README.eo.md) · [Latina](README.la.md)
<!-- /langbar -->

Verzia: 0.1.1 · Posledná aktualizácia: 26. decembra 2026 · [geneza.chiuta.ro](https://geneza.chiuta.ro/sk/)

GENEZA vychádza z Conwayovho pravidla a prenáša ho do troch rozmerov: oblak buniek sa zhlukne do disku,
zapáli slnko, zrodí svoje planéty a nakoniec ich stratí. Na každej planéte beží ďalšia Hra života.
Je to *clean-room* implementácia, napísaná od nuly, a **symbolický model, nie fyzikálna simulácia**.

- **Život 3D · Slnečná sústava** — [otvoriť](https://geneza.chiuta.ro/app/viata3d.html) · jediný súbor HTML, funguje bez internetu
- **Klasická Hra života** — [otvoriť](https://geneza.chiuta.ro/app/jocul-vietii.html) · jediný súbor HTML, funguje bez internetu
- **Nástroje príkazového riadka v jazyku Rust**: sčítanie sústav, hľadanie 3D klzákov, atlas zrážok, HashLife

Nič samo od seba nehľadá novú verziu. Len na vašu žiadosť: tlačidlo „Skontrolovať novú verziu“ na stránkach (kontaktuje geneza.chiuta.ro) alebo príkaz `check-update` nástrojov (kontaktuje api.github.com); kontaktovaný server vidí vašu IP adresu.

> Stav: `0.1.1`. Automaticky skontrolované v headless Chrome. **Neoverené:** zvuk, hlas rozprávača a
> správanie na skutočnom telefóne.

## Čo to robí

- **Slnečná sústava z celulárneho automatu**: polárna mriežka s 26 susedmi, prstence otáčajúce sa keplerovskými rýchlosťami, lokálny potenciál namiesto gravitácie.
- **Emergentné sústavy**: počet, poloha a veľkosť planét vyplývajú z automatu; obrovské zrážky, migrácia, kométy, mesiace.
- **Život v Živote**: každá planéta nesie Hru života, ktorej pravidlo závisí od teplotnej zóny; život stúpa cez päť stupňov, poháňaný zložitosťou povrchu.
- **Pás v skutočnej mierke**: Kirkwoodove medzery vznikajú samy pri 4:1, 3:1, 5:2, 7:3 a 2:1 a dajú sa vypočuť.
- **Vesmír, ktorý sa dá prehrať znova**: `E-4600` je všade tá istá sústava; kód nesie aj vaše zásahy, ako text, QR kód alebo ukrytý v obrázku.
- **Vratný čas**: presne vratný automat a Maxwellov démon s rozpočtom bitov.
- **Laboratórium**: semienko dňa, lekcie typu „najprv predpovedz, potom spusti“, efekt motýlích krídel, observatórium, záhadný portrét a vrtné jadro, stena portrétov.
- **Atlasy**: 16 200 stretnutí klzákov pravidla Life 5766; 250 3D pravidiel prehľadaných kvôli klzákom.
- **Klasická hra**: pravidlá B/S, RLE, krok späť, výber, HashLife na neohraničenej rovine.
- **Jedno jadro**: prach aj planéty bežia v jazyku Rust, na stránke cez WebAssembly aj v príkazovom riadku.

## Zostavenie

```bash
git clone https://github.com/chiuta/GENEZA
cd GENEZA
make          # jadro WebAssembly a obe stránky, v dist/
make test     # testy Rust, zhoda JavaScript = Rust, stránky v headless Chrome
```

Potrebný je Rust s cieľom `wasm32-unknown-unknown`, Python 3 a na testy Node.js (najnovší; aspoň 24)
a Playwright pre Python s prehliadačom Chromium.

## Čo sme zistili cestou

- Zo 16 200 stretnutí dvoch klzákov pravidla Life 5766 je 5 440 zrážok: 75 % sa anihiluje,
  10 % zanechá jediný klzák a žiadna nedá dva.
- Z 250 3D pravidiel má klzáky 21; väčšina patrí do rodiny so zrodom pri presne 4 susedoch.
- Na šmykovej mriežke slnečnej sústavy sme nenašli žiadny klzák ani oscilátor.
- Automatická kalibrácia rozšírila rozmanitosť sústav len mierne: zo 6–8 planét na 8–13.

## Známe obmedzenia

- Zvuk a syntéza reči nie sú pokryté testami; správanie na skutočnom telefóne tiež nie.
- Aplikácie, tento README, používateľská príručka a prezentačná stránka sú v 27 jazykoch; preklady okrem rumunčiny a angličtiny
  vznikli s pomocou umelej inteligencie a neprešli kontrolou rodených hovoriacich. V aplikáciách sa správa bez prekladu zobrazí v angličtine.
- Sonda v slnečnej sústave sa riadi jednoduchými pravidlami; nie je to klzák automatu.

## Licencia a pôvod

Apache-2.0 — pozri [LICENSE](LICENSE) a [NOTICE](NOTICE). Pravidlá clean-room a všetko, do čoho sa nahliadlo, sú v
[CLEANROOM.md](CLEANROOM.md) (v rumunčine). Úplná dokumentácia je v [rumunskom README](README.md) a v
[používateľskej príručke](docs/GUIDE.sk.md).

GENEZA je súčasťou rodiny aplikácií na [chiuta.ro](https://chiuta.ro).
