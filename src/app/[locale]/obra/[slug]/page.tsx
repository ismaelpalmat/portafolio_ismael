import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import AnteriorSiguiente from "@/components/AnteriorSiguiente";
import Bitacora from "@/components/Bitacora";
import Carrusel from "@/components/Carrusel";
import FichaDatos from "@/components/FichaDatos";
import FichaTresD from "@/components/FichaTresD";
import { bitacoraPorSlug } from "@/content/bitacoras";
import { obraPorSlug, todasLasObras, vecinasDelMismoTipo } from "@/content/obras";
import Pie from "@/components/Pie";
import Spotlights from "@/components/Spotlights";
import type { Locale } from "@/content/tipos";

export function generateStaticParams() {
  const locales = ["es", "en"];
  const out = [];
  for (const locale of locales) {
    for (const o of todasLasObras()) {
      out.push({ locale, slug: o.slug });
    }
  }
  return out;
}

export async function generateMetadata({
  params
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const obra = obraPorSlug(slug);
  return { title: obra?.titulo[locale as Locale] };
}

export default async function ObraPage({
  params
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const obra = obraPorSlug(slug);
  if (!obra) {
    notFound();
  }
  const l = locale as Locale;
  const { anterior, siguiente } = vecinasDelMismoTipo(slug);
  const bitacora = obra.tipo === "3d" ? bitacoraPorSlug(slug) : undefined;
  return (
    <>
      <Spotlights />
      <section className={obra.tipo === "3d" ? "ficha ficha-3d-estandar" : "ficha"}>
      {obra.tipo === "3d" ? (
        <>
          <FichaTresD modelo={obra.modelo} formato={obra.formato} titulo={obra.titulo[l]} recorrer={obra.recorrer} mirar={obra.mirar} />
          <FichaDatos obra={obra} locale={l} />
          {/* eslint-disable-next-line @next/next/no-img-element -- export estático: sin optimizador de imágenes */}
          <img
            src={obra.imagen ?? `/thumbs/${obra.slug}.png`}
            alt={obra.titulo[l]}
            className={obra.imagen ? "ficha-3d-imagen ficha-3d-imagen-ancha" : "ficha-3d-imagen"}
          />
          {bitacora ? <Bitacora bitacora={bitacora} locale={l} /> : null}
        </>
      ) : (
        <>
          <Carrusel
            titulo={obra.titulo[l]}
            imagenes={Array.from({ length: obra.imagenes }, (_, i) => ({
              etiqueta: `${obra.slug} vista ${i + 1}`
            }))}
          />
          <FichaDatos obra={obra} locale={l} />
        </>
      )}
      <AnteriorSiguiente locale={l} anterior={anterior} siguiente={siguiente} />
      </section>
      <Pie />
    </>
  );
}
