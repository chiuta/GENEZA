# GENEZA — felhasználói útmutató

[Română](GHID.md) · [English](GUIDE.en.md)

Verzió: 0.1.0 · Utolsó frissítés: 2026. december 11.

## Röviden

A GENEZA két oldalból áll. Mindkettő működik internet nélkül: elmentheted őket, és megnyithatod a lemezről.

- Az **Élet 3D** egy naprendszert mutat sejtautomataként. Ez nem fizika: jelképes modell.
- Az **Életjáték** Conway klasszikus automatája, sík rácson.

A nyelvet az oldal tetején lévő listából lehet kiválasztani.

## Élet 3D

### Első lépések

1. Hagyd futni a “Mi rendszerünk” jelenetet, vagy ugorj egy korszakra a jelenet alatti sorból.
2. Húzd a jelenetet a forgatáshoz. Az egérgörgő vagy a “Nagyítás” csúszka közelebb hozza.
3. Koppints egy bolygóra: látod a felszínét, az égboltját és a fúrómagját.
4. Az “Emergens rendszer” + “Új mag” minden alkalommal más rendszert ad.

### A jelenetek

| Jelenet | Amit látsz |
|---|---|
| Mi rendszerünk | a nyolc bolygó, a helyére téve; a por, a Nap és az öv az automatából adódik |
| Emergens rendszer | a bolygók maguktól jelennek meg; minden mag más rendszert ad |
| Megfordítható idő | egy felhő, amely visszafelé is lefuttatható a kezdeti állapotáig |
| Táguló tér | a rács addig tágul, amíg az univerzum meg nem fagy |
| 3D sikló | egy 3D automata valódi siklói köbös rácson |

### A korszakok

Köd → korong → a Nap kigyullad → stabil rendszer → vörös óriás → fehér törpe. A korszakok nem rögzített generációknál érkeznek:
a Nap akkor gyullad ki, amikor elég tömeget gyűjtött, a rendszer pedig akkor válik stabillá, amikor a korong kitisztult.

### Bolygók és élet

- A felszín szabálya a zónától függ: forró, mérsékelt (Conway szabálya) vagy fagyott.
- A mérsékelt bolygókon az élet szinteken át emelkedik: Sejt, Élőlény, Törzs, Civilizáció, Űr.
- Akkor emelkedik a leggyorsabban, ha a felszínen olyan minták vannak, amelyek **megmaradnak és mozognak**. A megfagyott felszín
  alig emelkedik; a kaotikus szintén. A gömb alatti “összetettség” érték mutatja, hol tartasz (a 0,25 körüli a legjobb).
- Rajzolj a bolygó térképére, vagy illessz be egy RLE-mintát. A “Jóslat” megmondja a minta sorsát.

### Az univerzum kódja

Az `E-4600` az emergens jelenetet jelenti, 4600-as maggal. A `-T` bekapcsolja a relativisztikus időt, a `-V` a kalibrált
változatosságot, a `-P3` a harmadik bolygót választja ki. Ugyanaz a kód bármely eszközön ugyanazt az univerzumot adja.
A “Visszajátszható univerzum” hozzáteszi a beavatkozásaidat; a “Portré” egy képbe rejti őket.

### A laboratórium

| Kísérlet | Amit csinálsz |
|---|---|
| Napi mag | ugyanaz az univerzum mindenkinek; a cél az Űr szint minél kevesebb generáció alatt; a pontszámot visszajátszás ellenőrzi |
| Jósolj, aztán futtasd | hat kérdés; előbb te válaszolsz, aztán az automata ellenőriz |
| A pillangóhatás | ugyanaz az univerzum kétszer, egyetlen megváltoztatott sejttel |
| Az obszervatórium | egy rejtett rendszer; számold meg a bolygókat a fénygörbéből, és keress periódust a görbe összehajtásával |
| Rejtélyes portré és fúrómag | olvasd ki egy rendszer vagy egy bolygó történetét egyetlen képből |
| A démon, amelyet te irányítasz | a “Megfordítható idő” jelenetben mozgass sejteket 600 bites keretből |
| A portréfal | sok rendszer egymás mellett; koppints az egyikre, hogy meglátogasd |
| Az ütközési atlasz | válassz egy reakciót két sikló között, és nézd meg |
| A szabályok atlasza | koppints egy 3D szabályra, hogy lásd a siklóját |

### Hang és beszéd

A “Hang” hangjegyekké alakítja a születéseket és a keringést. “Az öv meghallgatása” megszólaltatja az öv gyűrűit. A “Narrátor”
a böngésző hangján felolvassa az eseményeket. Ezek egyikét sem ellenőrizte még senki hallás után.

## Klasszikus Életjáték

- Húzd az egeret a rácson, hogy sejteket rajzolj vagy törölj; a “Lejátszás” futtat, a “Lépés” egy generációt lép előre, a “Vissza” visszavon.
- A “Szabály” bármilyen B/S jelölésű szabályt elfogad (például `B36/S23`).
- Az “RLE importálása” és az “RLE exportálása” más programokkal cserél mintákat.
- Az “Ugrás határtalan síkon” a HashLife-ot használja: egymillió generáció egy pillanat alatt, a rács szélei nélkül.

## Gyakori kérdések

**Miért más a rendszerem bolygóinak száma, mint amit az összeírás mond?** Az összeírás a stabil szakasz elején számol;
utána a Nap elnyelhet bolygókat.

**Miért nem jelenik meg civilizáció?** Az élethez egy bolygó kell a lakható zónában, és aktív felszín. Rajzolj rá néhány
siklót.

**Működik telefonon?** Az oldal alkalmazkodik a keskeny képernyőkhöz, de valódi telefonon még nem próbáltuk ki.
