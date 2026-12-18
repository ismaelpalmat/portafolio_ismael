import { getTranslations } from "next-intl/server";
import type { Bitacora as BitacoraDatos, Locale } from "@/content/tipos";

export default async function Bitacora({
  bitacora,
  locale
}: {
  bitacora: BitacoraDatos;
  locale: Locale;
}) {
  const t = await getTranslations("ficha");
  return (
    <section className="bitacora">
      <h2 className="bitacora-titulo">{t("bitacora")}</h2>
      {bitacora.bloques.map((bloque, i) =>
        bloque.tipo === "seccion" ? (
          <section key={i} className="bitacora-seccion">
            <h3>{bloque.titulo[locale]}</h3>
            {bloque.parrafos.map((parrafo, j) => (
              <p key={j}>{parrafo[locale]}</p>
            ))}
          </section>
        ) : (
          <figure key={i} className="bitacora-foto">
            {/* eslint-disable-next-line @next/next/no-img-element -- export estático: sin optimizador de imágenes */}
            <img src={bloque.src} alt={bloque.alt[locale]} />
            {bloque.pie ? <figcaption>{bloque.pie[locale]}</figcaption> : null}
          </figure>
        )
      )}
    </section>
  );
}
