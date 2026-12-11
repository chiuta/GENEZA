# GENEZA — user guide

[Română](GHID.md) · English

Version: 0.1.0 · Last updated: 11 December 2026

## In short

GENEZA has two pages. Both work offline: you can save them and open them from disk.

- **Life 3D** shows a solar system as a cellular automaton. It is not physics: it is a symbolic model.
- **Game of Life** is Conway's classic automaton, on a flat grid.

The interface is in Romanian by default; the **English** button at the top switches it.

## Life 3D

### First steps

1. Let the “Our system” scene run, or jump to an epoch from the row under the scene.
2. Drag the scene to rotate it. The wheel or the “Zoom” slider brings it closer.
3. Tap a planet: you see its surface, its sky and its core sample.
4. “Emergent system” + “New seed” gives you a different system every time.

### The scenes

| Scene | What you see |
|---|---|
| Our system | the eight planets, put in their places; dust, Sun and belt come out of the automaton |
| Emergent system | planets appear by themselves; every seed gives another system |
| Reversible time | a cloud that can be run backwards to its starting state |
| Expanding space | the grid dilates until the universe freezes |
| 3D glider | genuine gliders of a 3D automaton on a cubic grid |

### The epochs

Nebula → disc → the Sun ignites → stable system → red giant → white dwarf. Epochs do not come at fixed generations:
the Sun ignites once it has gathered enough mass, and the system becomes stable once the disc has cleared.

### Planets and life

- The surface rule depends on the zone: hot, temperate (Conway's rule) or frozen.
- On temperate planets life climbs through stages: Cell, Creature, Tribe, Civilisation, Space.
- It climbs fastest when the surface holds patterns that **persist and move**. A frozen surface barely climbs;
  so does a chaotic one. The “complexity” figure under the globe shows where you are (around 0.25 is best).
- Draw on the planet's map or paste an RLE pattern. “Prophecy” tells you the pattern's fate.

### The universe code

`E-4600` means the emergent scene, seed 4600. `-T` turns on relativistic time, `-V` the calibrated variety,
`-P3` picks the third planet. The same code gives the same universe on any device. “Replayable universe” adds your
interventions; “Portrait” hides them inside an image.

### The laboratory

| Experiment | What you do |
|---|---|
| Seed of the day | the same universe for everyone; the goal is the Space stage in as few generations as possible; the score is verified by replay |
| Predict, then run | six questions; you answer first, then the automaton checks |
| The butterfly effect | the same universe twice, with a single cell changed |
| The observatory | a hidden system; count the planets from the light curve and find a period by folding it |
| Mystery portrait and core | read the history of a system or a planet from a single image |
| The demon you steer | in “Reversible time”, move cells on a budget of 600 bits |
| The wall of portraits | many systems side by side; tap one to visit it |
| The collision atlas | pick a reaction between two gliders and watch it |
| The atlas of rules | tap a 3D rule to see its glider |

### Sound and voice

“Sound” turns births and orbits into notes. “Listen to the belt” plays the belt's rings. “Narrator” reads events
aloud with the browser's voice. None of these has been checked by ear yet.

## Classic Game of Life

- Drag on the grid to draw or erase cells; “Play” runs, “Step” advances one generation, “Back” undoes.
- “Rule” takes any rule in B/S notation (for example `B36/S23`).
- “Import RLE” and “Export RLE” exchange patterns with other programs.
- “Jump on an unbounded plane” uses HashLife: a million generations in an instant, without the grid's edges.

## Frequent questions

**Why does my system have a different number of planets than the census says?** The census counts at the start of
the stable phase; after that planets can be engulfed.

**Why does no civilisation appear?** Life needs a planet in the habitable zone and an active surface. Draw a few
gliders on it.

**Does it work on a phone?** The page fits narrow screens, but it has not been tried on a real phone.
