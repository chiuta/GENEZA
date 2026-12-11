# GENEZA — guida per l'utente

[Română](GHID.md) · [English](GUIDE.en.md)

Versione: 0.1.0 · Ultimo aggiornamento: 11 dicembre 2026

## In breve

GENEZA ha due pagine. Entrambe funzionano offline: puoi salvarle e aprirle dal disco.

- **Vita 3D** mostra un sistema solare come automa cellulare. Non è fisica: è un modello simbolico.
- **Gioco della vita** è il classico automa di Conway, su una griglia piana.

La lingua dell'interfaccia si sceglie dall'elenco in cima alla pagina.

## Vita 3D

### Primi passi

1. Lascia girare la scena “Il nostro sistema”, oppure salta a un'epoca dalla riga sotto la scena.
2. Trascina la scena per ruotarla. La rotellina o il cursore “Zoom” la avvicina.
3. Tocca un pianeta: ne vedi la superficie, il cielo e la carota.
4. “Sistema emergente” + “Nuovo seme” ti dà ogni volta un sistema diverso.

### Le scene

| Scena | Che cosa vedi |
|---|---|
| Il nostro sistema | gli otto pianeti, messi al loro posto; la polvere, il Sole e la fascia escono dall'automa |
| Sistema emergente | i pianeti compaiono da soli; ogni seme dà un altro sistema |
| Tempo reversibile | una nube che può essere riportata indietro fino allo stato di partenza |
| Spazio in espansione | la griglia si dilata finché l'universo si congela |
| Aliante 3D | veri alianti di un automa 3D su una griglia cubica |

### Le epoche

Nebulosa → disco → il Sole si accende → sistema stabile → gigante rossa → nana bianca. Le epoche non arrivano a generazioni fisse:
il Sole si accende quando ha raccolto abbastanza massa, e il sistema diventa stabile quando il disco si è ripulito.

### I pianeti e la vita

- La regola della superficie dipende dalla zona: calda, temperata (regola di Conway) o gelata.
- Sui pianeti temperati la vita sale per stadi: Cellula, Creatura, Tribù, Civiltà, Spazio.
- Sale più in fretta quando la superficie ospita motivi che **persistono e si muovono**. Una superficie congelata sale a malapena;
  lo stesso vale per una caotica. La cifra “complessità” sotto il globo mostra a che punto sei (intorno a 0,25 è il meglio).
- Disegna sulla mappa del pianeta o incolla un motivo RLE. “Profezia” ti dice il destino del motivo.

### Il codice dell'universo

`E-4600` indica la scena emergente, seme 4600. `-T` attiva il tempo relativistico, `-V` la varietà calibrata,
`-P3` sceglie il terzo pianeta. Lo stesso codice dà lo stesso universo su qualsiasi dispositivo. “Universo ripetibile” aggiunge i tuoi
interventi; “Ritratto” li nasconde dentro un'immagine.

### Il laboratorio

| Esperimento | Che cosa fai |
|---|---|
| Seme del giorno | lo stesso universo per tutti; l'obiettivo è lo stadio Spazio nel minor numero possibile di generazioni; il punteggio si verifica rieseguendolo |
| Prevedi, poi esegui | sei domande; prima rispondi tu, poi l'automa verifica |
| L'effetto farfalla | lo stesso universo due volte, con una sola cellula cambiata |
| L'osservatorio | un sistema nascosto; conta i pianeti dalla curva di luce e trova un periodo ripiegandola |
| Ritratto e carota misteriosi | leggi la storia di un sistema o di un pianeta da una sola immagine |
| Il diavoletto che guidi tu | in “Tempo reversibile”, sposta cellule con un budget di 600 bit |
| La parete dei ritratti | molti sistemi uno accanto all'altro; toccane uno per visitarlo |
| L'atlante delle collisioni | scegli una reazione fra due alianti e guardala |
| L'atlante delle regole | tocca una regola 3D per vedere il suo aliante |

### Suono e voce

“Suono” trasforma nascite e orbite in note. “Ascolta la fascia” suona gli anelli della fascia. “Narratore” legge gli eventi
ad alta voce con la voce del browser. Nessuna di queste funzioni è stata ancora controllata a orecchio.

## Gioco della vita classico

- Trascina sulla griglia per disegnare o cancellare cellule; “Avvia” fa partire l'esecuzione, “Passo” avanza di una generazione, “Indietro” annulla.
- “Regola” accetta qualsiasi regola in notazione B/S (per esempio `B36/S23`).
- “Importa RLE” ed “Esporta RLE” scambiano motivi con altri programmi.
- “Salto su un piano illimitato” usa HashLife: un milione di generazioni in un istante, senza i bordi della griglia.

## Domande frequenti

**Perché il mio sistema ha un numero di pianeti diverso da quello che dice il censimento?** Il censimento conta all'inizio
della fase stabile; dopo, i pianeti possono essere inghiottiti.

**Perché non compare nessuna civiltà?** La vita ha bisogno di un pianeta nella zona abitabile e di una superficie attiva. Disegnaci sopra qualche
aliante.

**Funziona su un telefono?** La pagina si adatta agli schermi stretti, ma non è stata provata su un telefono reale.
