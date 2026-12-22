/**
 * Böngészős gyorsítótár a War Thunder Vehicles API válaszaihoz.
 *
 * - A válaszokat a Cache API tárolja (nagy kapacitás, nincs külön könyvtár).
 * - Minden elmentett válasz mellé időbélyeg kerül; ttl-en belül nem megy hálózatra.
 * - Ugyanarra az URL-re egyszerre csak egy kérés megy ki (in-flight dedupe).
 * - Ha a hálózat elszáll, a lejárt cache-elt választ is visszaadjuk (stale-if-error).
 * - Ha a Cache API nem elérhető, sima fetch-re esünk vissza.
 */

// A verzió növelésével a régi cache érvényét veszti.
const CACHE_NAME = 'wt-api-v1'
const CACHED_AT_HEADER = 'x-cached-at'
export const API_CACHE_TTL_MS = 24 * 60 * 60 * 1000 // 24 óra

const inFlight = new Map<string, Promise<unknown>>()

function getCacheStorage(): CacheStorage | null {
  return typeof caches !== 'undefined' ? caches : null
}

async function openCache(): Promise<Cache | null> {
  const storage = getCacheStorage()
  if (!storage) return null
  try {
    return await storage.open(CACHE_NAME)
  } catch {
    return null
  }
}

async function load<T>(url: string, ttlMs: number): Promise<T> {
  const cache = await openCache()
  let stale: Response | null = null

  if (cache) {
    const hit = await cache.match(url)
    if (hit) {
      const cachedAt = Number(hit.headers.get(CACHED_AT_HEADER) ?? 0)
      if (Date.now() - cachedAt < ttlMs) {
        return (await hit.json()) as T
      }
      stale = hit
    }
  }

  try {
    const res = await fetch(url)
    if (!res.ok) {
      throw new Error(`HTTP ${res.status} for ${url}`)
    }

    const text = await res.text()
    const data = JSON.parse(text) as T

    if (cache) {
      try {
        await cache.put(
          url,
          new Response(text, {
            headers: {
              'Content-Type': 'application/json',
              [CACHED_AT_HEADER]: String(Date.now())
            }
          })
        )
      } catch (err) {
        // pl. tárhely-kvóta: a válasz attól még használható
        console.warn('API cache write failed:', err)
      }
    }

    return data
  } catch (err) {
    if (stale) {
      console.warn('API hálózati hiba, lejárt cache-t használunk:', url)
      return (await stale.json()) as T
    }
    throw err
  }
}

/**
 * JSON lekérés gyorsítótárral. Ugyanazt az URL-t párhuzamosan csak egyszer kéri le.
 */
export function cachedJson<T = any>(url: string, ttlMs: number = API_CACHE_TTL_MS): Promise<T> {
  const pending = inFlight.get(url)
  if (pending) return pending as Promise<T>

  const request = load<T>(url, ttlMs).finally(() => inFlight.delete(url))
  inFlight.set(url, request)
  return request
}

/**
 * A teljes API-cache törlése (pl. beállításokból, vagy hibakereséshez).
 */
export async function clearApiCache(): Promise<void> {
  inFlight.clear()
  const storage = getCacheStorage()
  if (storage) {
    await storage.delete(CACHE_NAME)
  }
}
