# GENEZA — guide d'utilisation

[Română](GHID.md) · [English](GUIDE.en.md)

Version : 0.1.0 · Dernière mise à jour : 11 décembre 2026

## En bref

GENEZA comprend deux pages. Toutes deux fonctionnent hors ligne : vous pouvez les enregistrer et les ouvrir depuis le disque.

- **Vie 3D** montre un système solaire sous la forme d'un automate cellulaire. Ce n'est pas de la physique : c'est un modèle symbolique.
- **Jeu de la vie** est l'automate classique de Conway, sur une grille plane.

La langue de l'interface se choisit dans la liste située en haut de la page.

## Vie 3D

### Premiers pas

1. Laissez tourner la scène “Notre système”, ou sautez à une époque depuis la rangée située sous la scène.
2. Faites glisser la scène pour la faire tourner. La molette ou le curseur “Zoom” la rapproche.
3. Touchez une planète : vous voyez sa surface, son ciel et sa carotte.
4. “Système émergent” + “Nouvelle graine” vous donne chaque fois un système différent.

### Les scènes

| Scène | Ce que vous voyez |
|---|---|
| Notre système | les huit planètes, mises à leur place ; la poussière, le Soleil et la ceinture sortent de l'automate |
| Système émergent | les planètes apparaissent d'elles-mêmes ; chaque graine donne un autre système |
| Temps réversible | un nuage que l'on peut faire remonter jusqu'à son état de départ |
| Espace en expansion | la grille se dilate jusqu'à ce que l'univers se fige |
| Planeur 3D | de véritables planeurs d'un automate 3D sur une grille cubique |

### Les époques

Nébuleuse → disque → le Soleil s'allume → système stable → géante rouge → naine blanche. Les époques n'arrivent pas à des générations fixes :
le Soleil s'allume lorsqu'il a rassemblé assez de masse, et le système devient stable lorsque le disque est nettoyé.

### Les planètes et la vie

- La règle de la surface dépend de la zone : chaude, tempérée (règle de Conway) ou gelée.
- Sur les planètes tempérées, la vie monte par stades : Cellule, Créature, Tribu, Civilisation, Espace.
- Elle monte le plus vite quand la surface porte des motifs qui **persistent et se déplacent**. Une surface figée monte à peine ;
  une surface chaotique aussi. Le chiffre “complexité” sous le globe montre où vous en êtes (autour de 0,25, c'est le mieux).
- Dessinez sur la carte de la planète ou collez un motif RLE. “Prophétie” vous annonce le destin du motif.

### Le code de l'univers

`E-4600` désigne la scène émergente, graine 4600. `-T` active le temps relativiste, `-V` la variété étalonnée,
`-P3` choisit la troisième planète. Le même code donne le même univers sur n'importe quel appareil. “Univers rejouable” ajoute vos
interventions ; “Portrait” les cache dans une image.

### Le laboratoire

| Expérience | Ce que vous faites |
|---|---|
| Graine du jour | le même univers pour tout le monde ; le but est le stade Espace en aussi peu de générations que possible ; le score est vérifié en rejouant |
| Prédire, puis exécuter | six questions ; vous répondez d'abord, puis l'automate vérifie |
| L'effet papillon | le même univers deux fois, avec une seule cellule modifiée |
| L'observatoire | un système caché ; comptez les planètes d'après la courbe de lumière et trouvez une période en la repliant |
| Portrait et carotte mystères | lisez l'histoire d'un système ou d'une planète à partir d'une seule image |
| Le démon que vous pilotez | dans “Temps réversible”, déplacez des cellules avec un budget de 600 bits |
| Le mur de portraits | de nombreux systèmes côte à côte ; touchez-en un pour le visiter |
| L'atlas des collisions | choisissez une réaction entre deux planeurs et regardez-la |
| L'atlas des règles | touchez une règle 3D pour voir son planeur |

### Son et voix

“Son” transforme les naissances et les orbites en notes. “Écouter la ceinture” joue les anneaux de la ceinture. “Narrateur” lit les événements
à voix haute avec la voix du navigateur. Rien de tout cela n'a encore été vérifié à l'oreille.

## Jeu de la vie classique

- Faites glisser sur la grille pour dessiner ou effacer des cellules ; “Lecture” lance l'exécution, “Pas” avance d'une génération, “Retour” annule.
- “Règle” accepte n'importe quelle règle en notation B/S (par exemple `B36/S23`).
- “Importer RLE” et “Exporter RLE” échangent des motifs avec d'autres programmes.
- “Saut sur un plan sans bornes” utilise HashLife : un million de générations en un instant, sans les bords de la grille.

## Questions fréquentes

**Pourquoi mon système n'a-t-il pas le nombre de planètes qu'indique le recensement ?** Le recensement compte au début de
la phase stable ; ensuite, des planètes peuvent être englouties.

**Pourquoi aucune civilisation n'apparaît-elle ?** La vie a besoin d'une planète dans la zone habitable et d'une surface active. Dessinez-y quelques
planeurs.

**Est-ce que cela fonctionne sur un téléphone ?** La page s'adapte aux écrans étroits, mais elle n'a pas été essayée sur un vrai téléphone.
