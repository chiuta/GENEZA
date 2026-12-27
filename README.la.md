# GENEZA

**Systema solare e Ludo Vitae enatum — duo programmata quae sine interreti operantur, unus nucleus Rust, laboratorium experimentorum.**

<!-- langbar -->
[Română](README.md) · [English](README.en.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Magyar](README.hu.md) · [Українська](README.uk.md) · [Romani čhib](README.rmy.md) · [Türkçe](README.tr.md) · [Qırımtatarca](README.crh.md) · [Русский](README.ru.md) · [Српски](README.sr.md) · [Slovenčina](README.sk.md) · [Български](README.bg.md) · [Hrvatski](README.hr.md) · [Ελληνικά](README.el.md) · [ייִדיש](README.yi.md) · [Čeština](README.cs.md) · [Polski](README.pl.md) · [Հայերեն](README.hy.md) · [Русинська](README.rue.md) · [Shqip](README.sq.md) · [Македонски](README.mk.md) · [Esperanto](README.eo.md) · Latina
<!-- /langbar -->

Versio: 0.1.1 · Novissime renovata: die 26 Decembris 2026 · [geneza.chiuta.ro](https://geneza.chiuta.ro/la/)

GENEZA a regula Conwayi proficiscitur eamque in tres dimensiones profert: nubes cellularum in discum cogitur,
solem accendit, planetas suos gignit et ad extremum amittit. In unoquoque planeta alius Ludus Vitae currit.
Opus est *clean-room*, ab initio scriptum, et **exemplar symbolicum, non simulatio physica**.

- **Vita 3D · Systema Solare** — [aperi](https://geneza.chiuta.ro/app/viata3d.html) · unus fasciculus HTML, sine interreti operatur
- **Ludus Vitae classicus** — [aperi](https://geneza.chiuta.ro/app/jocul-vietii.html) · unus fasciculus HTML, sine interreti operatur
- **Instrumenta lineae iussorum lingua Rust scripta**: census systematum, quaestio figurarum labentium 3D, atlas collisionum, HashLife

Nihil sua sponte novam editionem quaerit. Tantum te rogante: bulla „Novam editionem quaere” in paginis (geneza.chiuta.ro adit) aut mandatum `check-update` instrumentorum (api.github.com adit); servitrum inscriptionem tuam IP videt.

> Status: `0.1.1`. Automate inspectum in Chrome sine facie visibili (headless). **Non probata:** sonus, vox narratoris et
> quomodo res in vero telephono se habeat.

## Quid faciat

- **Systema solare ex automato cellulari**: craticula polaris cum 26 vicinis, anuli qui celeritatibus Keplerianis vertuntur, potentiale locale pro gravitate.
- **Systemata emergentia**: numerus, locus et magnitudo planetarum ex automato ipso prodeunt; impactus ingentes, migratio, cometae, lunae.
- **Vita in Vita**: unusquisque planeta Ludum Vitae gerit, cuius regula e zona thermica pendet; vita per quinque gradus ascendit, complexitate superficiei impulsa.
- **Cingulum vera mensura**: lacunae Kirkwoodianae sua sponte apparent ad 4:1, 3:1, 5:2, 7:3 et 2:1, et audiri possunt.
- **Universum quod iterari potest**: `E-4600` idem systema ubique est; codex etiam mutationes tuas secum fert, ut textum, ut codicem QR, vel in imagine abditas.
- **Tempus reversibile**: automatum exacte reversibile et daemon Maxwellianus certo bitorum numero concesso.
- **Laboratorium**: semen diei, lectiones «prius praedic, deinde age», effectus papilionis, observatorium, imago arcana et specimen terebratum arcanum, paries imaginum.
- **Atlantes**: 16,200 occursus figurarum labentium regulae Life 5766; 250 regulae 3D in quibus figurae labentes quaesitae sunt.
- **Ludus classicus**: regulae B/S, RLE, revocatio, selectio, HashLife in plano infinito.
- **Unus nucleus**: pulvis et planetae lingua Rust reguntur, in pagina per WebAssembly et in linea iussorum.

## Aedificatio

```bash
git clone https://github.com/chiuta/GENEZA
cd GENEZA
make          # nucleus WebAssembly et ambae paginae, in dist/
make test     # probationes Rust, aequalitas JavaScript = Rust, paginae in Chrome headless
```

Opus est Rust cum meta `wasm32-unknown-unknown`, Python 3 et, ad probationes, Node.js (novissima versione; saltem 24)
et Playwright pro Python cum Chromium.

## Quae in itinere invenimus

- Ex 16,200 occursibus duarum figurarum labentium regulae Life 5766, 5,440 collisiones sunt: 75% se invicem delent,
  10% unam figuram labentem relinquunt, nulla duas edit.
- Ex 250 regulis 3D, 21 figuras labentes habent; pleraeque ad eam familiam pertinent in qua cellula cum 4 omnino vicinis nascitur.
- In craticula fluenti systematis solaris nullam figuram labentem, nullum oscillatorem invenimus.
- Calibratio automata varietatem systematum modice tantum auxit: a 6–8 planetis ad 8–13.

## Fines noti

- Sonus et synthesis vocis probationibus non comprehenduntur; neque quomodo res in vero telephono se habeat.
- Programmata, hoc README, enchiridion usoris et pagina praesentationis in 27 linguis sunt; versiones, praeter Dacoromanicam et Anglicam,
  ope intellegentiae artificialis factae sunt neque ab iis, quibus hae linguae patriae sunt, recognitae. In programmatibus, nuntius versione carens Anglice ostenditur.
- Sonda in systemate solari regulas simplices sequitur; figura labens automati non est.

## Licentia et origo

Apache-2.0 — vide [LICENSE](LICENSE) et [NOTICE](NOTICE). Regulae clean-room et omnia quae consulta sunt in
[CLEANROOM.md](CLEANROOM.md) (Dacoromanice) inveniuntur. Documenta plena sunt in [README Dacoromanico](README.md) et in
[enchiridio usoris](docs/GUIDE.la.md).

GENEZA pars est familiae programmatum apud [chiuta.ro](https://chiuta.ro).
