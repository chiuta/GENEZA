# GENEZA

**Układ słoneczny wyrosły z Gry w życie — dwie aplikacje działające bez internetu, jedno jądro w języku Rust, laboratorium eksperymentów.**

<!-- langbar -->
[Română](README.md) · [English](README.en.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Magyar](README.hu.md) · [Українська](README.uk.md) · [Romani čhib](README.rmy.md) · [Türkçe](README.tr.md) · [Qırımtatarca](README.crh.md) · [Русский](README.ru.md) · [Српски](README.sr.md) · [Slovenčina](README.sk.md) · [Български](README.bg.md) · [Hrvatski](README.hr.md) · [Ελληνικά](README.el.md) · [ייִדיש](README.yi.md) · [Čeština](README.cs.md) · Polski · [Հայերեն](README.hy.md) · [Русинська](README.rue.md) · [Shqip](README.sq.md) · [Македонски](README.mk.md) · [Esperanto](README.eo.md) · [Latina](README.la.md)
<!-- /langbar -->

Wersja: 0.1.1 · Ostatnia aktualizacja: 26 grudnia 2026 · [geneza.chiuta.ro](https://geneza.chiuta.ro/pl/)

GENEZA wychodzi od reguły Conwaya i przenosi ją w trzy wymiary: obłok komórek skupia się w dysk,
zapala słońce, rodzi swoje planety, a na końcu je traci. Na każdej planecie działa kolejna Gra w życie.
To implementacja *clean-room*, napisana od zera, oraz **model symboliczny, a nie symulacja fizyczna**.

- **Życie 3D · Układ Słoneczny** — [otwórz](https://geneza.chiuta.ro/app/viata3d.html) · jeden plik HTML, działa bez internetu
- **Klasyczna Gra w życie** — [otwórz](https://geneza.chiuta.ro/app/jocul-vietii.html) · jeden plik HTML, działa bez internetu
- **Narzędzia wiersza poleceń w języku Rust**: spis układów, wyszukiwanie szybowców 3D, atlas zderzeń, HashLife

Nic samo nie szuka nowej wersji. Tylko na twoje życzenie: przycisk „Sprawdź nową wersję” na stronach (łączy się z geneza.chiuta.ro) lub polecenie `check-update` narzędzi (łączy się z api.github.com); serwer widzi twój adres IP.

> Stan: `0.1.1`. Sprawdzane automatycznie w Chrome w trybie headless. **Niesprawdzone:** dźwięk, głos narratora oraz
> zachowanie na prawdziwym telefonie.

## Co potrafi

- **Układ słoneczny z automatu komórkowego**: siatka biegunowa z 26 sąsiadami, pierścienie obracające się z prędkościami keplerowskimi, lokalny potencjał zamiast grawitacji.
- **Układy emergentne**: liczba, położenie i rozmiar planet wynikają z automatu; wielkie zderzenia, migracja, komety, księżyce.
- **Życie w Życiu**: każda planeta niesie Grę w życie, której reguła zależy od strefy termicznej; życie wspina się przez pięć stopni, napędzane złożonością powierzchni.
- **Pas w prawdziwej skali**: przerwy Kirkwooda pojawiają się same przy 4:1, 3:1, 5:2, 7:3 i 2:1 i można ich posłuchać.
- **Wszechświat do odtworzenia**: `E-4600` to wszędzie ten sam układ; kod przenosi także twoje ingerencje, jako tekst, kod QR albo ukryty w obrazie.
- **Odwracalny czas**: dokładnie odwracalny automat i demon Maxwella z budżetem bitów.
- **Laboratorium**: ziarno dnia, lekcje „najpierw przewidź, potem uruchom”, efekt motyla, obserwatorium, tajemniczy portret i rdzeń wiertniczy, ściana portretów.
- **Atlasy**: 16 200 spotkań szybowców reguły Life 5766; 250 reguł 3D przeszukanych pod kątem szybowców.
- **Klasyczna gra**: reguły B/S, RLE, cofanie, zaznaczanie, HashLife na nieograniczonej płaszczyźnie.
- **Jedno jądro**: pył i planety działają w języku Rust, na stronie przez WebAssembly i w wierszu poleceń.

## Budowanie

```bash
git clone https://github.com/chiuta/GENEZA
cd GENEZA
make          # jądro WebAssembly i obie strony, w dist/
make test     # testy Rust, zgodność JavaScript = Rust, strony w Chrome w trybie headless
```

Potrzebny jest Rust z celem `wasm32-unknown-unknown`, Python 3, a do testów Node.js (najnowszy; co najmniej 24)
oraz Playwright dla Pythona z przeglądarką Chromium.

## Co ustaliliśmy po drodze

- Spośród 16 200 spotkań dwóch szybowców reguły Life 5766 zderzeniami jest 5440: 75% kończy się anihilacją,
  10% pozostawia jeden szybowiec, a żadne nie daje dwóch.
- Spośród 250 reguł 3D szybowce ma 21; większość należy do rodziny z narodzinami przy dokładnie 4 sąsiadach.
- Na ścinanej siatce układu słonecznego nie znaleźliśmy żadnego szybowca ani oscylatora.
- Automatyczna kalibracja poszerzyła różnorodność układów tylko nieznacznie: z 6–8 planet do 8–13.

## Znane ograniczenia

- Dźwięk i synteza mowy nie są objęte testami; zachowanie na prawdziwym telefonie również nie.
- Aplikacje, ten plik README, podręcznik użytkownika i strona prezentacyjna są w 27 językach; tłumaczenia inne niż rumuńskie i angielskie
  powstały z pomocą SI i nie zostały sprawdzone przez rodzimych użytkowników języka. W aplikacjach komunikat bez tłumaczenia jest wyświetlany po angielsku.
- Sonda w układzie słonecznym kieruje się prostymi regułami; nie jest szybowcem automatu.

## Licencja i pochodzenie

Apache-2.0 — zob. [LICENSE](LICENSE) i [NOTICE](NOTICE). Zasady clean-room oraz wszystko, z czego korzystano, opisano w
[CLEANROOM.md](CLEANROOM.md) (po rumuńsku). Pełna dokumentacja znajduje się w [rumuńskim README](README.md) oraz w
[podręczniku użytkownika](docs/GUIDE.pl.md).

GENEZA jest częścią rodziny aplikacji na [chiuta.ro](https://chiuta.ro).
