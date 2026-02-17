import { redis } from "../lib/redis.js";

// ═══════════════════════════════════════
// Лимиты по маркетплейсам (токенов в минуту)
// ═══════════════════════════════════════

const RATE_LIMITS: Record<string, number> = {
  WB: 20,
  OZON: 30,
  YM: 10,
};

/** Время жизни окна ограничения (секунды) */
const WINDOW_SECONDS = 60;

/**
 * Сформировать ключ Redis для rate-лимитера.
 */
function rateLimitKey(companyId: string, marketplace: string): string {
  return `rate:${companyId}:${marketplace}`;
}

/**
 * Проверить, доступен ли хотя бы 1 токен (без расходования).
 * @returns true — лимит ещё не исчерпан, false — превышен.
 */
export async function checkLimit(
  companyId: string,
  marketplace: string,
): Promise<boolean> {
  const key = rateLimitKey(companyId, marketplace);
  const current = await redis.get(key);

  if (current === null) {
    // Ещё ни одного запроса в этом окне
    return true;
  }

  const maxTokens = RATE_LIMITS[marketplace] ?? 10;
  return Number(current) < maxTokens;
}

/**
 * Попытаться расходовать 1 токен.
 * @returns true — токен потрачен, запрос разрешён;
 *          false — лимит исчерпан, запрос отклонён.
 */
export async function consumeToken(
  companyId: string,
  marketplace: string,
): Promise<boolean> {
  const key = rateLimitKey(companyId, marketplace);
  const maxTokens = RATE_LIMITS[marketplace] ?? 10;

  // Атомарно инкрементируем счётчик
  const current = await redis.incr(key);

  if (current === 1) {
    // Первый запрос — установить TTL окна
    await redis.expire(key, WINDOW_SECONDS);
  }

  if (current > maxTokens) {
    // Лимит превышен — откатываем инкремент
    await redis.decr(key);
    return false;
  }

  return true;
}
