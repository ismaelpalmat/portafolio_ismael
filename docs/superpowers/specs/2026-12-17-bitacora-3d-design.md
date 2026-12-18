# Bitácora por obra 3D

## Intención

Cada obra 3D puede sumar una bitácora opcional dentro de su ficha (`/obra/<slug>`), con secciones de texto y fotos intercaladas para ahondar en diseño, proceso y decisiones. El autor escribe en español; el sitio exige ES/EN y el agente mantiene ambas versiones. Las fotos se suben a `public/imagenes/<slug>/` y los textos se cargan por chat en `src/content/bitacoras.ts`.

## Alcance

- `src/content/tipos.ts`: tipos `Bitacora`, `BloqueBitacora` (sección con título y párrafos; foto con `src`, `alt` y pie opcional, todo localizado donde corresponde).
- `src/content/bitacoras.ts`: registro `BITACORAS` por slug y helper `bitacoraPorSlug(slug)`. Arranca sin entradas inventadas; la primera será la de `scenario-2` cuando el autor pase textos y fotos.
- `obra/[slug]/page.tsx`: si la obra es 3D y tiene bitácora, se muestra debajo de la imagen estándar y antes de `AnteriorSiguiente`.
- `src/components/Bitacora.tsx` (server component): título `Bitácora`/`Logbook`, secciones con subtítulo y párrafos, fotos en `<figure>` con pie opcional.
- CSS `.bitacora`: ocupa todo el ancho de la ficha (grid `1 / -1`), columna de lectura centrada, fotos al 100% con alto automático, hereda tema claro/oscuro.
- i18n: clave `ficha.bitacora` (ES/EN).
- Tests: helpers, simetría ES/EN, existencia de cada imagen referenciada, página con soporte de bitácora.
- Docs: `AGENTS.md` y `docs/contenido.md`.

## Fuera de alcance

- Blog general con índice, entradas sueltas, CMS, panel de administración o parser Markdown.
- Comentarios, likes, videos y lightbox/zoom de fotos (se puede sumar después).
- Contenido inventado: `scenario-2` sigue igual hasta recibir sus textos y fotos.

## Verificación

Tests (`node --test tests/*.test.ts`), `verify`, `typecheck`, `lint`, `build` y revisión local de una bitácora de prueba si hay contenido real.
