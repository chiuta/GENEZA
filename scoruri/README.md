# Scorurile zilei

`scoruri.txt` este registrul. Nu există server: scorul este chiar codul care îl reface, deci oricine îl poate verifica.

1. În Viața 3D, deschide Laborator → Sămânța zilei, joacă și apasă „Copiază scorul”.
2. Adaugă o linie în `scoruri.txt`: `AAAA-LL-ZZ`, TAB, scorul copiat, TAB, numele tău (cel mult 40 de caractere).
3. Deschide un pull request. Fluxul `scoruri` rejoacă linia în pagină și o acceptă doar dacă (a) sămânța este sămânța zilei datei scrise, (b) stadiul Spațiu apare exact la generația declarată, (c) perechea (data, nume) nu există deja.

`CLASAMENT.md` este generat din linii confirmate (`python3 unelte/verifica_scor.py scoruri/scoruri.txt dist/viata3d.html --scrie`).
