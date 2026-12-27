# GENEZA

**Sunčev sustav izrastao iz Igre života — dvije aplikacije koje rade bez interneta, jedna jezgra u Rustu, laboratorij pokusa.**

<!-- langbar -->
[Română](README.md) · [English](README.en.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Magyar](README.hu.md) · [Українська](README.uk.md) · [Romani čhib](README.rmy.md) · [Türkçe](README.tr.md) · [Qırımtatarca](README.crh.md) · [Русский](README.ru.md) · [Српски](README.sr.md) · [Slovenčina](README.sk.md) · [Български](README.bg.md) · Hrvatski · [Ελληνικά](README.el.md) · [ייִדיש](README.yi.md) · [Čeština](README.cs.md) · [Polski](README.pl.md) · [Հայերեն](README.hy.md) · [Русинська](README.rue.md) · [Shqip](README.sq.md) · [Македонски](README.mk.md) · [Esperanto](README.eo.md) · [Latina](README.la.md)
<!-- /langbar -->

Verzija: 0.1.1 · Zadnje ažuriranje: 26. prosinca 2026. · [geneza.chiuta.ro](https://geneza.chiuta.ro/hr/)

GENEZA polazi od Conwayeva pravila i prenosi ga u tri dimenzije: oblak stanica skuplja se u disk,
pali sunce, rađa svoje planete i na kraju ih gubi. Na svakom planetu teče još jedna Igra života.
To je *clean-room* implementacija, napisana od nule, i **simboličan model, a ne fizikalna simulacija**.

- **Život 3D · Sunčev sustav** — [otvori](https://geneza.chiuta.ro/app/viata3d.html) · jedna HTML datoteka, radi bez interneta
- **Klasična Igra života** — [otvori](https://geneza.chiuta.ro/app/jocul-vietii.html) · jedna HTML datoteka, radi bez interneta
- **Rust alati naredbenog retka**: popis sustava, potraga za 3D jedrilicama, atlas sudara, HashLife

Ništa samo ne traži novu verziju. Samo na vaš zahtjev: gumb „Provjeri novu verziju” na stranicama (kontaktira geneza.chiuta.ro) ili naredba `check-update` alata (kontaktira api.github.com); kontaktirani poslužitelj vidi vašu IP adresu.

> Stanje: `0.1.1`. Automatski provjereno u headless Chromeu. **Nije provjereno:** zvuk, glas pripovjedača i
> ponašanje na stvarnom telefonu.

## Što radi

- **Sunčev sustav iz staničnog automata**: polarna rešetka s 26 susjeda, prstenovi koji se okreću keplerovskim brzinama, lokalni potencijal umjesto gravitacije.
- **Emergentni sustavi**: broj, položaj i veličina planeta proizlaze iz automata; divovski sudari, migracija, kometi, mjeseci.
- **Život u Životu**: svaki planet nosi Igru života čije pravilo ovisi o toplinskoj zoni; život se uspinje kroz pet stupnjeva, potaknut složenošću površine.
- **Pojas u stvarnom mjerilu**: Kirkwoodove pukotine pojavljuju se same na 4:1, 3:1, 5:2, 7:3 i 2:1, a mogu se i poslušati.
- **Svemir koji se može ponoviti**: `E-4600` svugdje je isti sustav; kod nosi i vaše zahvate, kao tekst, QR kod ili skriven u slici.
- **Reverzibilno vrijeme**: točno reverzibilan automat i Maxwellov demon s proračunom bitova.
- **Laboratorij**: sjeme dana, lekcije „prvo predvidi, zatim pokreni”, leptirov učinak, opservatorij, tajanstveni portret i jezgra bušotine, zid portreta.
- **Atlasi**: 16.200 susreta jedrilica pravila Life 5766; 250 3D pravila pretraženih u potrazi za jedrilicama.
- **Klasična igra**: B/S pravila, RLE, poništavanje, odabir, HashLife na neograničenoj ravnini.
- **Jedna jezgra**: prašina i planeti izvode se u Rustu, na stranici preko WebAssemblyja i u naredbenom retku.

## Izgradnja

```bash
git clone https://github.com/chiuta/GENEZA
cd GENEZA
make          # WebAssembly jezgra i obje stranice, u dist/
make test     # Rust testovi, jednakost JavaScript = Rust, stranice u headless Chromeu
```

Potreban je Rust s ciljem `wasm32-unknown-unknown`, Python 3 te, za testove, Node.js (najnoviji; barem 24)
i Playwright za Python s Chromiumom.

## Što smo doznali usput

- Od 16.200 susreta dviju jedrilica pravila Life 5766, 5.440 su sudari: 75 % se poništi,
  10 % ostavi jednu jedrilicu, a nijedan ne daje dvije.
- Od 250 3D pravila, 21 ima jedrilice; većina pripada obitelji s rođenjem pri točno 4 susjeda.
- Na smičnoj rešetki sunčevog sustava nismo našli nijednu jedrilicu ni oscilator.
- Automatska kalibracija tek je skromno proširila raznolikost sustava: sa 6–8 planeta na 8–13.

## Poznata ograničenja

- Zvuk i sinteza govora nisu pokriveni testovima; nije ni ponašanje na stvarnom telefonu.
- Aplikacije, ovaj README, korisnički vodič i prezentacijska stranica dostupni su na 27 jezika; prijevodi, osim rumunjskog i engleskog,
  nastali su uz pomoć umjetne inteligencije i nisu ih pregledali izvorni govornici. U aplikacijama se poruka bez prijevoda prikazuje na engleskom.
- Sonda u sunčevom sustavu slijedi jednostavna pravila; nije jedrilica automata.

## Licencija i podrijetlo

Apache-2.0 — vidi [LICENSE](LICENSE) i [NOTICE](NOTICE). Pravila clean-rooma i sve što je konzultirano nalaze se u
[CLEANROOM.md](CLEANROOM.md) (na rumunjskom). Potpuna dokumentacija nalazi se u [rumunjskom README-u](README.md) i u
[korisničkom vodiču](docs/GUIDE.hr.md).

GENEZA je dio obitelji aplikacija na [chiuta.ro](https://chiuta.ro).
