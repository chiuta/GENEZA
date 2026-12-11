# GENEZA — ghid de utilizare

[English](GUIDE.en.md)

Versiune: 0.1.0 · Ultima actualizare: 11 decembrie 2026

## Pe scurt

GENEZA are două pagini. Amândouă merg fără internet: le poți salva și deschide de pe disc.

- **Viața 3D** arată un sistem solar ca automat celular. Nu este fizică: este un model simbolic.
- **Jocul Vieții** este automatul clasic al lui Conway, pe o grilă plană.

## Viața 3D

### Primii pași

1. Lasă scena „Sistemul nostru” să ruleze sau sari la o epocă din șirul de sub scenă.
2. Trage pe scenă ca să o rotești. Rotița sau cursorul „Zoom” apropie.
3. Atinge o planetă: îi vezi suprafața, cerul și carota.
4. „Sistem emergent” + „Sămânță nouă” îți dă de fiecare dată alt sistem.

### Scenele

| Scenă | Ce vezi |
|---|---|
| Sistemul nostru | cele opt planete, puse la locul lor; praful, Soarele și centura ies din automat |
| Sistem emergent | planetele apar singure; fiecare sămânță dă alt sistem |
| Timp reversibil | un nor care poate fi rulat înapoi până la starea de la început |
| Spațiu în expansiune | grila se dilată până când universul îngheață |
| Planor 3D | planoare adevărate ale unui automat 3D pe grilă cubică |

### Epocile

Nebuloasă → disc → aprinderea Soarelui → sistem stabil → gigantă roșie → pitică albă. Epocile nu vin la generații
fixe: Soarele se aprinde când a strâns destulă masă, iar sistemul devine stabil când discul s-a curățat.

### Planetele și viața

- Regula de pe suprafață depinde de zonă: fierbinte, temperată (regula lui Conway) sau înghețată.
- Pe planetele temperate viața urcă în stadii: Celulă, Creatură, Trib, Civilizație, Spațiu.
- Urcă cel mai repede când suprafața are tipare care **persistă și se mișcă**. O suprafață încremenită abia urcă;
  una haotică, la fel. Numărul „complexitate” de sub glob îți arată unde ești (în jur de 0,25 e cel mai bine).
- Desenează pe harta planetei sau lipește un tipar RLE. „Profeția” îți spune soarta tiparului.

### Codul universului

`E-4600` înseamnă scena emergentă, sămânța 4600. `-T` pornește timpul relativist, `-V` varietatea calibrată,
`-P3` alege a treia planetă. Același cod dă același univers pe orice dispozitiv. „Universul rejucabil” adaugă
intervențiile tale; „Portretul” le ascunde într-o imagine.

### Laboratorul

| Experiment | Ce faci |
|---|---|
| Sămânța zilei | același univers pentru toți; ținta este stadiul Spațiu în cât mai puține generații; scorul se verifică prin rejucare |
| Prezice, apoi rulează | șase întrebări; răspunzi întâi, apoi automatul verifică |
| Efectul fluturelui | același univers de două ori, cu o singură celulă schimbată |
| Observatorul | un sistem ascuns; numeri planetele din curba de lumină și îi găsești perioada pliind curba |
| Portret și carotă misterioase | citești istoria unui sistem sau a unei planete dintr-o singură imagine |
| Demonul pe care îl conduci | în „Timp reversibil”, muți celule cu un buget de 600 de biți |
| Zidul portretelor | multe sisteme alăturate; atinge unul ca să îl vizitezi |
| Atlasul ciocnirilor | alegi o reacție între două planoare și o privești |
| Atlasul regulilor | atinge o regulă 3D ca să îi vezi planorul |
| Reflectoare și deplasatoare | ce lasă ciocnirile cu un singur planor; în fereastra căutată nu există niciun reflector |
| Observator pe curbe reale | lipești „timp,flux”, găsești perioada și adâncimea tranzitului |
| Duelul de intervenții | doi jucători, același univers, cel mult 3 intervenții; scorurile se rejucă |
| Praf cu conservare | experiment: masa nu se pierde; numără grămezile pe 400 de semințe |
| Regula care desenează | găsește o regulă B/S care duce o sămânță la o siluetă |
| Predecesori | caută un tipar care într-un pas dă tiparul tău (cel mult 6×6) |
| Exporturi | cronica (.md), centura (.mid), fișa de lucru (.html) |

### Sunet și voce

„Sunet” face din nașteri și orbite note. „Ascultă centura” cântă inelele centurii. „Povestitor” citește evenimentele
cu vocea browserului. Niciuna nu a fost încă verificată prin ascultare.

## Jocul Vieții clasic

- Trage pe grilă ca să desenezi sau să ștergi celule; „Pornește” rulează, „Pas” avansează o generație, „Înapoi” anulează.
- „Regulă” primește orice regulă în notația B/S (de exemplu `B36/S23`).
- „Importă RLE” și „Exportă RLE” schimbă tipare cu alte programe.
- „Salt pe plan nemărginit” folosește HashLife: un milion de generații într-o clipă, fără marginile grilei.

## Întrebări dese

**De ce are sistemul meu alt număr de planete decât în recensământ?** Recensământul numără la începutul fazei
stabile; după aceea planetele pot fi înghițite.

**De ce nu apare nicio civilizație?** Viața are nevoie de o planetă în zona locuibilă și de o suprafață activă.
Desenează câteva planoare pe ea.

**Merge pe telefon?** Pagina se așază pe ecrane înguste, dar nu a fost încercată pe un telefon real.
