import { redis } from "../lib/redis.js";

// ═══════════════════════════════════════
// TTL константы (секунды)
// ═══════════════════════════════════════

/** Справочники (категории, бренды) — 6 часов */
export const TTL_DIRECTORIES = 21600;

/** Список товаров — 1 час */
export const TTL_PRODUCTS = 3600;

/** Остатки на складах — 5 минут */
export const TTL_STOCKS = 300;

/** Заказы — 2 минуты */
export const TTL_ORDERS = 120;

/** Финансовые данные — 10 минут */
export const TTL_FINANCE = 600;

// ═══════════════════════════════════════
// Функции кеша
// ═══════════════════════════════════════

/**
 * Получить данные из кеша.
 * @returns распарсенный объект или null, если ключ не найден.
 */
export async function getCache(key: string): Promise<any | null> {
  const raw = await redis.get(key);
  if (!raw) return null;

  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

/**
 * Записать данные в кеш с TTL.
 * @param key      — ключ Redis
 * @param data     — данные (будут сериализованы в JSON)
 * @param ttlSeconds — время жизни записи в секундах
 */
export async function setCache(
  key: string,
  data: any,
  ttlSeconds: number,
): Promise<void> {
  const serialized = JSON.stringify(data);
  await redis.set(key, serialized, "EX", ttlSeconds);
}

/**
 * Инвалидировать кеш по паттерну (например "cache:company1:*").
 * Использует SCAN для безопасного перебора ключей.
 */
export async function invalidateCache(pattern: string): Promise<void> {
  let cursor = "0";

  do {
    const [nextCursor, keys] = await redis.scan(
      cursor,
      "MATCH",
      pattern,
      "COUNT",
      100,
    );
    cursor = nextCursor;

    if (keys.length > 0) {
      await redis.del(...keys);
    }
  } while (cursor !== "0");
}
