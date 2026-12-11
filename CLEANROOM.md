# Proveniență și reguli clean-room

GENEZA este o implementare independentă. Acest document spune de unde vine fiecare idee din cod, ca oricine —
utilizator, contribuitor, jurist — să poată verifica.

## Regula

Se scrie doar din **descrieri publice** ale algoritmilor și formatelor. Nu se deschide codul altor programe, nu se
rulează alte programe ca să li se copieze comportarea și nu se preia conținut (tipare, texte, imagini, date).

## Ce s-a consultat

1. **Descrieri publice de algoritmi și formate**
   - regula lui Conway (B3/S23) și notația B/S pentru reguli de tip „Viață”;
   - formatul RLE pentru tipare, așa cum este descris public;
   - ideea HashLife (arbore cuaternar cu memoizare, Gosper, 1984), din descrieri publice; implementarea este proprie;
   - regulile 3D „Life 5766” și „Life 4555”, din rezumatul public al articolului lui Carter Bays despre candidate
     pentru Jocul Vieții în trei dimensiuni;
   - structura codului QR versiunea 1-L (standard public); codificatorul este scris de la zero;
   - rezonanțele de mișcare medie cu Jupiter (4:1, 3:1, 5:2, 7:3, 2:1) și legea a treia a lui Kepler, din manuale.
2. **Pagini publice despre programe asemănătoare**, citite ca rezultate de căutare, numai pentru a enumera *ce fac*
   astfel de programe: Golly, LifeViewer, Lenia (articolul public), Universe Sandbox, NASA Eyes, Spore, Thrive,
   Cell Lab, No Man's Sky, SYSTEM Sounds, Dyson Sphere Program, Planet Hunters TESS.
   **Niciunul nu a fost instalat sau rulat, iar codul celor cu sursă publică nu a fost deschis.**

## Ce este propriu

- Automatul polar cu forfecare kepleriană, potențialul local, zonele termice, ceasul epocilor condus de stare.
- Planoarele regulii 5766 folosite în pagină: au fost **găsite de căutarea noastră** (`planor3d`), nu preluate.
- Atlasul ciocnirilor, atlasul regulilor, calibrarea, portretele, codul universului, steganografia din portret.
- Toate textele, numele generate și pictogramele.

## Cod terț

Un singur fragment: generatorul de numere pseudoaleatoare **mulberry32** (câteva linii, pus de autorul lui în
domeniul public), rescris identic în JavaScript și în Rust ca cele două să dea aceleași universuri. Vezi `NOTICE`.

## Pentru contribuitori

- Nu deschideți codul altor implementări ale Jocului Vieții sau ale altor simulatoare cât lucrați la GENEZA.
- Tiparele clasice (planor, tunul lui Gosper, R-pentomino) sunt fapte matematice cunoscute; se scriu din descriere.
- Fiecare sursă nouă consultată se adaugă în lista de mai sus, în aceeași cerere de integrare.
