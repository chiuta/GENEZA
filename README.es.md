# GENEZA

**Un sistema solar crecido a partir de un Juego de la vida — dos aplicaciones que funcionan sin conexión, un solo núcleo en Rust, un laboratorio de experimentos.**

<!-- langbar -->
[Română](README.md) · [English](README.en.md) · [Français](README.fr.md) · [Italiano](README.it.md) · Español · [Português](README.pt.md) · [Deutsch](README.de.md) · [Magyar](README.hu.md) · [Українська](README.uk.md) · [Romani čhib](README.rmy.md) · [Türkçe](README.tr.md) · [Qırımtatarca](README.crh.md) · [Русский](README.ru.md) · [Српски](README.sr.md) · [Slovenčina](README.sk.md) · [Български](README.bg.md) · [Hrvatski](README.hr.md) · [Ελληνικά](README.el.md) · [ייִדיש](README.yi.md) · [Čeština](README.cs.md) · [Polski](README.pl.md) · [Հայերեն](README.hy.md) · [Русинська](README.rue.md) · [Shqip](README.sq.md) · [Македонски](README.mk.md) · [Esperanto](README.eo.md) · [Latina](README.la.md)
<!-- /langbar -->

Versión: 0.1.1 · Última actualización: 26 de diciembre de 2026 · [geneza.chiuta.ro](https://geneza.chiuta.ro/es/)

GENEZA parte de la regla de Conway y la lleva a tres dimensiones: una nube de células se reúne en un disco,
enciende un sol, da a luz a sus planetas y, al final, los pierde. En cada planeta corre otro Juego de la vida.
Es una implementación *clean-room*, escrita desde cero, y un **modelo simbólico, no una simulación física**.

- **Vida 3D · El Sistema Solar** — [abrir](https://geneza.chiuta.ro/app/viata3d.html) · un solo archivo HTML, funciona sin conexión
- **Juego de la vida clásico** — [abrir](https://geneza.chiuta.ro/app/jocul-vietii.html) · un solo archivo HTML, funciona sin conexión
- **Herramientas Rust de línea de comandos**: un censo de sistemas, una búsqueda de planeadores 3D, un atlas de colisiones, HashLife

Nada busca por sí solo una versión nueva. Solo cuando tú lo pides: el botón «Buscar nueva versión» de las páginas (contacta con geneza.chiuta.ro) o el comando `check-update` de las herramientas (contacta con api.github.com); el servidor contactado ve tu dirección IP.

> Estado: `0.1.1`. Comprobado automáticamente en un Chrome sin interfaz gráfica (headless). **No verificado:** el sonido, la voz del narrador y
> el comportamiento en un teléfono real.

## Qué hace

- **Un sistema solar a partir de un autómata celular**: una rejilla polar con 26 vecinas, anillos que giran a velocidades keplerianas, un potencial local en lugar de la gravedad.
- **Sistemas emergentes**: el número, el lugar y el tamaño de los planetas salen del autómata; impactos gigantes, migración, cometas, lunas.
- **Vida dentro de la Vida**: cada planeta lleva un Juego de la vida cuya regla depende de su zona térmica; la vida asciende por cinco etapas, impulsada por la complejidad de la superficie.
- **El cinturón a escala real**: los huecos de Kirkwood aparecen solos en 4:1, 3:1, 5:2, 7:3 y 2:1, y se pueden escuchar.
- **Un universo repetible**: `E-4600` es el mismo sistema en todas partes; el código lleva también tus intervenciones, como texto, como código QR u oculto en una imagen.
- **Tiempo reversible**: un autómata exactamente reversible y un demonio de Maxwell con un presupuesto de bits.
- **Un laboratorio**: semilla del día, lecciones de «predice y luego ejecuta», el efecto mariposa, el observatorio, el retrato y el testigo misteriosos, el muro de retratos.
- **Atlas**: 16 200 encuentros entre planeadores de la regla Life 5766; 250 reglas 3D examinadas en busca de planeadores.
- **El juego clásico**: reglas B/S, RLE, deshacer, selección, HashLife en un plano ilimitado.
- **Un solo núcleo**: el polvo y los planetas corren en Rust, en la página mediante WebAssembly y en la línea de comandos.

## Compilación

```bash
git clone https://github.com/chiuta/GENEZA
cd GENEZA
make          # el núcleo WebAssembly y las dos páginas, en dist/
make test     # pruebas de Rust, igualdad JavaScript = Rust, las páginas en un Chrome headless
```

Hace falta Rust con el destino `wasm32-unknown-unknown`, Python 3 y, para las pruebas, Node.js (la última versión; 24 como mínimo)
y Playwright para Python con un Chromium.

## Lo que averiguamos por el camino

- De 16 200 encuentros entre dos planeadores de la regla Life 5766, 5440 son colisiones: el 75 % se aniquila,
  el 10 % deja un solo planeador, y ninguna da dos.
- De 250 reglas 3D, 21 tienen planeadores; la mayoría pertenece a la familia con nacimiento con exactamente 4 vecinas.
- En la rejilla con cizalladura del sistema solar no encontramos ningún planeador ni ningún oscilador.
- La calibración automática amplió la variedad de sistemas solo de forma modesta: de 6–8 planetas a 8–13.

## Límites conocidos

- El sonido y la síntesis de voz no están cubiertos por las pruebas; tampoco el comportamiento en un teléfono real.
- Las aplicaciones, este README, la guía de usuario y la página de presentación están en 27 idiomas; las traducciones distintas del rumano y el inglés
  están asistidas por IA y no han sido revisadas por hablantes nativos. En las aplicaciones, un mensaje sin traducción se muestra en inglés.
- La sonda del sistema solar sigue reglas sencillas; no es un planeador del autómata.

## Licencia y procedencia

Apache-2.0 — véanse [LICENSE](LICENSE) y [NOTICE](NOTICE). Las reglas clean-room y todo lo que se consultó están en
[CLEANROOM.md](CLEANROOM.md) (en rumano). La documentación completa está en el [README en rumano](README.md) y en la
[guía de usuario](docs/GUIDE.es.md).

GENEZA forma parte de la familia de aplicaciones de [chiuta.ro](https://chiuta.ro).
