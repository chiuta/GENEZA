# GENEZA

**Një sistem diellor i rritur nga një Lojë e Jetës — dy aplikacione që punojnë pa internet, një bërthamë në Rust, një laborator eksperimentesh.**

<!-- langbar -->
[Română](README.md) · [English](README.en.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Magyar](README.hu.md) · [Українська](README.uk.md) · [Romani čhib](README.rmy.md) · [Türkçe](README.tr.md) · [Qırımtatarca](README.crh.md) · [Русский](README.ru.md) · [Српски](README.sr.md) · [Slovenčina](README.sk.md) · [Български](README.bg.md) · [Hrvatski](README.hr.md) · [Ελληνικά](README.el.md) · [ייִדיש](README.yi.md) · [Čeština](README.cs.md) · [Polski](README.pl.md) · [Հայերեն](README.hy.md) · [Русинська](README.rue.md) · Shqip · [Македонски](README.mk.md) · [Esperanto](README.eo.md) · [Latina](README.la.md)
<!-- /langbar -->

Versioni: 0.1.1 · Përditësimi i fundit: 26 dhjetor 2026 · [geneza.chiuta.ro](https://geneza.chiuta.ro/sq/)

GENEZA niset nga rregulli i Conway-t dhe e çon në tri dimensione: një re qelizash mblidhet në një disk,
ndez një diell, lind planetët e vet dhe, në fund, i humbet. Në çdo planet ekzekutohet një tjetër Lojë e Jetës.
Është një implementim *clean-room*, i shkruar nga e para, dhe një **model simbolik, jo simulim fizik**.

- **Life 3D · Sistemi Diellor** — [hap](https://geneza.chiuta.ro/app/viata3d.html) · një skedar i vetëm HTML, punon pa internet
- **Loja e Jetës klasike** — [hap](https://geneza.chiuta.ro/app/jocul-vietii.html) · një skedar i vetëm HTML, punon pa internet
- **Vegla Rust për rreshtin e komandave**: një regjistrim i sistemeve, një kërkim planerësh 3D, një atlas përplasjesh, HashLife

Asgjë nuk kërkon vetë për një version të ri. Vetëm kur e kërkon ti: butoni „Kontrollo për version të ri” në faqe (kontakton geneza.chiuta.ro) ose komanda `check-update` e mjeteve (kontakton api.github.com); serveri i kontaktuar sheh adresën tënde IP.

> Gjendja: `0.1.1`. Kontrollohet automatikisht në një Chrome pa ndërfaqe (headless). **E paverifikuar:** tingulli, zëri i rrëfyesit dhe
> sjellja në një telefon të vërtetë.

## Çfarë bën

- **Një sistem diellor nga një automat qelizor**: një rrjetë polare me 26 fqinj, unaza që rrotullohen me shpejtësi kepleriane, një potencial lokal në vend të gravitetit.
- **Sisteme emergjente**: numri, vendi dhe madhësia e planetëve dalin nga automati; përplasje gjigante, migrim, kometa, hëna.
- **Jetë brenda Jetës**: çdo planet mban një Lojë të Jetës, rregulli i së cilës varet nga zona e tij termike; jeta ngjitet nëpër pesë faza, e shtyrë nga kompleksiteti i sipërfaqes.
- **Brezi në shkallë reale**: boshllëqet e Kirkwood-it shfaqen vetë te 4:1, 3:1, 5:2, 7:3 dhe 2:1, dhe mund të dëgjohen.
- **Një univers i riluajtshëm**: `E-4600` është i njëjti sistem kudo; kodi mbart edhe ndërhyrjet e tua, si tekst, si kod QR ose të fshehura në një imazh.
- **Kohë e kthyeshme**: një automat saktësisht i kthyeshëm dhe një demon i Maxwell-it me një buxhet bitësh.
- **Një laborator**: fara e ditës, mësime «parashiko, pastaj ekzekuto», efekti flutur, observatori, portreti dhe karota misterioze, muri i portreteve.
- **Atlase**: 16.200 takime mes planerëve të rregullit Life 5766; 250 rregulla 3D të hulumtuara për planerë.
- **Loja klasike**: rregulla B/S, RLE, zhbërje, përzgjedhje, HashLife në një rrafsh të pakufizuar.
- **Një bërthamë**: pluhuri dhe planetët ekzekutohen në Rust, në faqe përmes WebAssembly dhe në rreshtin e komandave.

## Ndërtimi

```bash
git clone https://github.com/chiuta/GENEZA
cd GENEZA
make          # bërthama WebAssembly dhe të dyja faqet, në dist/
make test     # testet Rust, barazia JavaScript = Rust, faqet në një Chrome headless
```

Nevojiten Rust me objektivin `wasm32-unknown-unknown`, Python 3 dhe, për testet, Node.js (versioni më i ri; të paktën 24)
dhe Playwright për Python me një Chromium.

## Çfarë gjetëm gjatë rrugës

- Nga 16.200 takime mes dy planerëve të rregullit Life 5766, 5.440 janë përplasje: 75% asgjësohen,
  10% lënë një planer të vetëm dhe asnjëra nuk jep dy.
- Nga 250 rregulla 3D, 21 kanë planerë; shumica i përkasin familjes me lindje në saktësisht 4 fqinj.
- Në rrjetën me prerje të sistemit diellor nuk gjetëm asnjë planer dhe asnjë oshilator.
- Kalibrimi automatik e zgjeroi larminë e sistemeve vetëm në mënyrë modeste: nga 6–8 planetë në 8–13.

## Kufizime të njohura

- Tingulli dhe sinteza e të folurit nuk mbulohen nga testet; as sjellja në një telefon të vërtetë.
- Aplikacionet, kjo README, udhëzuesi i përdoruesit dhe faqja e prezantimit janë në 27 gjuhë; përkthimet, përveç rumanishtes dhe anglishtes,
  janë bërë me ndihmën e IA-së dhe nuk janë rishikuar nga folës amtarë. Në aplikacione, një mesazh pa përkthim shfaqet në anglisht.
- Sonda në sistemin diellor ndjek rregulla të thjeshta; ajo nuk është planer i automatit.

## Licenca dhe prejardhja

Apache-2.0 — shih [LICENSE](LICENSE) dhe [NOTICE](NOTICE). Rregullat clean-room dhe gjithçka që u konsultua gjenden në
[CLEANROOM.md](CLEANROOM.md) (në rumanisht). Dokumentacioni i plotë është te [README-ja rumanisht](README.md) dhe te
[udhëzuesi i përdoruesit](docs/GUIDE.sq.md).

GENEZA është pjesë e familjes së aplikacioneve në [chiuta.ro](https://chiuta.ro).
