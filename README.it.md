# GENEZA

**Un sistema solare cresciuto da un Gioco della vita — due applicazioni che funzionano offline, un solo nucleo in Rust, un laboratorio di esperimenti.**

<!-- langbar -->
[Română](README.md) · [English](README.en.md) · [Français](README.fr.md) · Italiano · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Magyar](README.hu.md) · [Українська](README.uk.md) · [Romani čhib](README.rmy.md) · [Türkçe](README.tr.md) · [Qırımtatarca](README.crh.md) · [Русский](README.ru.md) · [Српски](README.sr.md) · [Slovenčina](README.sk.md) · [Български](README.bg.md) · [Hrvatski](README.hr.md) · [Ελληνικά](README.el.md) · [ייִדיש](README.yi.md) · [Čeština](README.cs.md) · [Polski](README.pl.md) · [Հայերեն](README.hy.md) · [Русинська](README.rue.md) · [Shqip](README.sq.md) · [Македонски](README.mk.md) · [Esperanto](README.eo.md) · [Latina](README.la.md)
<!-- /langbar -->

Versione: 0.1.1 · Ultimo aggiornamento: 26 dicembre 2026 · [geneza.chiuta.ro](https://geneza.chiuta.ro/it/)

GENEZA parte dalla regola di Conway e la porta in tre dimensioni: una nube di cellule si raccoglie in un disco,
accende un sole, dà alla luce i suoi pianeti e, alla fine, li perde. Su ogni pianeta gira un altro Gioco della vita.
È un'implementazione *clean-room*, scritta da zero, e un **modello simbolico, non una simulazione fisica**.

- **Vita 3D · Il Sistema solare** — [apri](https://geneza.chiuta.ro/app/viata3d.html) · un solo file HTML, funziona offline
- **Gioco della vita classico** — [apri](https://geneza.chiuta.ro/app/jocul-vietii.html) · un solo file HTML, funziona offline
- **Strumenti Rust da riga di comando**: un censimento di sistemi, una ricerca di alianti 3D, un atlante delle collisioni, HashLife

Niente cerca da solo una nuova versione. Solo su tua richiesta: il pulsante «Cerca una nuova versione» nelle pagine (contatta geneza.chiuta.ro) o il comando `check-update` degli strumenti (contatta api.github.com); il server contattato vede il tuo indirizzo IP.

> Stato: `0.1.1`. Controllato automaticamente in un Chrome headless. **Non verificato:** il suono, la voce del narratore e
> il comportamento su un telefono reale.

## Che cosa fa

- **Un sistema solare da un automa cellulare**: una griglia polare con 26 vicine, anelli che ruotano a velocità kepleriane, un potenziale locale al posto della gravità.
- **Sistemi emergenti**: il numero, la posizione e la grandezza dei pianeti escono dall'automa; impatti giganti, migrazione, comete, lune.
- **Vita nella Vita**: ogni pianeta porta un Gioco della vita la cui regola dipende dalla zona termica; la vita sale attraverso cinque stadi, spinta dalla complessità della superficie.
- **La fascia in scala reale**: le lacune di Kirkwood compaiono da sole a 4:1, 3:1, 5:2, 7:3 e 2:1, e si possono ascoltare.
- **Un universo ripetibile**: `E-4600` è lo stesso sistema ovunque; il codice porta con sé anche i tuoi interventi, come testo, come codice QR o nascosto in un'immagine.
- **Tempo reversibile**: un automa esattamente reversibile e un diavoletto di Maxwell con un budget di bit.
- **Un laboratorio**: seme del giorno, lezioni «prevedi e poi esegui», l'effetto farfalla, l'osservatorio, il ritratto e la carota misteriosi, la parete dei ritratti.
- **Atlanti**: 16.200 incontri fra alianti della regola Life 5766; 250 regole 3D esaminate in cerca di alianti.
- **Il gioco classico**: regole B/S, RLE, annullamento, selezione, HashLife su un piano illimitato.
- **Un solo nucleo**: la polvere e i pianeti girano in Rust, nella pagina tramite WebAssembly e dalla riga di comando.

## Compilazione

```bash
git clone https://github.com/chiuta/GENEZA
cd GENEZA
make          # il nucleo WebAssembly e le due pagine, in dist/
make test     # test Rust, uguaglianza JavaScript = Rust, le pagine in un Chrome headless
```

Servono Rust con il target `wasm32-unknown-unknown`, Python 3 e, per i test, Node.js (l'ultima versione; almeno la 24)
e Playwright per Python con un Chromium.

## Cosa abbiamo scoperto strada facendo

- Su 16.200 incontri fra due alianti della regola Life 5766, 5.440 sono collisioni: il 75% si annichila,
  il 10% lascia un solo aliante, e nessuna ne produce due.
- Su 250 regole 3D, 21 hanno alianti; la maggior parte appartiene alla famiglia con nascita a esattamente 4 vicine.
- Sulla griglia in scorrimento del sistema solare non abbiamo trovato nessun aliante e nessun oscillatore.
- La calibrazione automatica ha ampliato la varietà dei sistemi solo in misura modesta: da 6–8 pianeti a 8–13.

## Limiti noti

- Il suono e la sintesi vocale non sono coperti dai test; nemmeno il comportamento su un telefono reale.
- Le applicazioni, questo README, la guida per l'utente e la pagina di presentazione sono in 27 lingue; le traduzioni diverse dal rumeno e dall'inglese
  sono assistite dall'IA e non sono state riviste da madrelingua. Nelle applicazioni, un messaggio privo di traduzione compare in inglese.
- La sonda nel sistema solare segue regole semplici; non è un aliante dell'automa.

## Licenza e provenienza

Apache-2.0 — vedi [LICENSE](LICENSE) e [NOTICE](NOTICE). Le regole clean-room e tutto ciò che è stato consultato si trovano in
[CLEANROOM.md](CLEANROOM.md) (in rumeno). La documentazione completa è nel [README rumeno](README.md) e nella
[guida per l'utente](docs/GUIDE.it.md).

GENEZA fa parte della famiglia di applicazioni di [chiuta.ro](https://chiuta.ro).
