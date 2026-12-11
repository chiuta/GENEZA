# Jurnalul schimbărilor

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

Limite cunoscute: sunetul, vocea și telefoanele reale nu au fost verificate.
