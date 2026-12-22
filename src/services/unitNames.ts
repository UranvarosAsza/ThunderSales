import { cachedJson } from './apiCache'

// Build-időben a vite.config.ts define-ja adja (units.json cache-verzió)
declare const __UNITS_VERSION__: string

/**
 * Járműnevek a build-időben generált public/units.json-ból.
 * Formátum: { "<id>": { en: string, hu: string } } (a "<id>" a "_shop" vagy "_0" végű kulcs).
 * A scripts/build-units.mjs generálja a nyers units.csv-ből.
 */
export interface UnitName {
  en: string
  hu: string
}

export type UnitNames = Record<string, UnitName>

let namesPromise: Promise<UnitNames> | null = null

/**
 * A teljes névtáblát egyszer tölti be, a további hívások ugyanazt a Promise-t kapják.
 * A letöltést a böngésző Cache API-ja is tárolja (apiCache).
 */
export function loadUnitNames(): Promise<UnitNames> {
  if (!namesPromise) {
    // a verzió-paraméter miatt új build után új kulccsal töltődik le (nem a régi cache-ből)
    const url = `${import.meta.env.BASE_URL}units.json?v=${__UNITS_VERSION__}`
    namesPromise = cachedJson<UnitNames>(url).catch((err) => {
      // hiba esetén a következő hívás újrapróbálja
      namesPromise = null
      throw err
    })
  }
  return namesPromise
}
