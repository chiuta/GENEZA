# Cum contribui

Mulțumim! GENEZA este un proiect liber (Apache-2.0), parte din familia de aplicații de pe chiuta.ro.

1. Citiți [CLEANROOM.md](CLEANROOM.md) — regulile de proveniență sunt obligatorii.
2. Deschideți o problemă înainte de schimbări mari.
3. Înainte de cererea de integrare:
   ```bash
   cargo fmt --all
   make test                 # teste Rust, egalitatea JavaScript = Rust, paginile în browser
   python3 site/build.py --strict
   ```
4. Orice schimbare a automatului de praf sau a planetelor se face în `crates/recensamant` **și** în calea de rezervă
   din `pagini/3d/sim.js`; `teste/egalitate.js` eșuează dacă cele două nu mai dau același univers.
5. Un mesaj nou în interfață primește traducerea în engleză (`pagini/3d/i18n_data.js`, `i18n_lab.js` sau
   `pagini/clasic/i18n_data.js`); `node unelte/sursa_traduceri.js` reface apoi sursa pachetelor, iar
   `python3 unelte/verifica_traduceri.py` arată ce lipsește din fiecare limbă (ce lipsește apare în engleză).
6. Datele din `date/` se schimbă doar rulând uneltele (`make date`), niciodată de mână.

## Unde e cel mai mare nevoie de ajutor

- rulare și rapoarte pe **telefoane reale**; ascultarea sunetului și a povestitorului;
- revizuirea traducerilor paginii de prezentare și ale README-ului (vezi [docs/TRADUCERI.md](docs/TRADUCERI.md));
- atlasul regulilor 3D pentru praguri peste 9 vecini.

Prin trimiterea unei contribuții sunteți de acord ca ea să fie licențiată sub Apache-2.0.
