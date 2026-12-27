# GENEZA

**Sunsistemo kreskinta el Ludo de Vivo — du aplikaĵoj, kiuj funkcias sen interreto, unu kerno en Rust, laboratorio de eksperimentoj.**

<!-- langbar -->
[Română](README.md) · [English](README.en.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Magyar](README.hu.md) · [Українська](README.uk.md) · [Romani čhib](README.rmy.md) · [Türkçe](README.tr.md) · [Qırımtatarca](README.crh.md) · [Русский](README.ru.md) · [Српски](README.sr.md) · [Slovenčina](README.sk.md) · [Български](README.bg.md) · [Hrvatski](README.hr.md) · [Ελληνικά](README.el.md) · [ייִדיש](README.yi.md) · [Čeština](README.cs.md) · [Polski](README.pl.md) · [Հայերեն](README.hy.md) · [Русинська](README.rue.md) · [Shqip](README.sq.md) · [Македонски](README.mk.md) · Esperanto · [Latina](README.la.md)
<!-- /langbar -->

Versio: 0.1.1 · Laste ĝisdatigita: la 26-an de decembro 2026 · [geneza.chiuta.ro](https://geneza.chiuta.ro/eo/)

GENEZA komencas de la regulo de Conway kaj portas ĝin en tri dimensiojn: nubo da ĉeloj kolektiĝas en diskon,
ekbruligas sunon, naskas siajn planedojn kaj, fine, perdas ilin. Sur ĉiu planedo ruliĝas alia Ludo de Vivo.
Ĝi estas *clean-room*-realigo, verkita de nulo, kaj **simbola modelo, ne fizika simulado**.

- **Vivo 3D · La Sunsistemo** — [malfermi](https://geneza.chiuta.ro/app/viata3d.html) · unu sola HTML-dosiero, funkcias sen interreto
- **Klasika Ludo de Vivo** — [malfermi](https://geneza.chiuta.ro/app/jocul-vietii.html) · unu sola HTML-dosiero, funkcias sen interreto
- **Komandliniaj iloj en Rust**: censo de sistemoj, serĉo de 3D-aj glisiloj, atlaso de kolizioj, HashLife

Nenio serĉas novan version per si mem. Nur laŭ via peto: la butono „Serĉi novan version“ en la paĝoj (kontaktas geneza.chiuta.ro) aŭ la komando `check-update` de la iloj (kontaktas api.github.com); la kontaktita servilo vidas vian IP-adreson.

> Stato: `0.1.1`. Aŭtomate kontrolita en senkapa (headless) Chrome. **Ne kontrolite:** la sono, la voĉo de la rakontanto kaj
> la konduto sur reala telefono.

## Kion ĝi faras

- **Sunsistemo el ĉela aŭtomato**: polusa krado kun 26 najbaroj, ringoj, kiuj turniĝas je keplera rapido, loka potencialo anstataŭ gravito.
- **Emerĝaj sistemoj**: la nombro, loko kaj grando de la planedoj rezultas el la aŭtomato; gigantaj kolizioj, migrado, kometoj, lunoj.
- **Vivo en Vivo**: ĉiu planedo portas Ludon de Vivo, kies regulo dependas de ĝia varmozono; la vivo grimpas tra kvin ŝtupoj, pelata de la komplekseco de la surfaco.
- **La asteroida zono laŭ vera skalo**: la breĉoj de Kirkwood aperas per si mem ĉe 4:1, 3:1, 5:2, 7:3 kaj 2:1, kaj oni povas aŭskulti ilin.
- **Reludebla universo**: `E-4600` estas la sama sistemo ĉie; la kodo portas ankaŭ viajn intervenojn, kiel tekston, QR-kodon aŭ kaŝitajn en bildo.
- **Inversigebla tempo**: ekzakte inversigebla aŭtomato kaj demono de Maxwell kun buĝeto da bitoj.
- **Laboratorio**: semo de la tago, lecionoj «unue antaŭdiru, poste rulu», la papilia efiko, la observatorio, mistera portreto kaj mistera borkerno, la muro de portretoj.
- **Atlasoj**: 16 200 renkontoj inter glisiloj de la regulo Life 5766; 250 3D-aj reguloj esploritaj pri glisiloj.
- **La klasika ludo**: B/S-reguloj, RLE, malfaro, elekto, HashLife sur senlima ebeno.
- **Unu kerno**: polvo kaj planedoj ruliĝas en Rust, en la paĝo per WebAssembly kaj en la komandlinio.

## Konstruado

```bash
git clone https://github.com/chiuta/GENEZA
cd GENEZA
make          # la WebAssembly-kerno kaj ambaŭ paĝoj, en dist/
make test     # Rust-testoj, egaleco JavaScript = Rust, la paĝoj en senkapa Chrome
```

Necesas Rust kun la celo `wasm32-unknown-unknown`, Python 3 kaj, por la testoj, Node.js (la plej nova; almenaŭ 24)
kaj Playwright por Python kun Chromium.

## Kion ni trovis survoje

- El 16 200 renkontoj inter du glisiloj de la regulo Life 5766, 5 440 estas kolizioj: 75% neniigas sin reciproke,
  10% lasas unu solan glisilon, kaj neniu donas du.
- El 250 3D-aj reguloj, 21 havas glisilojn; la plej multaj apartenas al la familio kun naskiĝo ĉe ekzakte 4 najbaroj.
- Sur la tonde fluanta krado de la sunsistemo ni trovis neniun glisilon kaj neniun oscilanton.
- La aŭtomata kalibrado plilarĝigis la diversecon de la sistemoj nur modeste: de 6–8 planedoj al 8–13.

## Konataj limoj

- La sono kaj la parolsintezo ne estas kovrataj de testoj; same ne la konduto sur reala telefono.
- La aplikaĵoj, ĉi tiu README, la gvidilo por uzantoj kaj la prezentpaĝo estas en 27 lingvoj; la tradukoj, krom la rumana kaj la angla,
  estas faritaj kun helpo de artefarita inteligento kaj ne reviziitaj de denaskaj parolantoj. En la aplikaĵoj, mesaĝo sen traduko aperas en la angla.
- La sondilo en la sunsistemo sekvas simplajn regulojn; ĝi ne estas glisilo de la aŭtomato.

## Permesilo kaj deveno

Apache-2.0 — vidu [LICENSE](LICENSE) kaj [NOTICE](NOTICE). La clean-room-reguloj kaj ĉio, kio estis konsultita, troviĝas en
[CLEANROOM.md](CLEANROOM.md) (en la rumana). La plena dokumentaro estas en la [rumana README](README.md) kaj en la
[gvidilo por uzantoj](docs/GUIDE.eo.md).

GENEZA estas parto de la familio de aplikaĵoj ĉe [chiuta.ro](https://chiuta.ro).
