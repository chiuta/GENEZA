# Politica de securitate

## Raportarea unei vulnerabilități

Scrieți la **alexio@trom.tf** cu subiectul „GENEZA securitate”. Vă rugăm să nu deschideți o problemă publică înainte
de a primi un răspuns. Descrieți pașii de reproducere și versiunea.

## Ce trebuie știut

- Cele două aplicații sunt fișiere HTML care rulează local. Nu trimit nimic în rețea și nu au cont, reclame sau urmărire.
- Țin în `localStorage` doar limba, universurile explorate, recordul zilei și scorul lecțiilor.
- Codurile de univers, textele RLE și imaginile de portret lipite sau încărcate de utilizator sunt tratate ca date:
  sunt citite cu analizoare proprii și nu sunt executate.
- Pagina de prezentare are o politică de securitate a conținutului (CSP) legată de hash-urile propriilor scripturi.
