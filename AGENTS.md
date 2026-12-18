<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Guía de agentes — portafolio vitrina

Leer primero: `README.md`, `docs/indice.md`, `docs/contenido.md` y `node_modules/next/dist/docs/` antes de tocar código Next.

Estado: sitio en construcción. Las obras son `test_N`, las fichas muestran el tipo de dato y el shop tiene montos `—`. Producción: https://ismael.palmatellez.cl

## Entorno Windows

- PowerShell 5.1 con `npm.cmd` (nunca `npm` ni `npm.ps1`).
- Archivos nuevos en UTF-8 SIN BOM con saltos LF (el BOM rompe eslint).
- Tests: `node --test tests/*.test.ts`. Verificación total: verify + typecheck + lint + build.
- El primer `next build` o `next dev` puede detenerse con el aviso de seguridad de Next 16.4; reintentar el mismo comando lo continúa.

## Reglas del sitio (las cuida `scripts/verify.mjs`)

- Bilingüe simétrico: todo texto visible en `{es,en}`; solo slug, año y nombres propios son neutros.
- Prohibida la compra online: sin carrito, checkout, pagos ni formularios. `shop` es la excepción para mostrar piezas y precios. Sin secciones media/textos.
- La ficha de obra al enmarcar (disponibilidad y monto) no está activa en la ficha real: el mapa de datos está vacío. Se ve solo en el demo `/demo-pili`, con datos de ejemplo y `noindex`. Sin pasarela de pago; en el código usar `monto` y `disponible` (el verificador bloquea las palabras comerciales).
- Tipos `pintura|dibujo|3d`. Periodos con en-dash: 2026, 2024–25, 2022–23, 2020–21, 2018–19.
- La ruta 3D es `/tresde`, nunca `/3d`; la tienda es `/shop`. La home enlaza a la única obra con `destacada:true` a través del propio 3D (`HomeHero3D`), sin CTA.
- Las obras usan nombres de prueba `test_N` y slugs `test-N`; no reintroducir nombres inventados. La destacada es `Flower_scene` (`/obra/flower-scene`), una obra 3D.
- En construcción: los campos de ficha muestran el tipo de dato (`Técnica`/`Technique`, `Materiales`/`Materials`, `Medidas`/`Dimensions`, `Descripción`/`Description`); no usar datos inventados. El año y el periodo se mantienen.
- Evitar la palabra `media` en textos EN (el verificador la bloquea); usar `disciplines` u otra similar.
- Máximo un canvas three por página; nada de canvas en listas; 3D solo en cliente con `dynamic` y `ssr:false`. Excepción transitoria: el retrato 3D al hover del nombre, que se desmonta al salir.
- El visor usa `touch-action: pan-y`: en móvil el swipe vertical hace scroll y el horizontal gira la figura.
- CI (`.github/workflows/pages.yml`): corre verify, lint, tests y build antes de publicar; si una revisión falla, no se publica.
- Export estático para GitHub Pages: `output:export` + `trailingSlash` + `images.unoptimized` en `next.config.mjs`; `generateStaticParams` en locales y slugs; sin middleware (no corre en export); sin base path (dominio propio en la raíz). La raíz redirige a `/es/` con script, porque `redirect()` no corre en export.
- Home sin scroll y pie pegado al viewport: `home-viewport` mide `100dvh`, la sección `home-oscura` flexiona y el pie queda al fondo. En la home solo se ve el título (sin subtítulo ni CTA).
- En móvil el menú es fijo y las páginas internas llevan `padding-top` (4.5rem) para no quedar debajo.

## Menú, tema y 3D

- Menú fijo translúcido en todos los tamaños. Escritorio: enlaces en línea y juntos (`gap` 0.8rem) con el nombre aislado a la izquierda. Móvil (<768px): nombre + sol/luna + ES/EN + hamburguesa; el panel de enlaces se despliega debajo (`MenuMovil`) y cierra al navegar o con Escape.
- Tema claro por defecto y oscuro con `data-tema` en `<html>`; la elección se guarda en `vitrina-tema-v2` (cambiar la clave fuerza el claro de nuevo). El botón muestra luna en claro y sol en oscuro. El script inline del layout aplica el tema antes de pintar.
- Rueda del mouse: en la home el 3D hace zoom con la rueda; en las fichas solo con Ctrl, para que la página baje con la rueda. Si el WebGL falla, el visor no tumba la app (se queda vacío).
- Los visores 3D leen el tema, usan canvas transparente y ajustan luces (verde/violeta más profundos en claro). El retrato `head_1.glb` del hover del nombre arranca en la oreja izquierda, aparece solo con hover en el nombre, sin fondo ni marco, y gira en su eje (giro automático `velocidad={0.032}`) hasta que el puntero sale del nombre; sin seguimiento del mouse (pendiente de retomar), con luz frontal y sin figura procedural mientras carga (`reservaProcedural={false}`).
- Home: rota al azar en cada carga entre los modelos de `MODELOS` (`HomeHero3D.tsx`): `Flower_scene.glb` (flores, distancia 3.5, destacada), `Buildings_Brutalist_1.glb` (compañero, distancia 4), `Boxer_gold.glb` (compañero, distancia 4), `Boxer_helmet_2.glb` (compañero, distancia 4), `Gallery+_map_1.glb` (compañero, distancia 4) y `scenario_2.glb` (compañero, distancia 4). El título del home cambia según el modelo que sale (el `h1` vive en `HomeHero3D`, elegido al azar sin afectar el HTML del servidor). REGLA: toda figura 3D que suba el dueño va al home, intercalada al azar con las demás (agregada a `MODELOS`, sin quitar a las existentes), y también a `OBRAS_3D` (título = nombre que pida el dueño, sin destacada) con su miniatura `public/thumbs/<slug>.png`, renderizada del modelo con fondo transparente. Con eso el home debe mostrar cada figura en la rotación. Los visores de ficha de pintura usan la distancia por defecto (4.2); las fichas 3D usan 3.8 para verse más grandes. ESTÁNDAR DE FICHA 3D: toda ficha 3D muestra el visor, `FichaDatos` fijo (sin auto-ocultarse) y la imagen `public/thumbs/<slug>.png` (u `imagen` opcional en `Obra3D` para una imagen propia en `public/imagenes/`, como la widescreen de `scenario_2`); no usar la cajita superpuesta que se desvanecía. `/demo-pili` conserva la maqueta a pantalla completa (`ficha-3d`). BITÁCORA 3D: cada obra 3D puede tener una bitácora opcional en su misma ficha (debajo de la imagen y antes de `AnteriorSiguiente`), con bloques ordenados de sección (título + párrafos) y foto (`src` bajo `/imagenes/`, `alt` y `pie` opcional), todo en `{es,en}`. Los datos viven en `src/content/bitacoras.ts` (`BITACORAS` por slug, helper `bitacoraPorSlug`) y las fotos en `public/imagenes/<slug>/`. El dueño escribe en español y el agente mantiene ES/EN; no inventar bitácoras.

- Modo recorrer (`Viewer3D` con `recorrer`, activo solo en `Gallery+_map_1` vía `obras.ts`): en celular (<768 px) no se activa y el visor queda con giro automático (`FichaTresD`). Cámara a la altura de los ojos, sin giro automático ni zoom con la rueda por defecto. Controles: W/A/S/D o flechas (clic en el visor para enfocarlo), arrastrar con el botón izquierdo para mirar, arrastrar con el botón central para avanzar/retroceder/lado (en el modo libre). Choques con paredes con un rayo corto. Clic sobre una obra (objetos `dibujo*`, `paisaje*`, `Plane*`) la enmarca de frente, con distancia según su tamaño; otro clic devuelve la vista anterior. Con la obra enmarcada: la rueda acerca o aleja (sin atravesar muros), el botón central gira alrededor de la obra con un arco de 140° (±70°). En modo libre la rueda cambia el ángulo de la cámara entre 20° y 45°.
- Punto de inicio del recorrido: coordenadas fijas en `Viewer3D` (`localToWorld` desde `0.1, 0, 0.25`, en el pasillo frente al rótulo `Text.003`, mirando al frente con `pitch` fijo 0,06); si cambia la escena hay que ajustar esos puntos. `mirar` en `obras.ts` ya solo elige una obra con foco. Los nombres de nodo del GLB llegan saneados por three (`Plane.004` → `Plane004`, `dibujo mañio` → `dibujo_mañio`), así que hay que buscarlos con el helper `buscar`, no con `getObjectByName`. Luces: blanco sin verde/violeta; ambiente `AMBIENTE` en recorrer (0,3 por defecto: cuanto más bajo, más oscuras las zonas sin foco y más resaltan las obras) y paredes `PAREDES` (0,45: menos es más oscuro y sólido); ambos se ajustan en el panel. Trece `SpotLight` tenues, uno en cada lámpara del riel que rodea el techo de la sala principal (coordenadas `RIEL` en `src/components/luces.ts`, a la altura de la boca de la lámpara: y 3,05; ángulo π/4; intensidad 1; `blend` de penumbra ajustable; apuntando al suelo) y focos de 0,5 en `mirar`, `dibujo mañio` y `paisaje_hztl_mañio`, más 0,2 en `Text.003` (subir la intensidad quema las paredes y el rótulo). Los focos viven en `src/components/luces.ts` (`RIEL` y `OBRAS`); con `?luces` en desarrollo se abre `EditorLuces` (solo en pantallas de 768 px o más; en celular no aparece) para mover y ajustar en vivo (posición y potencia), y su botón copia el código para pegar en esa lista. En producción el editor no aparece. `mirar` manda sobre la primera luz de obra. Las lámparas del archivo son utilería y no emiten luz. El plano de recorte de la cámara es 0,01.
- Si cambia el archivo 3D: optimizar antes (meshopt no lo soporta el visor; usar `@gltf-transform/cli optimize ... --texture-size 1024 --compress false`), y revisar los nombres de nodos de `mirar` y de obras, que son específicos de esta escena.
- El paquete para Pili está en `C:\Users\admin\Documents\Web_dev\visor-3d-pili` (fuera del repo): componentes, `estilos.css`, `fichas.ejemplo.ts` y README. Los nombres de nodos, las luces y el inicio son de esta escena; en el otro proyecto hay que reemplazarlos.
- Ficha de obra al enmarcar: `Viewer3D` avisa el nodo con `onEnfocar`; `FichaTresD` busca ese nombre en `fichas` y monta `FichaObra` (fade 350 ms; si el puntero está encima se queda). La clave es el nodo de la obra sin el sufijo `_N` (`Plane021_2` → `Plane021`). `disponible: false` oculta el monto. Sin pago.
- La caja de datos de la ficha 3D (`.ficha-3d-info`) se desvanece a los 3 s con `.ficha-3d-info-ocultar`; el demo no la oculta.
- Pantalla completa: botón `.visor-pantalla` arriba a la derecha, dentro de `.visor-caja`; usa la API nativa y, si el navegador la bloquea, ocupa la ventana con `.visor-caja-fija` (Escape sale).
- Demo `/demo-pili` (es/en): público, `noindex`, sin enlace en el menú. Muestra la ficha con datos de ejemplo, marca de agua "Demo" y ayuda en el botón "i" (props `marca` y `ayuda` de `FichaTresD`). No usar sus montos como reales.

## Secciones y contenido

- Índices, fichas, biografía, contacto y shop; el contenido vive en `src/content/*.ts`.
- Biografía: resumen real (artista visual que trabaja en Santiago de Chile; pintura, dibujo y escultura) y listas reales de individuales, colectivas y residencias; reconocimientos vacío se oculta.
- Contacto: `ismael@palmatellez.cl` e Instagram `@isma.elismael`, sin formulario.
- Shop: `/shop` (`src/app/[locale]/shop/page.tsx`), piezas en `src/content/productos.ts` (nombres `test_1`..`test_6` y monto `—`), panel blanco con grilla de 2 columnas; sin carrito ni compra. Imágenes placeholder por ahora. No aparece en el menú: se entra por URL hasta tener precios y fotos reales.
- Miniaturas 3D: `public/thumbs/test-N.png` (render real del modelo, fondo transparente). La tarjeta de `/tresde` las usa; si falta el archivo, se ve el placeholder. Para regenerarlas hay que renderizar el modelo con three.js (no está en el repo).
- Metadatos: título y descripción por idioma en `meta` (`src/i18n/messages/*.json`), usados por `generateMetadata` del layout de idioma; las fichas usan el título de la obra con la plantilla `%s · Ismael Palma Téllez`.

## Ramas y commits

- Producción: `main` en `portafolio_ismael` (GitHub Pages: https://ismael.palmatellez.cl). No commitear `node_modules`, `.next`, `.superpowers`, `.obsidian`.
- Commits en español, formato `area: descripción breve`.
- No editar la misma rama a la vez que el dueño u otra sesión sin avisar: pisa cambios.

## Diseño

- Tokens y clases en `src/app/globals.css`; Space Grotesk en títulos, Inter en cuerpo (next/font, self-hosted).
- Fondo y textos cambian con el tema; los acentos verde/violeta se adaptan al claro.
- Los ajustes visuales se iteran de a uno: cambio chico, build verde, commit.

## Pendientes

- Actualizar Next 16.4.0: el build avisa de una vulnerabilidad conocida (reintentar el build continúa).
- Probar el scroll del visor en un celular real: no se encontró causa en el código; el usuario describió la molestia pero no el caso exacto.
- Cambios previos sin commitear en `README.md` y `docs/` (revisar `git status`).
- Ficha real sin datos por obra: falta el mapa nodo → título, técnica, materiales, medidas, descripción, disponible y monto.
- Demo `/demo-pili` con datos de ejemplo: reemplazar o retirar cuando exista la ficha real.
- Obras nuevas en la entrada: al recibir el GLB, nombrarlas `obra_<slug>` o conservar el nombre, actualizar luces y fichas, y revisar colisiones. El inicio se mantiene frente a "Vislumbres".
- Respaldo del paquete de Pili: está fuera de git; copiarlo a `docs/` o a un zip si se quiere conservar una versión.
- Shop: faltan fotos y precios reales (hoy monto `—`).
- Sección 3D: 8 obras. `Gallery+_map_1` (`/obra/gallery-map-1`) es un mapa explorable (modo recorrer, ver abajo); en el repo pesa 22,29 MB (la versión optimizada de 1,65 MB no está, conviene reoptimizar). `scenario_2` (`/obra/scenario-2`, `scenario_2.glb`) reemplaza a `scenario_1` y es compañero en la home. `Boxer_gold` usa `Boxer_gold.glb` y `Boxer_helmet` usa `Boxer_helmet_2.glb` (ambos compañeros en la home). `Flower_scene` usa `Flower_scene.glb` (destacada de la home, nombre del archivo como título); `Buildings_Brutalist_1` usa `Buildings_Brutalist_1.glb` (compañero en la home); `test_34` usa `mech_char_2.glb` y `test_35` usa `mech_char_pose1.glb`. `test_33` se quitó del sitio. Cada una tiene su ficha (`/obra/test-N`); el clic en la home lleva a la ficha del modelo que se ve. Si un archivo falta, la ficha muestra "Modelo 3D en preparación".
- Fotos reales: reemplazar `PlaceholderArt` cuando estén.
- Contenido en construcción: títulos `test_N` y campos por tipo; no reintroducir datos inventados.

## Mapa del vault

La documentación completa está en el [[docs/indice|mapa de documentación]].
