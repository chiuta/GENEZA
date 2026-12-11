# GENEZA — podręcznik użytkownika

[Română](GHID.md) · [English](GUIDE.en.md)

Wersja: 0.1.0 · Ostatnia aktualizacja: 11 grudnia 2026

## W skrócie

GENEZA ma dwie strony. Obie działają bez internetu: możesz je zapisać i otworzyć z dysku.

- **Życie 3D** pokazuje układ słoneczny jako automat komórkowy. To nie fizyka: to model symboliczny.
- **Gra w życie** to klasyczny automat Conwaya na płaskiej siatce.

Język wybiera się z listy u góry strony.

## Życie 3D

### Pierwsze kroki

1. Pozwól działać scenie “Nasz układ” albo przeskocz do epoki z rzędu pod sceną.
2. Przeciągnij scenę, aby ją obrócić. Kółko myszy albo suwak “Powiększenie” ją przybliża.
3. Dotknij planety: zobaczysz jej powierzchnię, niebo i rdzeń wiertniczy.
4. “Układ emergentny” + “Nowe ziarno” daje za każdym razem inny układ.

### Sceny

| Scena | Co widzisz |
|---|---|
| Nasz układ | osiem planet, ustawionych na swoich miejscach; pył, Słońce i pas wynikają z automatu |
| Układ emergentny | planety pojawiają się same; każde ziarno daje inny układ |
| Czas odwracalny | obłok, który można puścić wstecz aż do stanu początkowego |
| Rozszerzająca się przestrzeń | siatka rozciąga się, aż wszechświat zamrze |
| Szybowiec 3D | prawdziwe szybowce automatu 3D na siatce sześciennej |

### Epoki

Mgławica → dysk → Słońce się zapala → układ stabilny → czerwony olbrzym → biały karzeł. Epoki nie nadchodzą
w ustalonych pokoleniach: Słońce zapala się, gdy zbierze dość masy, a układ staje się stabilny, gdy dysk się oczyści.

### Planety i życie

- Reguła powierzchni zależy od strefy: gorąca, umiarkowana (reguła Conwaya) albo zamarznięta.
- Na planetach umiarkowanych życie wspina się po etapach: Komórka, Stworzenie, Plemię, Cywilizacja, Kosmos.
- Wspina się najszybciej, gdy na powierzchni są wzory, które **trwają i poruszają się**. Zamarła powierzchnia prawie się nie wspina;
  chaotyczna też nie. Liczba “złożoność” pod globem pokazuje, gdzie jesteś (najlepiej około 0,25).
- Rysuj na mapie planety albo wklej wzór RLE. “Przepowiednia” powie ci, jaki będzie los wzoru.

### Kod wszechświata

`E-4600` oznacza scenę emergentną, ziarno 4600. `-T` włącza czas relatywistyczny, `-V` różnorodność kalibrowaną,
`-P3` wybiera trzecią planetę. Ten sam kod daje ten sam wszechświat na każdym urządzeniu. “Wszechświat do odtworzenia” dodaje twoje
ingerencje; “Portret” ukrywa je w obrazie.

### Laboratorium

| Eksperyment | Co robisz |
|---|---|
| Ziarno dnia | ten sam wszechświat dla wszystkich; celem jest etap Kosmos w jak najmniejszej liczbie pokoleń; wynik sprawdza się przez ponowne odtworzenie |
| Przewidź, potem uruchom | sześć pytań; najpierw odpowiadasz, potem automat sprawdza |
| Efekt motyla | ten sam wszechświat dwa razy, ze zmienioną jedną komórką |
| Obserwatorium | ukryty układ; policz planety z krzywej blasku i znajdź okres, składając ją |
| Tajemniczy portret i rdzeń | odczytaj historię układu albo planety z jednego obrazu |
| Demon, którym kierujesz | w scenie “Czas odwracalny” przenosisz komórki w ramach budżetu 600 bitów |
| Ściana portretów | wiele układów obok siebie; dotknij jednego, aby go odwiedzić |
| Atlas zderzeń | wybierz reakcję między dwoma szybowcami i obejrzyj ją |
| Atlas reguł | dotknij reguły 3D, aby zobaczyć jej szybowiec |

### Dźwięk i głos

“Dźwięk” zamienia narodziny i orbity w nuty. “Posłuchaj pasa” odgrywa pierścienie pasa. “Narrator” czyta zdarzenia
na głos głosem przeglądarki. Niczego z tego nikt jeszcze nie sprawdził ze słuchu.

## Klasyczna Gra w życie

- Przeciągaj po siatce, aby rysować lub usuwać komórki; “Odtwarzaj” uruchamia, “Krok” przesuwa o jedno pokolenie, “Wstecz” cofa.
- “Reguła” przyjmuje dowolną regułę w notacji B/S (na przykład `B36/S23`).
- “Importuj RLE” i “Eksportuj RLE” wymieniają wzory z innymi programami.
- “Skok na nieograniczonej płaszczyźnie” używa HashLife: milion pokoleń w jednej chwili, bez krawędzi siatki.

## Częste pytania

**Dlaczego mój układ ma inną liczbę planet, niż podaje spis?** Spis liczy na początku
fazy stabilnej; potem planety mogą zostać pochłonięte.

**Dlaczego nie pojawia się żadna cywilizacja?** Życie potrzebuje planety w ekosferze i aktywnej powierzchni. Narysuj
na niej kilka szybowców.

**Czy działa na telefonie?** Strona mieści się na wąskich ekranach, ale nie była sprawdzana na prawdziwym telefonie.
