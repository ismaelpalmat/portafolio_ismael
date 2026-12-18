---
title: Guía de diseño
tags: [docs, diseno]
---

# Guía de diseño

Estética: oscuro global (`#0a0a0f`), tipografía futurista solo en títulos (Space Grotesk) + Inter en cuerpo, menús translúcidos superpuestos, hovers con movimiento, haces de luz laterales.

## Clases (en `src/app/globals.css`)

- `.menu-blur` barra fija oscura translúcida; `.nav-enlaces` centro; `.interruptor` ES/EN a la derecha; `.marca` nombre + `.marca-foto` retrato que sigue al puntero.
- Home: `.home-viewport` (encaja en 100dvh en desktop), `.home-oscura`, `.heroe-3d` a pantalla completa, `.visor`, `.focos` con `.foco-izq` (verde) y `.foco-der` (violeta).
- Índices: `.indice` (1080px), `.grupos`, `.tarjetas` (grilla 2 col móvil, 4 col desktop), `.tarjeta-hover`, `.placeholder`.
- Ficha: `.ficha`, `.carrusel`, `.flecha`, `.contador`, `.overlay`, `.ficha-datos`, `.anterior-siguiente`.
- `.pie` barra inferior oscura con © + año dinámico.

## 3D

`Viewer3D` (cliente, `ssr:false`): auto-rotación, órbita con arrastre, zoom con rueda, 2 SpotLight + ambiente. Easter egg solo en home (`glitchZoom`): 4 variantes de color sin repetir al arrastrar o zoomear. El título de la home tiene su propio glitch RGB (clase `.glitch`, respeta `prefers-reduced-motion`).

Ficha 3D estándar (`.ficha-3d-estandar`): visor cuadrado, `FichaDatos` fijo en la columna de datos e imagen `public/thumbs/<slug>.png` debajo del visor (en móvil, después de los datos); si la obra define `imagen`, se muestra esa (a ancho completo de la columna, `.ficha-3d-imagen-ancha`). El botón de pantalla completa sigue cubriendo la ventana. `/demo-pili` usa la maqueta a pantalla completa anterior (`.ficha-3d`).

Bitácora 3D (`.bitacora`): sección opcional debajo de la imagen de la ficha, a todo el ancho de la grilla (`grid-column: 1 / -1`), columna de lectura centrada de máximo 820px. Bloques `.bitacora-seccion` (título y párrafos) y `.bitacora-foto` (`figure` con imagen ancho completo y `figcaption` opcional). Hereda el tema claro/oscuro.

## Pendientes visuales

- Revisión real en navegador y móvil (todo se verificó en código + SSR).
- Ajuste fino de tamaños del modelo y textos superpuestos.
- Fotos reales y modelos OBJ/STL del artista.

## Ver también

- [[docs/contenido|Contenido]] — dónde viven obras, fotos y modelos.
- [[docs/prompt-viewer-3d|Prompt del visor 3D]] — spec del visor reutilizable.
- [[docs/indice|Mapa de documentación]].
