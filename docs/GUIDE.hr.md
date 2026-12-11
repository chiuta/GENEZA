# GENEZA — korisnički vodič

[Română](GHID.md) · [English](GUIDE.en.md)

Verzija: 0.1.0 · Zadnje ažuriranje: 11. prosinca 2026.

## Ukratko

GENEZA ima dvije stranice. Obje rade bez interneta: možete ih spremiti i otvoriti s diska.

- **Život 3D** prikazuje sunčev sustav kao stanični automat. To nije fizika: to je simboličan model.
- **Igra života** je Conwayev klasični automat, na ravnoj rešetki.

Jezik se bira s popisa na vrhu stranice.

## Život 3D

### Prvi koraci

1. Pustite da se odvija prizor “Naš sustav” ili skočite na neko doba iz retka ispod prizora.
2. Povucite prizor da ga zakrenete. Kotačić miša ili klizač “Zum” približava ga.
3. Dodirnite planet: vidite njegovu površinu, nebo i jezgru bušotine.
4. “Emergentni sustav” + “Novo sjeme” svaki put daje drukčiji sustav.

### Prizori

| Prizor | Što vidite |
|---|---|
| Naš sustav | osam planeta, postavljenih na svoja mjesta; prašina, Sunce i pojas proizlaze iz automata |
| Emergentni sustav | planeti se pojavljuju sami; svako sjeme daje drugi sustav |
| Reverzibilno vrijeme | oblak koji se može vratiti unatrag do početnog stanja |
| Prostor koji se širi | rešetka se rasteže dok se svemir ne zamrzne |
| 3D jedrilica | prave jedrilice 3D automata na kubičnoj rešetki |

### Doba

Maglica → disk → Sunce se pali → stabilan sustav → crveni div → bijeli patuljak. Doba ne nastupaju u unaprijed određenim generacijama:
Sunce se pali kad skupi dovoljno mase, a sustav postaje stabilan kad se disk očisti.

### Planeti i život

- Pravilo površine ovisi o zoni: vruća, umjerena (Conwayevo pravilo) ili zamrznuta.
- Na umjerenim planetima život se uspinje kroz stupnjeve: Stanica, Stvorenje, Pleme, Civilizacija, Svemir.
- Najbrže se uspinje kad površina sadrži uzorke koji **traju i kreću se**. Zamrznuta površina jedva napreduje;
  isto vrijedi za kaotičnu. Brojka “složenost” ispod globusa pokazuje gdje ste (najbolje je oko 0,25).
- Crtajte po karti planeta ili zalijepite RLE uzorak. “Proročanstvo” vam kaže sudbinu uzorka.

### Kod svemira

`E-4600` znači emergentni prizor, sjeme 4600. `-T` uključuje relativističko vrijeme, `-V` kalibriranu raznolikost,
`-P3` odabire treći planet. Isti kod daje isti svemir na svakom uređaju. “Ponovljivi svemir” dodaje vaše
zahvate; “Portret” ih skriva u slici.

### Laboratorij

| Pokus | Što radite |
|---|---|
| Sjeme dana | isti svemir za sve; cilj je stupanj Svemir u što manje generacija; rezultat se provjerava ponovnim izvođenjem |
| Prvo predvidi, zatim pokreni | šest pitanja; najprije odgovorite, zatim automat provjeri |
| Leptirov učinak | isti svemir dvaput, s jednom jedinom promijenjenom stanicom |
| Opservatorij | skriveni sustav; prebrojite planete iz krivulje sjaja i pronađite period presavijanjem krivulje |
| Tajanstveni portret i jezgra | pročitajte povijest sustava ili planeta iz jedne jedine slike |
| Demon kojim upravljate | u prizoru “Reverzibilno vrijeme” premještajte stanice uz proračun od 600 bitova |
| Zid portreta | mnogo sustava jedan do drugoga; dodirnite jedan da ga posjetite |
| Atlas sudara | odaberite reakciju između dviju jedrilica i pogledajte je |
| Atlas pravila | dodirnite 3D pravilo da vidite njegovu jedrilicu |

### Zvuk i glas

“Zvuk” pretvara rođenja i orbite u note. “Poslušaj pojas” svira prstenove pojasa. “Pripovjedač” čita događaje
naglas glasom preglednika. Ništa od toga još nije provjereno sluhom.

## Klasična Igra života

- Povucite po rešetki da crtate ili brišete stanice; “Pokreni” izvodi, “Korak” napreduje za jednu generaciju, “Natrag” poništava.
- “Pravilo” prima bilo koje pravilo u B/S zapisu (na primjer `B36/S23`).
- “Uvezi RLE” i “Izvezi RLE” razmjenjuju uzorke s drugim programima.
- “Skok na neograničenoj ravnini” koristi HashLife: milijun generacija u trenu, bez rubova rešetke.

## Česta pitanja

**Zašto moj sustav ima drukčiji broj planeta nego što kaže popis?** Popis broji na početku
stabilne faze; nakon toga planeti mogu biti progutani.

**Zašto se ne pojavljuje nijedna civilizacija?** Životu treba planet u nastanjivoj zoni i aktivna površina. Nacrtajte
na njoj nekoliko jedrilica.

**Radi li na telefonu?** Stranica se prilagođava uskim zaslonima, ali nije isprobana na stvarnom telefonu.
