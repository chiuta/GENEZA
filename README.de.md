# GENEZA

**Ein Sonnensystem, gewachsen aus einem Spiel des Lebens — zwei Anwendungen, die offline funktionieren, ein Rust-Kern, ein Labor für Experimente.**

<!-- langbar -->
[Română](README.md) · [English](README.en.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português](README.pt.md) · Deutsch · [Magyar](README.hu.md) · [Українська](README.uk.md) · [Romani čhib](README.rmy.md) · [Türkçe](README.tr.md) · [Qırımtatarca](README.crh.md) · [Русский](README.ru.md) · [Српски](README.sr.md) · [Slovenčina](README.sk.md) · [Български](README.bg.md) · [Hrvatski](README.hr.md) · [Ελληνικά](README.el.md) · [ייִדיש](README.yi.md) · [Čeština](README.cs.md) · [Polski](README.pl.md) · [Հայերեն](README.hy.md) · [Русинська](README.rue.md) · [Shqip](README.sq.md) · [Македонски](README.mk.md) · [Esperanto](README.eo.md) · [Latina](README.la.md)
<!-- /langbar -->

Version: 0.1.1 · Zuletzt aktualisiert: 26. Dezember 2026 · [geneza.chiuta.ro](https://geneza.chiuta.ro/de/)

GENEZA geht von Conways Regel aus und überträgt sie in drei Dimensionen: Eine Wolke aus Zellen sammelt sich zu einer Scheibe,
entzündet eine Sonne, bringt ihre Planeten hervor und verliert sie am Ende wieder. Auf jedem Planeten läuft ein weiteres Spiel des Lebens.
Es ist eine *Clean-Room*-Implementierung, von Grund auf neu geschrieben, und ein **symbolisches Modell, keine physikalische Simulation**.

- **Leben 3D · Das Sonnensystem** — [öffnen](https://geneza.chiuta.ro/app/viata3d.html) · eine einzige HTML-Datei, funktioniert offline
- **Klassisches Spiel des Lebens** — [öffnen](https://geneza.chiuta.ro/app/jocul-vietii.html) · eine einzige HTML-Datei, funktioniert offline
- **Rust-Werkzeuge für die Kommandozeile**: eine Bestandsaufnahme von Systemen, eine Suche nach 3D-Gleitern, ein Kollisionsatlas, HashLife

Nichts sucht von sich aus nach einer neuen Version. Nur wenn du es verlangst: die Schaltfläche „Nach neuer Version suchen“ in den Seiten (kontaktiert geneza.chiuta.ro) oder der Befehl `check-update` der Werkzeuge (kontaktiert api.github.com); der kontaktierte Server sieht deine IP-Adresse.

> Stand: `0.1.1`. Automatisch in einem Headless-Chrome geprüft. **Nicht überprüft:** der Ton, die Stimme des Erzählers und
> das Verhalten auf einem echten Telefon.

## Was es tut

- **Ein Sonnensystem aus einem zellulären Automaten**: ein Polargitter mit 26 Nachbarn, Ringe, die sich mit Kepler-Geschwindigkeiten drehen, ein lokales Potential anstelle der Gravitation.
- **Emergente Systeme**: Anzahl, Ort und Größe der Planeten ergeben sich aus dem Automaten; Rieseneinschläge, Migration, Kometen, Monde.
- **Leben im Leben**: Jeder Planet trägt ein Spiel des Lebens, dessen Regel von seiner thermischen Zone abhängt; das Leben steigt über fünf Stufen auf, angetrieben von der Komplexität der Oberfläche.
- **Der Gürtel im wahren Maßstab**: Die Kirkwood-Lücken entstehen von selbst bei 4:1, 3:1, 5:2, 7:3 und 2:1 und lassen sich anhören.
- **Ein wiederholbares Universum**: `E-4600` ist überall dasselbe System; der Code enthält auch deine Eingriffe, als Text, als QR-Code oder versteckt in einem Bild.
- **Umkehrbare Zeit**: ein exakt umkehrbarer Automat und ein Maxwell'scher Dämon mit einem Budget an Bits.
- **Ein Labor**: Seed des Tages, Lektionen nach dem Muster „erst vorhersagen, dann ausführen“, der Schmetterlingseffekt, das Observatorium, Rätselporträt und Rätselbohrkern, die Porträtwand.
- **Atlanten**: 16.200 Begegnungen zwischen Gleitern der Regel Life 5766; 250 3D-Regeln nach Gleitern durchsucht.
- **Das klassische Spiel**: B/S-Regeln, RLE, Rückgängig, Auswahl, HashLife auf einer unbegrenzten Ebene.
- **Ein Kern**: Staub und Planeten laufen in Rust, in der Seite über WebAssembly und auf der Kommandozeile.

## Bauen

```bash
git clone https://github.com/chiuta/GENEZA
cd GENEZA
make          # der WebAssembly-Kern und beide Seiten, in dist/
make test     # Rust-Tests, Gleichheit JavaScript = Rust, die Seiten in einem Headless-Chrome
```

Benötigt werden Rust mit dem Target `wasm32-unknown-unknown`, Python 3 und, für die Tests, Node.js (die neueste Version; mindestens 24)
sowie Playwright für Python mit einem Chromium.

## Was wir unterwegs herausgefunden haben

- Von 16.200 Begegnungen zweier Gleiter der Regel Life 5766 sind 5.440 Kollisionen: 75 % löschen sich gegenseitig aus,
  10 % hinterlassen einen einzigen Gleiter, und keine ergibt zwei.
- Von 250 3D-Regeln haben 21 Gleiter; die meisten gehören zu der Familie mit Geburt bei genau 4 Nachbarn.
- Auf dem scherenden Gitter des Sonnensystems haben wir keinen Gleiter und keinen Oszillator gefunden.
- Die automatische Kalibrierung hat die Vielfalt der Systeme nur bescheiden erweitert: von 6–8 Planeten auf 8–13.

## Bekannte Grenzen

- Der Ton und die Sprachsynthese sind nicht durch Tests abgedeckt; das Verhalten auf einem echten Telefon ebenso wenig.
- Die Anwendungen, dieses README, das Benutzerhandbuch und die Präsentationsseite liegen in 27 Sprachen vor; die Übersetzungen außer Rumänisch und Englisch
  sind KI-gestützt und nicht von Muttersprachlern geprüft. In den Anwendungen erscheint eine Meldung ohne Übersetzung auf Englisch.
- Die Sonde im Sonnensystem folgt einfachen Regeln; sie ist kein Gleiter des Automaten.

## Lizenz und Herkunft

Apache-2.0 — siehe [LICENSE](LICENSE) und [NOTICE](NOTICE). Die Clean-Room-Regeln und alles, was herangezogen wurde, stehen in
[CLEANROOM.md](CLEANROOM.md) (auf Rumänisch). Die vollständige Dokumentation findet sich im [rumänischen README](README.md) und im
[Benutzerhandbuch](docs/GUIDE.de.md).

GENEZA ist Teil der App-Familie auf [chiuta.ro](https://chiuta.ro).
