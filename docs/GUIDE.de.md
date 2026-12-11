# GENEZA — Benutzerhandbuch

[Română](GHID.md) · [English](GUIDE.en.md)

Version: 0.1.0 · Zuletzt aktualisiert: 11. Dezember 2026

## Kurz gesagt

GENEZA hat zwei Seiten. Beide funktionieren offline: Du kannst sie speichern und von der Festplatte öffnen.

- **Leben 3D** zeigt ein Sonnensystem als zellulären Automaten. Es ist keine Physik: Es ist ein symbolisches Modell.
- **Spiel des Lebens** ist Conways klassischer Automat, auf einem flachen Gitter.

Die Sprache wählst du in der Liste oben auf der Seite.

## Leben 3D

### Erste Schritte

1. Lass die Szene “Unser System” laufen oder springe über die Leiste unter der Szene zu einer Epoche.
2. Ziehe die Szene, um sie zu drehen. Das Mausrad oder der Regler “Zoom” holt sie näher heran.
3. Tippe auf einen Planeten: Du siehst seine Oberfläche, seinen Himmel und seinen Bohrkern.
4. “Emergentes System” + “Neuer Seed” ergibt jedes Mal ein anderes System.

### Die Szenen

| Szene | Was du siehst |
|---|---|
| Unser System | die acht Planeten, an ihre Plätze gesetzt; Staub, Sonne und Gürtel ergeben sich aus dem Automaten |
| Emergentes System | Planeten entstehen von selbst; jeder Seed ergibt ein anderes System |
| Umkehrbare Zeit | eine Wolke, die sich rückwärts bis zu ihrem Anfangszustand abspielen lässt |
| Expandierender Raum | das Gitter dehnt sich, bis das Universum erstarrt |
| 3D-Gleiter | echte Gleiter eines 3D-Automaten auf einem kubischen Gitter |

### Die Epochen

Nebel → Scheibe → die Sonne zündet → stabiles System → Roter Riese → Weißer Zwerg. Die Epochen kommen nicht bei festen Generationen:
Die Sonne zündet, sobald sie genug Masse gesammelt hat, und das System wird stabil, sobald die Scheibe freigeräumt ist.

### Planeten und Leben

- Die Regel der Oberfläche hängt von der Zone ab: heiß, gemäßigt (Conways Regel) oder gefroren.
- Auf gemäßigten Planeten steigt das Leben über Stufen auf: Zelle, Lebewesen, Stamm, Zivilisation, Weltraum.
- Am schnellsten steigt es auf, wenn die Oberfläche Muster trägt, die **bestehen bleiben und sich bewegen**. Eine erstarrte Oberfläche
  steigt kaum auf; eine chaotische ebenso wenig. Der Wert “Komplexität” unter dem Globus zeigt, wo du stehst (um 0,25 ist am besten).
- Zeichne auf der Karte des Planeten oder füge ein RLE-Muster ein. “Prophezeiung” sagt dir das Schicksal des Musters.

### Der Universumscode

`E-4600` bedeutet die emergente Szene, Seed 4600. `-T` schaltet die relativistische Zeit ein, `-V` die kalibrierte Vielfalt,
`-P3` wählt den dritten Planeten. Derselbe Code ergibt auf jedem Gerät dasselbe Universum. “Wiederholbares Universum” fügt deine
Eingriffe hinzu; “Porträt” versteckt sie in einem Bild.

### Das Labor

| Experiment | Was du tust |
|---|---|
| Seed des Tages | dasselbe Universum für alle; Ziel ist die Stufe Weltraum in möglichst wenigen Generationen; der Punktestand wird durch erneutes Abspielen überprüft |
| Erst vorhersagen, dann ausführen | sechs Fragen; du antwortest zuerst, dann prüft der Automat |
| Der Schmetterlingseffekt | dasselbe Universum zweimal, mit einer einzigen geänderten Zelle |
| Das Observatorium | ein verborgenes System; zähle die Planeten anhand der Lichtkurve und finde eine Periode, indem du die Kurve faltest |
| Rätselporträt und Rätselbohrkern | lies die Geschichte eines Systems oder eines Planeten aus einem einzigen Bild |
| Der Dämon, den du steuerst | verschiebe in “Umkehrbare Zeit” Zellen mit einem Budget von 600 Bits |
| Die Porträtwand | viele Systeme nebeneinander; tippe auf eines, um es zu besuchen |
| Der Kollisionsatlas | wähle eine Reaktion zwischen zwei Gleitern und sieh sie dir an |
| Der Atlas der Regeln | tippe auf eine 3D-Regel, um ihren Gleiter zu sehen |

### Ton und Stimme

“Ton” verwandelt Geburten und Umläufe in Töne. “Gürtel anhören” spielt die Ringe des Gürtels ab. “Erzähler” liest Ereignisse
mit der Stimme des Browsers vor. Nichts davon wurde bisher nach Gehör überprüft.

## Klassisches Spiel des Lebens

- Ziehe auf dem Gitter, um Zellen zu zeichnen oder zu löschen; “Abspielen” lässt es laufen, “Schritt” rückt eine Generation vor, “Zurück” macht rückgängig.
- “Regel” nimmt jede Regel in B/S-Schreibweise an (zum Beispiel `B36/S23`).
- “RLE importieren” und “RLE exportieren” tauschen Muster mit anderen Programmen aus.
- “Sprung auf einer unbegrenzten Ebene” verwendet HashLife: eine Million Generationen in einem Augenblick, ohne die Ränder des Gitters.

## Häufige Fragen

**Warum hat mein System eine andere Zahl von Planeten, als die Bestandsaufnahme angibt?** Die Bestandsaufnahme zählt zu Beginn
der stabilen Phase; danach können Planeten verschlungen werden.

**Warum entsteht keine Zivilisation?** Das Leben braucht einen Planeten in der habitablen Zone und eine aktive Oberfläche. Zeichne
ein paar Gleiter darauf.

**Funktioniert es auf einem Telefon?** Die Seite passt sich schmalen Bildschirmen an, wurde aber noch nicht auf einem echten Telefon ausprobiert.
