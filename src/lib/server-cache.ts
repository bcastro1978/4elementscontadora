// Sistema de caché en memoria para el servidor con soporte de TTL por entrada
// Reduce drásticamente las llamadas a la API de Hostfully

interface CacheEntry<T> {
  data: T
  expiresAt: number
}

export class ServerCache {
  private cache: Map<string, CacheEntry<unknown>>
  private defaultTTL: number

  constructor(defaultTTL: number = 6 * 60 * 60 * 1000) {
    this.cache = new Map()
    this.defaultTTL = defaultTTL
  }

  /**
   * Obtener un valor del caché
   */
  get<T>(key: string): T | null {
    const entry = this.cache.get(key)
    if (!entry) {
      return null
    }

    if (Date.now() > entry.expiresAt) {
      this.cache.delete(key)
      return null
    }

    return entry.data as T
  }

  /**
   * Guardar un valor en el caché (respeta TTL personalizado por entrada)
   */
  set<T>(key: string, data: T, ttl?: number): void {
    const effectiveTTL = ttl !== undefined ? ttl : this.defaultTTL
    this.cache.set(key, {
      data,
      expiresAt: Date.now() + effectiveTTL,
    })

    if (this.cache.size > 100) {
      this.cleanup()
    }
  }

  /**
   * Eliminar una entrada del caché
   */
  delete(key: string): void {
    this.cache.delete(key)
  }

  /**
   * Limpiar entradas expiradas
   */
  cleanup(): void {
    const now = Date.now()
    for (const [key, entry] of this.cache.entries()) {
      if (now > entry.expiresAt) {
        this.cache.delete(key)
      }
    }
  }

  /**
   * Limpiar todo el caché
   */
  clear(): void {
    this.cache.clear()
  }

  /**
   * Obtener estadísticas del caché
   */
  getStats() {
    this.cleanup()
    return {
      size: this.cache.size,
      keys: Array.from(this.cache.keys()),
    }
  }
}

// Instancias de caché por tipo de dato
export const calendarCache = new ServerCache(5 * 60 * 1000) // 5 minutos
export const pricingRulesCache = new ServerCache(15 * 60 * 1000) // 15 minutos
export const propertyDetailsCache = new ServerCache(15 * 60 * 1000) // 15 minutos
export const quotesCache = new ServerCache(5 * 60 * 1000) // 5 minutos
