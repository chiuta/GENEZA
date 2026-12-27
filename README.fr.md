# GENEZA

**Un système solaire né d'un Jeu de la vie — deux applications qui fonctionnent hors ligne, un seul noyau Rust, un laboratoire d'expériences.**

<!-- langbar -->
[Română](README.md) · [English](README.en.md) · Français · [Italiano](README.it.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Magyar](README.hu.md) · [Українська](README.uk.md) · [Romani čhib](README.rmy.md) · [Türkçe](README.tr.md) · [Qırımtatarca](README.crh.md) · [Русский](README.ru.md) · [Српски](README.sr.md) · [Slovenčina](README.sk.md) · [Български](README.bg.md) · [Hrvatski](README.hr.md) · [Ελληνικά](README.el.md) · [ייִדיש](README.yi.md) · [Čeština](README.cs.md) · [Polski](README.pl.md) · [Հայերեն](README.hy.md) · [Русинська](README.rue.md) · [Shqip](README.sq.md) · [Македонски](README.mk.md) · [Esperanto](README.eo.md) · [Latina](README.la.md)
<!-- /langbar -->

Version : 0.1.1 · Dernière mise à jour : 26 décembre 2026 · [geneza.chiuta.ro](https://geneza.chiuta.ro/fr/)

GENEZA part de la règle de Conway et la porte en trois dimensions : un nuage de cellules se rassemble en disque,
allume un soleil, donne naissance à ses planètes et, à la fin, les perd. Sur chaque planète tourne un autre Jeu de la vie.
C'est une implémentation *clean-room*, écrite à partir de zéro, et un **modèle symbolique, pas une simulation physique**.

- **Vie 3D · Le Système solaire** — [ouvrir](https://geneza.chiuta.ro/app/viata3d.html) · un seul fichier HTML, fonctionne hors ligne
- **Jeu de la vie classique** — [ouvrir](https://geneza.chiuta.ro/app/jocul-vietii.html) · un seul fichier HTML, fonctionne hors ligne
- **Outils Rust en ligne de commande** : un recensement de systèmes, une recherche de planeurs 3D, un atlas de collisions, HashLife

Rien ne cherche de nouvelle version tout seul. Seulement à votre demande : le bouton « Rechercher une nouvelle version » des pages (contacte geneza.chiuta.ro) ou la commande `check-update` des outils (contacte api.github.com) ; le serveur contacté voit votre adresse IP.

> État : `0.1.1`. Vérifié automatiquement dans un Chrome sans interface graphique (headless). **Non vérifié :** le son, la voix du narrateur et
> le comportement sur un vrai téléphone.

## Ce que fait le projet

- **Un système solaire issu d'un automate cellulaire** : une grille polaire à 26 voisines, des anneaux qui tournent à des vitesses képlériennes, un potentiel local à la place de la gravité.
- **Des systèmes émergents** : le nombre, la place et la taille des planètes sortent de l'automate ; impacts géants, migration, comètes, lunes.
- **La Vie dans la Vie** : chaque planète porte un Jeu de la vie dont la règle dépend de sa zone thermique ; la vie monte en cinq étapes, portée par la complexité de la surface.
- **La ceinture à l'échelle réelle** : les lacunes de Kirkwood apparaissent d'elles-mêmes à 4:1, 3:1, 5:2, 7:3 et 2:1, et peuvent être écoutées.
- **Un univers rejouable** : `E-4600` désigne partout le même système ; le code emporte aussi vos interventions, sous forme de texte, de code QR ou caché dans une image.
- **Un temps réversible** : un automate exactement réversible et un démon de Maxwell doté d'un budget de bits.
- **Un laboratoire** : graine du jour, leçons « prédire puis exécuter », l'effet papillon, l'observatoire, le portrait et la carotte mystères, le mur de portraits.
- **Des atlas** : 16 200 rencontres entre planeurs de la règle Life 5766 ; 250 règles 3D explorées à la recherche de planeurs.
- **Le jeu classique** : règles B/S, RLE, annulation, sélection, HashLife sur un plan sans bornes.
- **Un seul noyau** : la poussière et les planètes tournent en Rust, dans la page via WebAssembly et en ligne de commande.

## Compilation

```bash
git clone https://github.com/chiuta/GENEZA
cd GENEZA
make          # le noyau WebAssembly et les deux pages, dans dist/
make test     # tests Rust, égalité JavaScript = Rust, les pages dans un Chrome headless
```

Il faut Rust avec la cible `wasm32-unknown-unknown`, Python 3 et, pour les tests, Node.js (la dernière version ; 24 au minimum)
ainsi que Playwright pour Python avec un Chromium.

## Ce que nous avons trouvé en chemin

- Sur 16 200 rencontres entre deux planeurs de la règle Life 5766, 5 440 sont des collisions : 75 % s'annihilent,
  10 % laissent un seul planeur, et aucune n'en donne deux.
- Sur 250 règles 3D, 21 ont des planeurs ; la plupart appartiennent à la famille où la naissance se fait avec exactement 4 voisines.
- Sur la grille cisaillée du système solaire, nous n'avons trouvé ni planeur ni oscillateur.
- L'étalonnage automatique n'a élargi la variété des systèmes que modestement : de 6–8 planètes à 8–13.

## Limites connues

- Le son et la synthèse vocale ne sont pas couverts par les tests ; le comportement sur un vrai téléphone non plus.
- Les applications, ce README, le guide d'utilisation et la page de présentation existent en 27 langues ; les traductions autres que le roumain et l'anglais
  sont assistées par IA et n'ont pas été relues par des locuteurs natifs. Dans les applications, un message sans traduction s'affiche en anglais.
- La sonde du système solaire suit des règles simples ; ce n'est pas un planeur de l'automate.

## Licence et provenance

Apache-2.0 — voir [LICENSE](LICENSE) et [NOTICE](NOTICE). Les règles clean-room et tout ce qui a été consulté se trouvent dans
[CLEANROOM.md](CLEANROOM.md) (en roumain). La documentation complète se trouve dans le [README roumain](README.md) et le
[guide d'utilisation](docs/GUIDE.fr.md).

GENEZA fait partie de la famille d'applications de [chiuta.ro](https://chiuta.ro).
