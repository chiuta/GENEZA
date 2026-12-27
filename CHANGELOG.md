# Jurnalul schimbărilor

## 0.1.1 — 26 decembrie 2026

- **Verificare manuală de versiune**, numai la cererea ta: comanda `check-update` în `viata`, `recensamant`,
  `planor3d` și `ciocniri` (lista versiunilor de pe api.github.com, prin `curl`) și butonul „Caută versiune nouă” în
  cele două pagini (citește `app.json` de pe geneza.chiuta.ro). Nu se verifică nimic la pornire sau în fundal, nu se
  descarcă și nu se instalează nimic; serverul contactat vede adresa ta IP.

## 0.1.0 — 11 decembrie 2026

Prima versiune publică.

- **Jocul Vieții clasic**: reguli B/S, import și export RLE, anulare (300 de pași), selecție, salt HashLife pe plan nemărginit.
- **Viața 3D · Sistemul Solar**: cinci scene (sistemul nostru, sistem emergent, timp reversibil, spațiu în expansiune,
  planor 3D), planete cu Joc al Vieții pe suprafață, centura la scară reală cu lacune Kirkwood, sondă, comete, luni,
  scara Kardașev, fizici locale, cod de univers cu QR, univers rejucabil, portret cu cod ascuns, harta galaxiei.
- **Laboratorul**: sămânța zilei, șase lecții cu pronostic, efectul fluturelui, observatorul, portret și carotă
  misterioase, demonul condus, zidul portretelor, atlasul ciocnirilor, atlasul regulilor cu planoare, povestitorul.
- **Stadiile vieții** urmează complexitatea suprafeței, nu doar timpul.
- **Varietate calibrată** (opțională, cod cu `-V`): parametri găsiți de `recensamant --calibreaza`.
- **Un singur nucleu Rust** pentru praf și planete, în pagină prin WebAssembly; cale JavaScript de rezervă, verificată
  la fiecare rulare că dă același univers.
- **Unelte**: `recensamant`, `planor3d` (cu `--atlas`), `ciocniri`, `viata`.
- Interfață, ghid de utilizare, README și pagină de prezentare în 27 de limbi (25 dintre ele asistate de IA, nerevizuite).
- Lista de planete și panourile legate de ea explică de ce sunt goale înainte de aprinderea Soarelui.

- **Căutare după țintă** în harta galaxiei: număr de planete, giganți, planetă locuibilă; rulează semințe cu nucleul Rust, cu buget de 400, și deschide prima potrivire. Semințele nu au vecinătate, deci nu există urcare de gradient; costul căutării se raportează.
- Flux de lansare (`release.yml`) și `AUDIT.md`.

- **Din recenzia a patra**: cronica universului (Markdown), centura ca fișier MIDI, fișă de lucru pentru clasă (cu cheie
  de răspunsuri din nucleu), comenzi de la tastatură pentru editor și hartă, contrast AA verificat în ambele teme,
  pachet offline cu service worker, registru de scoruri verificat în depozit (`scoruri/`, `unelte/verifica_scor.py`),
  `CITATION.cff`.
- **Observator pe curbe reale**: lipești „timp,flux” și programul caută tranzite (BLS) și împătură curba; verificat pe o
  curbă sintetică cu perioada cunoscută 3,7 (eroare sub 1%).
- **Reflectoare și deplasatoare**: atlasul ciocnirilor clasifică acum și ce lasă ciocnirile cu un singur planor. Rezultat
  negativ: din 554 de cazuri, niciunul nu schimbă direcția (276 + 266 continuă neatinse, 12 deplasate sau cu altă fază).
- **Duelul de intervenții**: doi jucători, același univers, cel mult 3 intervenții fiecare; scorurile se rejucă, iar un
  scor care nu se confirmă pierde.
- **Praf cu conservare** (experiment): masa totală se păstrează exact; pe 400 de semințe apar 78–120 de grămezi
  (medie 100,6), adică NU planete: varianta nu alimentează acreția din nucleu.
- **Regula care desenează**: căutare evolutivă de reguli B/S pentru o siluetă, urcare locală la sfârșit.
- **Predecesori în Life clasic**: căutare cu revenire pentru tipare de cel mult 6×6; verificat față de forța brută pe
  toate cele 16 tipare 2×2. Lipsa unui predecesor într-o căsuță nu dovedește o Grădină a Edenului.

Limite cunoscute: sunetul, vocea și telefoanele reale nu au fost verificate.
