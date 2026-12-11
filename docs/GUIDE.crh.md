# GENEZA — qullanıcı qılavuzı

[Română](GHID.md) · [English](GUIDE.en.md)

Versiya: 0.1.0 · Soñki yañartuv: 2026 s. dekabr 11

## Qısqaca

GENEZA eki saifeden ibaret. Ekisi de internetsiz çalışa: olarnı saqlap, diskten açıp olasıñ.

- **Life 3D** küneş sistemasını üceyre avtomatı olaraq köstere. Bu fizika degil: bu timsaliy modeldir.
- **Ayat Oyunı** — Conway-niñ klassik avtomatı, tegiz ağ üstünde.

Til saifeniñ yuqarısındaki cedvelden saylana.

## Life 3D

### İlk adımlar

1. “Bizim sistemamız” sanasını çalışmağa qaldır ya da sana astındaki sıradan bir çağğa keç.
2. Aylandırmaq içün sananı tart. Sıçan çarhı ya da “Yaqınlaştıruv” sürgüsi onı yaqınlaştıra.
3. Planetağa bas: onıñ sathını, kökini ve kernini köresiñ.
4. “Emergent sistema” + “Yañı urluq” er sefer başqa bir sistema bere.

### Sanalar

| Sana | Ne köresiñ |
|---|---|
| Bizim sistemamız | öz yerlerine qoyulğan sekiz planeta; toz, Küneş ve quşaq avtomattan çıqa |
| Emergent sistema | planetalar öz-özünden peyda ola; er bir urluq başqa sistema bere |
| Keri qaytqan vaqıt | başlanğıç vaziyetine qadar keri çalıştırıla bilgen bulut |
| Kenişlegen feza | ağ kâinat buzlağance kenişley |
| 3D planer | kub ağındaki 3D avtomatnıñ kerçek planerleri |

### Çağlar

Dumanlıq → disk → Küneş yana → turğun sistema → qırmızı dev → beyaz cüce. Çağlar belli nesillerde kelmey:
Küneş yeterli kütle toplağan soñ yana, disk temizlengen soñ ise sistema turğun ola.

### Planetalar ve ayat

- Sathtaki qaide zonağa bağlı: sıcaq, mulâyim (Conway qaidesi) ya da buzlağan.
- Mulâyim planetalarda ayat basamaq-basamaq kötelire: Üceyre, Mahlüq, Qabile, Medeniyet, Feza.
- O eñ tez sathta **dayanğan ve areket etken** nağışlar olğanda kötelire. Buzlağan sath aman-aman kötelirmey;
  haotik sath da. Kürre astındaki “mürekkeplik” raqamı qayda olğanıñnı köstere (eñ yahşısı — 0,25 civarında).
- Planetanıñ haritasında sız ya da RLE nağışını yapıştır. “Kehanet” nağışnıñ taqdirini ayta.

### Kâinat kodı

`E-4600` — emergent sana, 4600 urluğı demektir. `-T` relâtivistik vaqıtnı, `-V` kalibrlengen çeşitlikni aça,
`-P3` üçünci planetanı saylay. Aynı kod er angi cihazda aynı kâinatnı bere. “Tekrar oynatıla bilgen kâinat” seniñ
qarışuvlarıñnı qoşa; “Kâinatnıñ portreti” olarnı resim içinde gizley.

### Laboratoriya

| Tecribe | Ne yapasıñ |
|---|---|
| Künniñ urluğı | er kes içün aynı kâinat; maqsat — mümkün qadar az nesilde Feza basamağı; esap tekrar çalıştırıp teşkerile |
| Evelâ tahmin et, soñ çalıştır | altı sual; evelâ sen cevap beresiñ, soñ avtomat teşkere |
| Köbelek tesiri | aynı kâinat eki kere, tek bir üceyresi deñiştirilgen |
| Rasathane | gizli sistema; yarıq egrisinden planetalarnı say ve egrini qatlap devirni tap |
| Sırlı portret ve sırlı kern | sistemanıñ ya da planetanıñ tarihını tek bir resimden oqu |
| Sen idare etken cın | “Keri qaytqan vaqıt” sanasında üceyrelerni 600 bitlik bücetnen köçür |
| Portretler divarı | yan-yanaşa çoq sistema; ziyaret etmek içün birine bas |
| Çarpışuvlar atlası | eki planer arasındaki reaktsiyanı sayla ve seyir et |
| Planerli qaideler atlası | planerini körmek içün 3D qaidege bas |

### Ses ve ikâyeci

“Ses” doğuvlarnı ve orbitalarnı notalarğa çevire. “Quşaqnı diñle” quşaqnıñ alqalarını çala. “İkâyeci” vaqialarnı
brauzerniñ sesinen oquy. Bularnıñ iç biri daa qulaqnen teşkerilmegen.

## Klassik Ayat Oyunı

- Üceyrelerni sızmaq ya da silmek içün ağ üstünde tart; “Oynat” çalıştıra, “Adım” bir nesil ilerlete, “Keri” keri ala.
- “Qaide” B/S yazuvınen er angi qaideni qabul ete (meselâ `B36/S23`).
- “RLE import” ve “RLE eksport” başqa programmalarnen nağış almaştıra.
- “Sıñırsız tegizlikte sekir” HashLife qullana: bir anda bir million nesil, ağnıñ kenarları olmadan.

## Sıq berilgen sualler

**Ne içün sistemamdaki planetalar sayısı cedvel aytqanından farqlı?** Cedvel turğun devirniñ başında saya;
ondan soñ planetalar yutulıp ola.

**Ne içün iç bir medeniyet peyda olmay?** Ayat içün yaşamağa yararlı zonada planeta ve faal sath kerek. Onıñ üstünde
bir qaç planer sız.

**Telefonda çalışamı?** Saife tar ekranlarğa uyğun, amma kerçek telefonda sınalmağan.
