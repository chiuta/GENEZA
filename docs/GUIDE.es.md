# GENEZA — guía de usuario

[Română](GHID.md) · [English](GUIDE.en.md)

Versión: 0.1.0 · Última actualización: 11 de diciembre de 2026

## En resumen

GENEZA tiene dos páginas. Las dos funcionan sin conexión: puedes guardarlas y abrirlas desde el disco.

- **Vida 3D** muestra un sistema solar como autómata celular. No es física: es un modelo simbólico.
- **Juego de la vida** es el autómata clásico de Conway, en una rejilla plana.

El idioma de la interfaz se elige en la lista de la parte superior de la página.

## Vida 3D

### Primeros pasos

1. Deja correr la escena “Nuestro sistema”, o salta a una época desde la fila que hay bajo la escena.
2. Arrastra la escena para girarla. La rueda o el control deslizante “Zoom” la acerca.
3. Toca un planeta: ves su superficie, su cielo y su testigo.
4. “Sistema emergente” + “Nueva semilla” te da cada vez un sistema distinto.

### Las escenas

| Escena | Qué ves |
|---|---|
| Nuestro sistema | los ocho planetas, puestos en su sitio; el polvo, el Sol y el cinturón salen del autómata |
| Sistema emergente | los planetas aparecen solos; cada semilla da otro sistema |
| Tiempo reversible | una nube que puede recorrerse hacia atrás hasta su estado de partida |
| Espacio en expansión | la rejilla se dilata hasta que el universo se congela |
| Planeador 3D | planeadores auténticos de un autómata 3D en una rejilla cúbica |

### Las épocas

Nebulosa → disco → el Sol se enciende → sistema estable → gigante roja → enana blanca. Las épocas no llegan en generaciones fijas:
el Sol se enciende cuando ha reunido masa suficiente, y el sistema se vuelve estable cuando el disco se ha limpiado.

### Los planetas y la vida

- La regla de la superficie depende de la zona: caliente, templada (regla de Conway) o helada.
- En los planetas templados la vida asciende por etapas: Célula, Criatura, Tribu, Civilización, Espacio.
- Asciende más deprisa cuando la superficie tiene patrones que **persisten y se mueven**. Una superficie congelada apenas asciende;
  una caótica, tampoco. La cifra “complejidad” bajo el globo indica dónde estás (alrededor de 0,25 es lo mejor).
- Dibuja en el mapa del planeta o pega un patrón RLE. “Profecía” te dice el destino del patrón.

### El código del universo

`E-4600` significa la escena emergente, semilla 4600. `-T` activa el tiempo relativista, `-V` la variedad calibrada,
`-P3` elige el tercer planeta. El mismo código da el mismo universo en cualquier dispositivo. “Universo repetible” añade tus
intervenciones; “Retrato” las oculta dentro de una imagen.

### El laboratorio

| Experimento | Qué haces |
|---|---|
| Semilla del día | el mismo universo para todos; el objetivo es la etapa Espacio en el menor número posible de generaciones; la puntuación se verifica volviendo a ejecutarla |
| Predice y luego ejecuta | seis preguntas; primero respondes tú, después el autómata comprueba |
| El efecto mariposa | el mismo universo dos veces, con una sola célula cambiada |
| El observatorio | un sistema oculto; cuenta los planetas a partir de la curva de luz y encuentra un período plegándola |
| Retrato y testigo misteriosos | lee la historia de un sistema o de un planeta a partir de una sola imagen |
| El demonio que diriges tú | en “Tiempo reversible”, mueve células con un presupuesto de 600 bits |
| El muro de retratos | muchos sistemas uno al lado de otro; toca uno para visitarlo |
| El atlas de colisiones | elige una reacción entre dos planeadores y mírala |
| El atlas de reglas | toca una regla 3D para ver su planeador |

### Sonido y voz

“Sonido” convierte nacimientos y órbitas en notas. “Escuchar el cinturón” hace sonar los anillos del cinturón. “Narrador” lee los sucesos
en voz alta con la voz del navegador. Nada de esto se ha comprobado todavía de oído.

## Juego de la vida clásico

- Arrastra sobre la rejilla para dibujar o borrar células; “Reproducir” pone en marcha la ejecución, “Paso” avanza una generación, “Atrás” deshace.
- “Regla” admite cualquier regla en notación B/S (por ejemplo `B36/S23`).
- “Importar RLE” y “Exportar RLE” intercambian patrones con otros programas.
- “Salto en un plano ilimitado” usa HashLife: un millón de generaciones en un instante, sin los bordes de la rejilla.

## Preguntas frecuentes

**¿Por qué mi sistema tiene un número de planetas distinto del que dice el censo?** El censo cuenta al inicio
de la fase estable; después los planetas pueden ser engullidos.

**¿Por qué no aparece ninguna civilización?** La vida necesita un planeta en la zona habitable y una superficie activa. Dibuja en ella unos cuantos
planeadores.

**¿Funciona en un teléfono?** La página se adapta a pantallas estrechas, pero no se ha probado en un teléfono real.
