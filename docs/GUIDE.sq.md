# GENEZA — udhëzuesi i përdoruesit

[Română](GHID.md) · [English](GUIDE.en.md)

Versioni: 0.1.0 · Përditësimi i fundit: 11 dhjetor 2026

## Shkurt

GENEZA ka dy faqe. Të dyja punojnë pa internet: mund t'i ruash dhe t'i hapësh nga disku.

- **Life 3D** tregon një sistem diellor si automat qelizor. Nuk është fizikë: është një model simbolik.
- **Loja e Jetës** është automati klasik i Conway-t, në një rrjetë të sheshtë.

Gjuha zgjidhet nga lista në krye të faqes.

## Life 3D

### Hapat e parë

1. Lëre skenën “Sistemi ynë” të ecë, ose kalo te një epokë nga rreshti nën skenë.
2. Tërhiqe skenën për ta rrotulluar. Rrota e miut ose rrëshqitësi “Zmadhimi” e afron.
3. Prek një planet: sheh sipërfaqen, qiellin dhe karotën e tij.
4. “Sistem emergjent” + “Farë e re” të jep çdo herë një sistem tjetër.

### Skenat

| Skena | Çfarë sheh |
|---|---|
| Sistemi ynë | tetë planetët, të vënë në vendet e tyre; pluhuri, Dielli dhe brezi dalin nga automati |
| Sistem emergjent | planetët shfaqen vetë; çdo farë jep një sistem tjetër |
| Kohë e kthyeshme | një re që mund të kthehet mbrapsht deri te gjendja fillestare |
| Hapësirë në zgjerim | rrjeta tendoset derisa universi ngrin |
| Planer 3D | planerë të vërtetë të një automati 3D në një rrjetë kubike |

### Epokat

Mjegullnajë → disk → Dielli ndizet → sistem i qëndrueshëm → gjigant i kuq → xhuxh i bardhë. Epokat nuk vijnë në gjenerata të caktuara:
Dielli ndizet kur ka mbledhur mjaft masë, dhe sistemi bëhet i qëndrueshëm kur disku është pastruar.

### Planetët dhe jeta

- Rregulli i sipërfaqes varet nga zona: e nxehtë, e butë (rregulli i Conway-t) ose e ngrirë.
- Në planetët e butë jeta ngjitet nëpër faza: Qelizë, Krijesë, Fis, Qytetërim, Hapësirë.
- Ngjitet më shpejt kur sipërfaqja mban modele që **mbijetojnë dhe lëvizin**. Një sipërfaqe e ngrirë mezi ngjitet;
  po ashtu edhe një kaotike. Shifra “kompleksiteti” nën glob tregon ku je (rreth 0,25 është më e mira).
- Vizato në hartën e planetit ose ngjit një model RLE. “Profecia” të tregon fatin e modelit.

### Kodi i universit

`E-4600` do të thotë skena emergjente, fara 4600. `-T` ndez kohën relativiste, `-V` larminë e kalibruar,
`-P3` zgjedh planetin e tretë. I njëjti kod jep të njëjtin univers në çdo pajisje. “Univers i riluajtshëm” shton
ndërhyrjet e tua; “Portreti” i fsheh ato brenda një imazhi.

### Laboratori

| Eksperimenti | Çfarë bën |
|---|---|
| Fara e ditës | i njëjti univers për të gjithë; synimi është faza Hapësirë në sa më pak gjenerata; rezultati verifikohet duke e riluajtur |
| Parashiko, pastaj ekzekuto | gjashtë pyetje; përgjigjesh ti i pari, pastaj automati kontrollon |
| Efekti flutur | i njëjti univers dy herë, me një qelizë të vetme të ndryshuar |
| Observatori | një sistem i fshehur; numëro planetët nga lakorja e dritës dhe gjej një periodë duke e palosur |
| Portret dhe karotë misterioze | lexo historinë e një sistemi ose të një planeti nga një imazh i vetëm |
| Demoni që e drejton ti | te “Kohë e kthyeshme”, lëviz qeliza me një buxhet prej 600 bitësh |
| Muri i portreteve | shumë sisteme krah për krah; prek njërin për ta vizituar |
| Atlasi i përplasjeve | zgjidh një reaksion mes dy planerëve dhe shihe |
| Atlasi i rregullave | prek një rregull 3D për të parë planerin e tij |

### Tingulli dhe zëri

“Tingulli” i kthen lindjet dhe orbitat në nota. “Dëgjo brezin” luan unazat e brezit. “Rrëfyesi” i lexon ngjarjet
me zë, me zërin e shfletuesit. Asnjëra prej tyre nuk është kontrolluar ende me vesh.

## Loja e Jetës klasike

- Tërhiq mbi rrjetë për të vizatuar ose fshirë qeliza; “Luaj” e ekzekuton, “Hap” përparon një gjeneratë, “Mbrapa” e zhbën.
- “Rregulli” pranon çdo rregull në shënimin B/S (për shembull `B36/S23`).
- “Importo RLE” dhe “Eksporto RLE” shkëmbejnë modele me programe të tjera.
- “Kërce në një rrafsh të pakufizuar” përdor HashLife: një milion gjenerata në çast, pa skajet e rrjetës.

## Pyetje të shpeshta

**Pse sistemi im ka numër tjetër planetësh nga ai që thotë regjistrimi?** Regjistrimi numëron në fillim të
fazës së qëndrueshme; pas kësaj planetët mund të përpihen.

**Pse nuk shfaqet asnjë qytetërim?** Jeta kërkon një planet në zonën e banueshme dhe një sipërfaqe aktive. Vizato disa
planerë mbi të.

**A punon në telefon?** Faqja u përshtatet ekraneve të ngushta, por nuk është provuar në një telefon të vërtetë.
