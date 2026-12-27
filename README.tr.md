# GENEZA

**Bir Hayat Oyunu'ndan büyüyen güneş sistemi — çevrimdışı çalışan iki uygulama, tek bir Rust çekirdeği, bir deney laboratuvarı.**

<!-- langbar -->
[Română](README.md) · [English](README.en.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Magyar](README.hu.md) · [Українська](README.uk.md) · [Romani čhib](README.rmy.md) · Türkçe · [Qırımtatarca](README.crh.md) · [Русский](README.ru.md) · [Српски](README.sr.md) · [Slovenčina](README.sk.md) · [Български](README.bg.md) · [Hrvatski](README.hr.md) · [Ελληνικά](README.el.md) · [ייִדיש](README.yi.md) · [Čeština](README.cs.md) · [Polski](README.pl.md) · [Հայերեն](README.hy.md) · [Русинська](README.rue.md) · [Shqip](README.sq.md) · [Македонски](README.mk.md) · [Esperanto](README.eo.md) · [Latina](README.la.md)
<!-- /langbar -->

Sürüm: 0.1.1 · Son güncelleme: 26 Aralık 2026 · [geneza.chiuta.ro](https://geneza.chiuta.ro/tr/)

GENEZA, Conway'in kuralından yola çıkar ve onu üç boyuta taşır: bir hücre bulutu toplanıp diske dönüşür,
bir güneş yakar, gezegenlerini doğurur ve sonunda onları yitirir. Her gezegende başka bir Hayat Oyunu çalışır.
Sıfırdan yazılmış bir *clean-room* (temiz oda) uygulamasıdır ve **fizik simülasyonu değil, simgesel bir modeldir**.

- **Life 3D · Güneş Sistemi** — [aç](https://geneza.chiuta.ro/app/viata3d.html) · tek bir HTML dosyası, çevrimdışı çalışır
- **Klasik Hayat Oyunu** — [aç](https://geneza.chiuta.ro/app/jocul-vietii.html) · tek bir HTML dosyası, çevrimdışı çalışır
- **Rust komut satırı araçları**: sistem sayımı, 3B planör araması, çarpışma atlası, HashLife

Hiçbir şey kendiliğinden yeni sürüm aramaz. Yalnızca siz isteyince: sayfalardaki «Yeni sürüm ara» düğmesi (geneza.chiuta.ro ile bağlantı kurar) ya da araçların `check-update` komutu (api.github.com ile bağlantı kurar); bağlanılan sunucu IP adresinizi görür.

> Durum: `0.1.1`. Başsız (headless) bir Chrome'da otomatik olarak denetlendi. **Doğrulanmadı:** ses, anlatıcının sesi ve
> gerçek bir telefondaki davranış.

## Ne yapar

- **Hücresel otomattan bir güneş sistemi**: 26 komşulu kutupsal bir ızgara, Kepler hızlarıyla dönen halkalar, kütleçekim yerine yerel bir potansiyel.
- **Beliren sistemler**: gezegenlerin sayısı, yeri ve büyüklüğü otomattan çıkar; dev çarpışmalar, göç, kuyruklu yıldızlar, uydular.
- **Hayat içinde Hayat**: her gezegen, kuralı ısıl bölgesine bağlı bir Hayat Oyunu taşır; yaşam, yüzeyin karmaşıklığının itmesiyle beş aşamadan geçerek tırmanır.
- **Gerçek ölçekte kuşak**: Kirkwood boşlukları 4:1, 3:1, 5:2, 7:3 ve 2:1'de kendiliğinden ortaya çıkar ve dinlenebilir.
- **Yeniden oynatılabilir bir evren**: `E-4600` her yerde aynı sistemdir; kod, müdahalelerini de taşır: metin olarak, QR kodu olarak ya da bir görüntüye gizlenmiş hâlde.
- **Tersinir zaman**: tam olarak tersinir bir otomat ve bit bütçesiyle çalışan bir Maxwell cini.
- **Bir laboratuvar**: günün tohumu, önce-tahmin-et-sonra-çalıştır dersleri, kelebek etkisi, gözlemevi, gizemli portre ve karot, portreler duvarı.
- **Atlaslar**: Life 5766 kuralının planörleri arasında 16.200 karşılaşma; planör aranan 250 3B kural.
- **Klasik oyun**: B/S kuralları, RLE, geri alma, seçim, sınırsız bir düzlemde HashLife.
- **Tek çekirdek**: toz ve gezegenler Rust'ta çalışır; sayfada WebAssembly ile, ayrıca komut satırında.

## Derleme

```bash
git clone https://github.com/chiuta/GENEZA
cd GENEZA
make          # WebAssembly çekirdeği ve iki sayfa, dist/ içinde
make test     # Rust testleri, JavaScript = Rust eşitliği, sayfalar başsız bir Chrome'da
```

`wasm32-unknown-unknown` hedefiyle Rust, Python 3 ve testler için Node.js (en güncel sürüm; en az 24)
ile bir Chromium'la birlikte Python için Playwright gerekir.

## Yol boyunca bulduklarımız

- Life 5766 kuralının iki planörü arasındaki 16.200 karşılaşmanın 5.440'ı çarpışmadır: %75'i yok olur,
  %10'u tek bir planör bırakır, hiçbiri iki planör vermez.
- 250 3B kuraldan 21'inde planör var; çoğu, doğumun tam 4 komşuyla gerçekleştiği aileye ait.
- Güneş sisteminin kayan (kesmeli) ızgarasında ne planör ne de osilatör bulduk.
- Otomatik kalibrasyon, sistemlerin çeşitliliğini ancak sınırlı ölçüde artırdı: 6–8 gezegenden 8–13'e.

## Bilinen sınırlar

- Ses ve konuşma sentezi testlerin kapsamında değildir; gerçek bir telefondaki davranış da öyle.
- Uygulamalar, bu README, kullanım kılavuzu ve tanıtım sayfası 27 dildedir; Rumence ve İngilizce dışındaki çeviriler
  yapay zekâ desteklidir ve ana dili konuşurları tarafından gözden geçirilmemiştir. Uygulamalarda çevirisi olmayan bir ileti İngilizce gösterilir.
- Güneş sistemindeki sonda basit kurallara uyar; otomatın bir planörü değildir.

## Lisans ve köken

Apache-2.0 — bkz. [LICENSE](LICENSE) ve [NOTICE](NOTICE). Clean-room kuralları ve başvurulan her şey
[CLEANROOM.md](CLEANROOM.md) dosyasındadır (Rumence). Belgelerin tamamı [Rumence README](README.md) ile
[kullanım kılavuzunda](docs/GUIDE.tr.md) bulunur.

GENEZA, [chiuta.ro](https://chiuta.ro) adresindeki uygulama ailesinin bir parçasıdır.
