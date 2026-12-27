# GENEZA

**Jekh sistemo solaro barjardo anda jekh Khelimos le Trajosko — duj aplikacii kaj phiren bi internetosko, jekh nukleo Rust, jekh laboratoro eksperimentonca.**

<!-- langbar -->
[Română](README.md) · [English](README.en.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Magyar](README.hu.md) · [Українська](README.uk.md) · Romani čhib · [Türkçe](README.tr.md) · [Qırımtatarca](README.crh.md) · [Русский](README.ru.md) · [Српски](README.sr.md) · [Slovenčina](README.sk.md) · [Български](README.bg.md) · [Hrvatski](README.hr.md) · [Ελληνικά](README.el.md) · [ייִדיש](README.yi.md) · [Čeština](README.cs.md) · [Polski](README.pl.md) · [Հայերեն](README.hy.md) · [Русинська](README.rue.md) · [Shqip](README.sq.md) · [Македонски](README.mk.md) · [Esperanto](README.eo.md) · [Latina](README.la.md)
<!-- /langbar -->

Versia: 0.1.1 · Paluno nevjarimos: 26 decembro 2026 · [geneza.chiuta.ro](https://geneza.chiuta.ro/rmy/)

GENEZA teljarel katar e regula le Conwayeski thaj ingerel la ande trin dimensii: jekh noro celulengo kidel pe ande jekh disko,
phabarel jekh kham, bijanel peske planete thaj, ka o agor, xasarel le. Pe sako planeta phirel aver Khelimos le Trajosko.
Si jekh implementacia *clean-room*, ramome katar zero, thaj **jekh simboliko modelo, na jekh simulacia fizikani**.

- **Trajo 3D · O Sistemo Solaro** — [putar](https://geneza.chiuta.ro/app/viata3d.html) · jekh korkorro fajlo HTML, phirel bi internetosko
- **Klasiko Khelimos le Trajosko** — [putar](https://geneza.chiuta.ro/app/jocul-vietii.html) · jekh korkorro fajlo HTML, phirel bi internetosko
- **Instrumenturja Rust ande linia le komandengi**: jekh ginavimos le sistemengo, jekh rodimos planorurjengo 3D, jekh atlaso le koliziengo, HashLife

Khanči či rodel korkoro nevi verzia. Numaj kana tu manges: o butono «Rod nevi verzia» ande patrina (kontaktisarel geneza.chiuta.ro) vaj e komanda `check-update` le instrumentongi (kontaktisarel api.github.com); o serveri dikhel ti IP adresa.

> Stato: `0.1.1`. Kontrolime automatikanes ande jekh Chrome headless (bi ferestrako). **Bi kontrolosko:** o suneto, o glaso le paramičaresko thaj
> sar phirel pe jekh čačo telefono.

## So kerel

- **Jekh sistemo solaro anda jekh automato celularo**: jekh grila polaro 26 pašutnenca, angrustja kaj bolden pe keplerikane sigimatenca, jekh lokalo potencialo ando than la gravitaciako.
- **Emergento sisteme**: o gin, o than thaj o barimos le planetengo aven anda o automato; bare malavimata, migracia, komete, čhona.
- **Trajo ando Trajo**: sako planeta phiravel jekh Khelimos le Trajosko, kasko regula si pala laki termiko zona; o trajo ankljel prin pandž trepte, ingerdo katar e kompleksiteta la sufracaki.
- **E kustik pe čači skala**: le šuše thana Kirkwood sikadon korkorre ka 4:1, 3:1, 5:2, 7:3 thaj 2:1, thaj šaj ašunes le.
- **Jekh universo kaj šaj phiraves les palem**: `E-4600` si sa jekh sistemo sakaj; o kodo phiravel vi tjire paruvimata, sar teksto, sar kodo QR vaj garade ande jekh patreto.
- **Reversibilo vrjama**: jekh automato eksakto reversibilo thaj jekh demono le Maxwellesko jekhe bugetosa bitonca.
- **Jekh laboratoro**: o sumburr le djesesko, lekcii «phen anglal so avela, pala kodo phirav», o efekto le fluturosko, o observatoro, garado portreto thaj garadi karota (proba xanadi anda e sufraca), o zido le portretonca.
- **Atlasurja**: 16.200 arakhadimata maškar planorurja la regulake Life 5766; 250 reguli 3D rodine pala planorurja.
- **O klasiko khelimos**: reguli B/S, RLE, anulimos, selekcia, HashLife pe jekh plano bi agoresko.
- **Jekh nukleo**: o praxo thaj le planete phiren ande Rust, ande patrin prin WebAssembly thaj ande linia le komandengi.

## Vazdimos

```bash
git clone https://github.com/chiuta/GENEZA
cd GENEZA
make          # o nukleo WebAssembly thaj le duj patrja, ande dist/
make test     # testurja Rust, jekhipen JavaScript = Rust, le patrja ande jekh Chrome headless
```

Trubul Rust la cintasa `wasm32-unknown-unknown`, Python 3 thaj, le testonge, Node.js (e maj nevi versia; 24 maj cira)
thaj Playwright anda Python jekhe Chromiumosa.

## So arakhlam po drom

- Anda 16.200 arakhadimata maškar duj planorurja la regulake Life 5766, 5.440 si kolizii: 75% xasaren pe jekh avres,
  10% mekel jekh korkorro planoro, thaj či jekh či del duj.
- Anda 250 reguli 3D, 21 si len planorurja; le maj but si anda e familia kaj e celula bijandol eksakto 4 pašutnenca.
- Pe e grila kaj thavdel le sistemoski solaro či arakhlam či jekh planoro thaj či jekh oscilatoro.
- E automatikani kalibracia buxljardja e varieteta le sistemengi feri cira: katar 6–8 planete ka 8–13.

## Žangle limite

- O suneto thaj e sinteza le glasoski naj učharde testonca; či sar phirel pe jekh čačo telefono.
- Le aplikacii, kadava README, o gido le utilizatoresko thaj e patrin la prezentaciaki si ande 27 čhiba; le amboldimata, avri katar e rumunikani thaj e anglikani,
  si kerde le IA-ke ažutimasa thaj naj dikhle katar manuša kaj den duma kodola čhiba katar o kher. Ande le aplikacii, jekh mesažo bi amboldimasko sikadol ande anglikani čhib.
- E sonda anda o sistemo solaro žal pala prosti reguli; naj jekh planoro le automatosko.

## Licenca thaj katar avel

Apache-2.0 — dikh [LICENSE](LICENSE) thaj [NOTICE](NOTICE). Le reguli clean-room thaj sa so sas dikhlo si ande
[CLEANROOM.md](CLEANROOM.md) (ande rumunikani čhib). E intrego dokumentacia si ando [README rumunikano](README.md) thaj ando
[gido le utilizatoresko](docs/GUIDE.rmy.md).

GENEZA si kotor anda e familia le aplikaciengi katar [chiuta.ro](https://chiuta.ro).
