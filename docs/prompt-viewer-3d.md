---
title: Prompt del visor 3D
tags: [docs, 3d]
---

# Prompt: visor 3D embebible

Copiar el bloque que sirva. El corto alcanza si el proyecto ya tiene React/Next; el largo es el spec completo. No asume tema, paleta ni rutas: eso lo define el proyecto destino.

## Versión corta (pegar en el chat del agente)

> Implementá un visor 3D embebible, sin react-three-fiber: un componente cliente con `three` puro.
> Carga modelos `.obj`, `.stl` y `.glb` desde una carpeta pública con `fetch` + loader; centra el modelo por bounding box y lo escala a una dimensión mayor configurable (default 2.2). Mientras carga, o si falla, muestra una malla procedural simple.
> Órbita con arrastre (theta/phi, phi limitado a los polos), zoom con rueda acotado entre un radio mínimo y máximo, rotación automática al soltar, `ResizeObserver` para el tamaño y `devicePixelRatio` con tope 2.
> **El aspecto visual no se hardcodea**: fondo transparente o heredado del contenedor, luces y colores configurables por props o por tokens del tema del proyecto. Nada de fondo negro ni paleta fija por defecto.
> `role="img"` con `aria-label`, `touch-action: none` y limpieza completa (geometrías, materiales, renderer, listeners) al desmontar.
> Dos variantes de layout: pantalla completa y cuadrada. Un solo canvas por página, ninguno en listas.

## Versión larga (spec completo)

**Objetivo.** Mostrar modelos 3D interactivos dentro de un sitio existente, sin dependencias de React para three (nada de `@react-three/fiber` ni `drei`). Un componente reutilizable, cliente, con `three` y sus loaders de `three/examples/jsm/loaders/*`.

**Stack.** `<completar: Next.js / React / Vue / vanilla>`. El comportamiento es el mismo; cambia solo el wrapper de import dinámico y el paso de props.

**Fuera de alcance.** Editor, anotaciones, animaciones del modelo, postprocesado, sombras, toolbar de UI, carga de texturas externas, AR/VR.

**Carga de modelos.**
- Formatos: `obj`, `stl`, `glb`. `glb` conserva los materiales del archivo; `stl` recibe un `MeshStandardMaterial` con color configurable (default gris neutro), roughness 0.4, metalness 0.1.
- Descargar con `fetch` y parsear en memoria (`OBJLoader.parse`, `STLLoader.parse`, `GLTFLoader.parseAsync`), no con loaders que resuelven rutas relativas.
- Anteponer el base path del deploy solo si el proyecto lo necesita.
- Cualquier error o respuesta no-OK devuelve `null` y el visor sigue con la malla de reserva. Sin pantallas de error ni excepciones sin capturar.

**Normalización.** `Box3` sobre el objeto, centrar en el origen (`position = -centro * escala`) y escalar para que la dimensión mayor mida el valor configurado (default 2.2). Vale para modelos de cualquier tamaño y origen.

**Reserva.** Malla procedural simple (torus knot `1, 0.32, 160, 24`) con el material configurado, visible hasta que el modelo real reemplaza al grupo. También es el modo "sin modelo".

**Cámara e interacción.**
- `PerspectiveCamera(45, 1, 0.1, 100)` con órbita manual en coordenadas esféricas: `theta` inicial 0.6, `phi` 1.1, `radio` configurable (default 4.2).
- Arrastre: `pointerdown/move/up/cancel` con `setPointerCapture`; `theta -= dx * 0.006`; `phi` limitado a `0.15..π−0.15`.
- Rueda: `radio *= 1 + deltaY * 0.001`, acotado entre `radioMin` y `radioMax` configurables (default 2.2..8), `preventDefault` con listener `passive: false`.
- Sin arrastre: `theta += 0.008` por frame (rotación automática).
- `ResizeObserver` sobre el contenedor: `renderer.setSize(w, h, false)` y `camera.aspect`.
- `touch-action: none` en el contenedor para que el arrastre no scrollee en móvil.

**Apariencia (todo configurable, nada fijo).**
- Fondo: por defecto **transparente** (`alpha: true` y sin `scene.background`), para que se vea el fondo del contenedor. Aceptar un color opcional por prop; nunca imponer negro.
- Luces: una key, una fill y un ambiente, con colores e intensidades por props. Defaults neutros (blanco cálido / blanco frío / ambiente 0.35). No hardcodear paletas del sitio de origen.
- Material del STL y de la reserva: color por prop.
- Si el proyecto tiene tokens de diseño, tomarlos de ahí; no inventar una paleta nueva.
- `renderer` con `antialias: true` y `setPixelRatio(Math.min(devicePixelRatio, 2))`. Sin sombras por defecto.

**Accesibilidad.** Contenedor con `role="img"` y `aria-label` con el nombre del modelo. El canvas no recibe foco. Respetar `prefers-reduced-motion`: sin rotación automática ni animaciones decorativas.

**Ciclo de vida.** Cancelar el loop, desconectar el observer, quitar listeners, recorrer el grupo y `dispose()` de geometrías y materiales, `renderer.dispose()` y quitar el canvas del DOM. Debe soportar remontaje sin fugas de contexto WebGL.

**Integración.**
- Import dinámico con `ssr: false` solo si el framework es Next; en otros casos, montar en cliente (efecto / `onMounted`).
- Variante pantalla completa: ocupa el contenedor padre.
- Variante cuadrada: `aspect-ratio: 1`, `max-width` configurable (default 560px).
- Regla del sitio: un solo canvas three por página, ninguno en listas/índices.
- Si el visor va dentro de un enlace, navegar solo cuando el pointer se movió menos de 5px entre down y up, y con Enter/Espacio.

**Datos.** El modelo se declara con `ruta` y `formato` (`obj|stl|glb`). El resto de los metadatos (título, técnica, materiales, dimensiones, descripción) son del proyecto, no del visor.

**Opcionales (no incluir salvo que se pidan).** Glitch o distorsión al hacer zoom, alternancia de modelos por recarga, controles de UI, botón de reset de cámara, captura de imagen.

**Criterios de aceptación.**
1. Un `.glb`, un `.obj` y un `.stl` de tamaños y orígenes distintos se ven centrados y del mismo tamaño relativo.
2. Arrastrar orbita sin salir de los polos; la rueda hace zoom sin pasar los límites.
3. Al soltar, el modelo retoma la rotación automática.
4. Redimensionar la ventana no deforma el modelo.
5. Un archivo inexistente deja la malla de reserva, sin errores en consola ni layout roto.
6. El fondo y los colores salen del tema o de las props, no del código del componente.
7. Navegar entre vistas no deja canvas ni contextos WebGL vivos.
8. Teclado: Enter/Espacio funcionan si el visor es un enlace.
9. Build en verde y sin `three` en el bundle del servidor.

## Ver también

- [[docs/diseno|Diseño]] — tema, luces y tokens del sitio.
- [[docs/indice|Mapa de documentación]].
