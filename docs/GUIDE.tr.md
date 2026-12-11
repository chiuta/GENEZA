# GENEZA — kullanım kılavuzu

[Română](GHID.md) · [English](GUIDE.en.md)

Sürüm: 0.1.0 · Son güncelleme: 11 Aralık 2026

## Kısaca

GENEZA iki sayfadan oluşur. İkisi de çevrimdışı çalışır: onları kaydedip diskten açabilirsin.

- **Life 3D**, bir güneş sistemini hücresel otomat olarak gösterir. Fizik değildir: simgesel bir modeldir.
- **Hayat Oyunu**, Conway'in düz bir ızgara üzerindeki klasik otomatıdır.

Dil, sayfanın üstündeki listeden seçilir.

## Life 3D

### İlk adımlar

1. “Sistemimiz” sahnesini çalışmaya bırak ya da sahnenin altındaki sıradan bir çağa atla.
2. Döndürmek için sahneyi sürükle. Fare tekerleği ya da “Yakınlaştırma” sürgüsü onu yaklaştırır.
3. Bir gezegene dokun: yüzeyini, gökyüzünü ve karotunu görürsün.
4. “Beliren sistem” + “Yeni tohum” her seferinde başka bir sistem verir.

### Sahneler

| Sahne | Ne görürsün |
|---|---|
| Sistemimiz | yerlerine konmuş sekiz gezegen; toz, Güneş ve kuşak otomattan çıkar |
| Beliren sistem | gezegenler kendiliğinden ortaya çıkar; her tohum başka bir sistem verir |
| Tersinir zaman | başlangıç durumuna kadar geriye çalıştırılabilen bir bulut |
| Genişleyen uzay | ızgara, evren donana kadar genleşir |
| 3B planör | kübik bir ızgaradaki 3B otomatın gerçek planörleri |

### Çağlar

Bulutsu → disk → Güneş tutuşur → kararlı sistem → kırmızı dev → beyaz cüce. Çağlar sabit nesillerde gelmez:
Güneş yeterli kütleyi toplayınca tutuşur, disk temizlenince de sistem kararlı olur.

### Gezegenler ve yaşam

- Yüzeydeki kural bölgeye bağlıdır: sıcak, ılıman (Conway kuralı) ya da donmuş.
- Ilıman gezegenlerde yaşam aşama aşama tırmanır: Hücre, Canlı, Kabile, Uygarlık, Uzay.
- En hızlı, yüzeyde **kalıcı ve hareketli** desenler olduğunda tırmanır. Donmuş bir yüzey pek tırmanmaz;
  kaotik bir yüzey de öyle. Kürenin altındaki “karmaşıklık” değeri nerede olduğunu gösterir (en iyisi 0,25 dolayıdır).
- Gezegenin haritasına çiz ya da bir RLE deseni yapıştır. “Kehanet” desenin akıbetini söyler.

### Evren kodu

`E-4600`, beliren sahne ve 4600 tohumu demektir. `-T` göreli zamanı, `-V` kalibre edilmiş çeşitliliği açar,
`-P3` üçüncü gezegeni seçer. Aynı kod her cihazda aynı evreni verir. “Yeniden oynatılabilir evren” senin
müdahalelerini ekler; “Evrenin portresi” onları bir görüntünün içine gizler.

### Laboratuvar

| Deney | Ne yaparsın |
|---|---|
| Günün tohumu | herkes için aynı evren; hedef, olabildiğince az nesilde Uzay aşamasıdır; puan yeniden çalıştırılarak doğrulanır |
| Önce tahmin et, sonra çalıştır | altı soru; önce sen yanıtlarsın, sonra otomat denetler |
| Kelebek etkisi | tek bir hücresi değiştirilmiş aynı evren, iki kez |
| Gözlemevi | gizli bir sistem; ışık eğrisinden gezegenleri say ve eğriyi katlayarak bir dönem bul |
| Gizemli portre ve gizemli karot | bir sistemin ya da bir gezegenin geçmişini tek bir görüntüden oku |
| Senin yönettiğin cin | “Tersinir zaman” sahnesinde hücreleri 600 bitlik bir bütçeyle taşı |
| Portreler duvarı | yan yana birçok sistem; ziyaret etmek için birine dokun |
| Çarpışma atlası | iki planör arasında bir tepkime seç ve izle |
| Planörlü kurallar atlası | planörünü görmek için bir 3B kurala dokun |

### Ses ve anlatıcı

“Ses”, doğumları ve yörüngeleri notalara çevirir. “Kuşağı dinle”, kuşağın halkalarını çalar. “Anlatıcı”, olayları
tarayıcının sesiyle yüksek sesle okur. Bunların hiçbiri henüz kulakla denetlenmedi.

## Klasik Hayat Oyunu

- Hücre çizmek ya da silmek için ızgarada sürükle; “Oynat” çalıştırır, “Adım” bir nesil ilerletir, “Geri” geri alır.
- “Kural”, B/S gösterimiyle herhangi bir kuralı kabul eder (örneğin `B36/S23`).
- “RLE içe aktar” ve “RLE dışa aktar”, başka programlarla desen alışverişi yapar.
- “Sınırsız düzlemde sıçra” HashLife kullanır: ızgaranın kenarları olmadan, bir anda bir milyon nesil.

## Sık sorulan sorular

**Sistemimdeki gezegen sayısı neden sayımın söylediğinden farklı?** Sayım, kararlı evrenin başında yapılır;
ondan sonra gezegenler yutulabilir.

**Neden hiç uygarlık ortaya çıkmıyor?** Yaşam için yaşanabilir bölgede bir gezegen ve etkin bir yüzey gerekir. Üzerine
birkaç planör çiz.

**Telefonda çalışır mı?** Sayfa dar ekranlara uyar, ama gerçek bir telefonda denenmedi.
