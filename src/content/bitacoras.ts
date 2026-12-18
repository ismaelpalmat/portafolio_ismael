import type { Bitacora } from "./tipos.ts";

export const BITACORAS: Record<string, Bitacora> = {};

export function bitacoraPorSlug(slug: string): Bitacora | undefined {
  return BITACORAS[slug];
}
