import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import {
  obraPorSlug,
  obrasPorTipo,
  vecinasDelMismoTipo,
} from "../src/content/obras.ts";
import { BITACORAS, bitacoraPorSlug } from "../src/content/bitacoras.ts";

test("helpers por tipo, slug y vecinas", () => {
  assert.ok(obrasPorTipo("pintura").length + obrasPorTipo("dibujo").length >= 20);
  assert.equal(obrasPorTipo("3d").length, 8);
  const primera = obrasPorTipo("pintura")[0];
  assert.equal(obraPorSlug(primera.slug)?.slug, primera.slug);
  assert.equal(obraPorSlug("no-existe"), undefined);
  const vecinas = vecinasDelMismoTipo(primera.slug);
  assert.equal(vecinas.anterior, null);
  assert.equal(vecinas.siguiente?.tipo, "pintura");
});

test("toda obra 3D tiene miniatura", () => {
  for (const obra of obrasPorTipo("3d")) {
    const ruta = join(process.cwd(), "public", "thumbs", `${obra.slug}.png`);
    assert.ok(existsSync(ruta), `falta ${ruta}`);
  }
});

test("las fichas 3D usan el estándar de visor, datos e imagen", () => {
  const pagina = readFileSync(
    join(process.cwd(), "src", "app", "[locale]", "obra", "[slug]", "page.tsx"),
    "utf8"
  );
  assert.ok(pagina.includes("ficha-3d-estandar"));
  assert.ok(pagina.includes("ficha-3d-imagen"));
  assert.ok(pagina.includes("obra.imagen"));
  assert.ok(!pagina.includes("ficha-3d-info"));
});

test("scenario_2 usa la imagen widescreen", () => {
  const obra = obraPorSlug("scenario-2");
  assert.ok(obra && obra.tipo === "3d");
  assert.equal(obra.imagen, "/imagenes/scenario_2_CINEMA_1.png");
  assert.ok(existsSync(join(process.cwd(), "public", obra.imagen.slice(1))));
});

test("la ficha 3D muestra la bitácora cuando existe", () => {
  const pagina = readFileSync(
    join(process.cwd(), "src", "app", "[locale]", "obra", "[slug]", "page.tsx"),
    "utf8"
  );
  assert.ok(pagina.includes("bitacoraPorSlug"));
  assert.ok(pagina.includes("<Bitacora"));
  assert.equal(bitacoraPorSlug("no-existe"), undefined);
});

test("las bitácoras son bilingües y sus fotos existen", () => {
  const vacio = (v: { es: string; en: string } | undefined) =>
    !v || !v.es.trim() || !v.en.trim();
  for (const [slug, bitacora] of Object.entries(BITACORAS)) {
    assert.ok(obraPorSlug(slug)?.tipo === "3d", `bitácora de obra inexistente: ${slug}`);
    assert.ok(bitacora.bloques.length > 0, `bitácora vacía: ${slug}`);
    for (const bloque of bitacora.bloques) {
      if (bloque.tipo === "seccion") {
        assert.ok(!vacio(bloque.titulo), `título sin ES/EN en ${slug}`);
        assert.ok(bloque.parrafos.length > 0, `sección vacía en ${slug}`);
        for (const parrafo of bloque.parrafos) {
          assert.ok(!vacio(parrafo), `párrafo sin ES/EN en ${slug}`);
        }
      } else {
        assert.ok(bloque.src.startsWith("/imagenes/"), `foto fuera de /imagenes/ en ${slug}`);
        assert.ok(existsSync(join(process.cwd(), "public", bloque.src.slice(1))), `falta ${bloque.src}`);
        assert.ok(!vacio(bloque.alt), `alt sin ES/EN en ${slug}`);
        if (bloque.pie) {
          assert.ok(!vacio(bloque.pie), `pie sin ES/EN en ${slug}`);
        }
      }
    }
  }
});
