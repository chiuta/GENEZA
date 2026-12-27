# GENEZA

**A solar system grown from a Game of Life — two apps that work offline, one Rust core, a laboratory of experiments.**

<!-- langbar -->
[Română](README.md) · English · [Français](README.fr.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Magyar](README.hu.md) · [Українська](README.uk.md) · [Romani čhib](README.rmy.md) · [Türkçe](README.tr.md) · [Qırımtatarca](README.crh.md) · [Русский](README.ru.md) · [Српски](README.sr.md) · [Slovenčina](README.sk.md) · [Български](README.bg.md) · [Hrvatski](README.hr.md) · [Ελληνικά](README.el.md) · [ייִדיש](README.yi.md) · [Čeština](README.cs.md) · [Polski](README.pl.md) · [Հայերեն](README.hy.md) · [Русинська](README.rue.md) · [Shqip](README.sq.md) · [Македонски](README.mk.md) · [Esperanto](README.eo.md) · [Latina](README.la.md)
<!-- /langbar -->

Version: 0.1.1 · Last updated: 26 December 2026 · [geneza.chiuta.ro](https://geneza.chiuta.ro/en/)

GENEZA starts from Conway's rule and takes it into three dimensions: a cloud of cells gathers into a disc,
lights a sun, gives birth to its planets and, in the end, loses them. On every planet another Game of Life is running.
It is a *clean-room* implementation, written from scratch, and a **symbolic model, not a physics simulation**.

- **Life 3D · The Solar System** — [open](https://geneza.chiuta.ro/app/viata3d.html) · a single HTML file, works offline
- **Classic Game of Life** — [open](https://geneza.chiuta.ro/app/jocul-vietii.html) · a single HTML file, works offline
- **Rust command-line tools**: a census of systems, a 3D glider search, a collision atlas, HashLife

Nothing looks for a new version on its own. Only when you ask: the “Check for new version” button in the pages (contacts geneza.chiuta.ro) or the tools’ `check-update` command (contacts api.github.com); the server contacted sees your IP address.

> Status: `0.1.1`. Checked automatically in a headless Chrome. **Not verified:** the sound, the narrator's voice and
> behaviour on a real phone.

## What it does

- **A solar system from a cellular automaton**: a polar grid with 26 neighbours, rings that turn at Keplerian speeds, a local potential in place of gravity.
- **Emergent systems**: the number, place and size of the planets come out of the automaton; giant impacts, migration, comets, moons.
- **Life within Life**: every planet carries a Game of Life whose rule depends on its thermal zone; life climbs through five stages, driven by the complexity of the surface.
- **The belt at true scale**: the Kirkwood gaps appear by themselves at 4:1, 3:1, 5:2, 7:3 and 2:1, and can be listened to.
- **A replayable universe**: `E-4600` is the same system everywhere; the code also carries your interventions, as text, a QR code or hidden in an image.
- **Reversible time**: an exactly reversible automaton and a Maxwell's demon on a budget of bits.
- **A laboratory**: seed of the day, predict-then-run lessons, the butterfly effect, the observatory, mystery portrait and core, the wall of portraits.
- **Atlases**: 16,200 encounters between gliders of the Life 5766 rule; 250 3D rules searched for gliders.
- **The classic game**: B/S rules, RLE, undo, selection, HashLife on an unbounded plane.
- **One core**: dust and planets run in Rust, in the page through WebAssembly and on the command line.

## Build

```bash
git clone https://github.com/chiuta/GENEZA
cd GENEZA
make          # the WebAssembly core and both pages, in dist/
make test     # Rust tests, JavaScript = Rust equality, the pages in a headless Chrome
```

It needs Rust with the `wasm32-unknown-unknown` target, Python 3 and, for the tests, Node.js (latest; 24 at least)
and Playwright for Python with a Chromium.

## What we found along the way

- Of 16,200 encounters between two gliders of the Life 5766 rule, 5,440 are collisions: 75% annihilate,
  10% leave a single glider, and none yields two.
- Of 250 3D rules, 21 have gliders; most belong to the family with birth at exactly 4 neighbours.
- On the shearing grid of the solar system we found no glider and no oscillator.
- Automatic calibration widened the variety of systems only modestly: from 6–8 planets to 8–13.

## Known limits

- The sound and speech synthesis are not covered by tests; neither is behaviour on a real phone.
- The apps, this README, the user guide and the presentation page are in 27 languages; translations other than Romanian and English
  are AI-assisted and not reviewed by native speakers. In the apps, a message without a translation falls back to English.
- The probe in the solar system follows simple rules; it is not a glider of the automaton.

## Licence and provenance

Apache-2.0 — see [LICENSE](LICENSE) and [NOTICE](NOTICE). The clean-room rules and everything that was consulted are in
[CLEANROOM.md](CLEANROOM.md) (in Romanian). The full documentation is in the [Romanian README](README.md) and the
[user guide](docs/GUIDE.en.md).

GENEZA is part of the family of apps at [chiuta.ro](https://chiuta.ro).
