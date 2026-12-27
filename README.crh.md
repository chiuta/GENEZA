# GENEZA

**Ayat Oyunından ösken küneş sisteması — internetsiz çalışqan eki programma, tek bir Rust özegi, tecribeler laboratoriyası.**

<!-- langbar -->
[Română](README.md) · [English](README.en.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Magyar](README.hu.md) · [Українська](README.uk.md) · [Romani čhib](README.rmy.md) · [Türkçe](README.tr.md) · Qırımtatarca · [Русский](README.ru.md) · [Српски](README.sr.md) · [Slovenčina](README.sk.md) · [Български](README.bg.md) · [Hrvatski](README.hr.md) · [Ελληνικά](README.el.md) · [ייִדיש](README.yi.md) · [Čeština](README.cs.md) · [Polski](README.pl.md) · [Հայերեն](README.hy.md) · [Русинська](README.rue.md) · [Shqip](README.sq.md) · [Македонски](README.mk.md) · [Esperanto](README.eo.md) · [Latina](README.la.md)
<!-- /langbar -->

Versiya: 0.1.1 · Soñki yañartuv: 2026 s. dekabr 26 · [geneza.chiuta.ro](https://geneza.chiuta.ro/crh/)

GENEZA Conway qaidesinden başlay ve onı üç ölçüge keçire: üceyreler bulutı diskke toplana,
küneşni yandıra, öz planetalarını doğura ve soñunda olarnı ğayıp ete. Er bir planetada başqa bir Ayat Oyunı çalışa.
Bu — sıfırdan yazılğan *clean-room* amelge keçirüvidir ve **fizikiy simulâtsiya degil, timsaliy modeldir**.

- **Life 3D · Küneş sisteması** — [aç](https://geneza.chiuta.ro/app/viata3d.html) · tek bir HTML faylı, internetsiz çalışa
- **Klassik Ayat Oyunı** — [aç](https://geneza.chiuta.ro/app/jocul-vietii.html) · tek bir HTML faylı, internetsiz çalışa
- **Rust emir satırı aletleri**: sistemalar cedveli, 3D planer qıdıruvı, çarpışuvlar atlası, HashLife

Hiç bir şey kendiliginden yañı versiya qıdırmaz. Tek siz istegende: saifelerdeki «Yañı versiyanı teşker» dögmesi (geneza.chiuta.ro ile bağlanır) ya da aletlerniñ `check-update` komandası (api.github.com ile bağlanır); server sizin IP adresiñizni köre.

> Vaziyet: `0.1.1`. Headless Chrome-da avtomatik teşkerile. **Teşkerilmegen:** ses, ikâyeciniñ sesi ve
> kerçek telefondaki davranış.

## Ne yapa

- **Üceyre avtomatından küneş sisteması**: 26 qomşulı qutup ağı, Kepler tezliklerinen aylanğan alqalar, çekim küçü yerine yerli potentsial.
- **Emergent sistemalar**: planetalarnıñ sayısı, yeri ve büyükligi avtomattan çıqa; dev çarpışuvlar, köçüv, quyruqlı yıldızlar, yoldaşlar.
- **Ayat içinde Ayat**: er bir planeta Ayat Oyunını taşıy, onıñ qaidesi planetanıñ sıcaqlıq zonasına bağlı; ayat sathnıñ mürekkepligi tesirinde beş basamaqtan kötelire.
- **Quşaq kerçek mıqyasta**: Kirkwood boşluqları 4:1, 3:1, 5:2, 7:3 ve 2:1 yerlerinde öz-özünden peyda ola, olarnı diñlemek de mümkün.
- **Tekrar oynatıla bilgen kâinat**: `E-4600` er yerde aynı sistemadır; kod seniñ qarışuvlarıñnı da taşıy: metin olaraq, QR kodı olaraq ya da resim içinde gizlengen alda.
- **Keri qaytqan vaqıt**: tam manada keri qaytarıla bilgen avtomat ve bitler bücetinen çalışqan Maxwell cını.
- **Laboratoriya**: künniñ urluğı, «evelâ tahmin et, soñ çalıştır» dersleri, köbelek tesiri, rasathane, sırlı portret ve sırlı kern, portretler divarı.
- **Atlaslar**: Life 5766 qaidesiniñ planerleri arasında 16 200 körüşüv; planer qıdırılğan 250 3D qaide.
- **Klassik oyun**: B/S qaideleri, RLE, keri aluv, saylav, sıñırsız tegizlikte HashLife.
- **Tek özek**: toz ve planetalar Rust-ta çalışa: saifede WebAssembly vastasınen ve emir satırında.

## Quruv

```bash
git clone https://github.com/chiuta/GENEZA
cd GENEZA
make          # WebAssembly özegi ve eki saife, dist/ içinde
make test     # Rust testleri, JavaScript = Rust müsaviyligi, saifeler headless Chrome-da
```

`wasm32-unknown-unknown` maqsadınen Rust, Python 3 ve, testler içün, Node.js (eñ yañı versiya; eñ azdan 24)
em de Chromium ile beraber Python içün Playwright kerek.

## Yol boyunca ne taptıq

- Life 5766 qaidesiniñ eki planeri arasındaki 16 200 körüşüvden 5 440-ı çarpışuvdır: 75%-i yoq ola,
  10%-i tek bir planer qaldıra, iç biri eki planer bermey.
- 250 3D qaideden 21-inde planer bar; çoqusı doğuv tam 4 qomşunen olğan ailege ait.
- Küneş sistemasınıñ qayğan ağında ne planer, ne de ostsillâtor tapmadıq.
- Avtomatik kalibrlev sistemalarnıñ çeşitligini tek biraz kenişletti: 6–8 planetadan 8–13-ke.

## Belli sıñırlar

- Ses ve nutuq sintezi testlernen qaplanmağan; kerçek telefondaki davranış da.
- Programmalar, bu README, qullanıcı qılavuzı ve taqdim saifesi 27 tildedir; rumın ve ingliz tillerinden ğayrı tercimeler
  süniy zekâ yardımınen yapılğan ve ana tili olğan kişiler tarafından közden keçirilmegen. Programmalarda tercimesi olmağan beyanat ingliz tilinde kösterile.
- Küneş sistemasındaki zond sade qaidelerge köre areket ete; o avtomatnıñ planeri degil.

## Litsenziya ve menşe

Apache-2.0 — baqıñız: [LICENSE](LICENSE) ve [NOTICE](NOTICE). Clean-room qaideleri ve qullanılğan er şey
[CLEANROOM.md](CLEANROOM.md) faylındadır (rumın tilinde). Tam vesiqalar [rumın tilindeki README](README.md) ve
[qullanıcı qılavuzında](docs/GUIDE.crh.md) buluna.

GENEZA [chiuta.ro](https://chiuta.ro) saytındaki programmalar ailesiniñ bir qısmıdır.
