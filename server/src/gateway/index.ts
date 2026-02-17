import {
  getCache,
  setCache,
  TTL_PRODUCTS,
  TTL_ORDERS,
  TTL_STOCKS,
  TTL_FINANCE,
  TTL_DIRECTORIES,
} from "./cache.js";
import { checkLimit, consumeToken } from "./limiter.js";
import { logApiRequest } from "./logger.js";
import { getStubResponse } from "./stubs/index.js";
import { Marketplace } from "@prisma/client";

// ═══════════════════════════════════════
// Типы
// ═══════════════════════════════════════

export interface GatewayResult {
  data: any;
  fromCache: boolean;
  durationMs: number;
}

export class RateLimitError extends Error {
  constructor(marketplace: string) {
    super(`Лимит запросов для ${marketplace} исчерпан. Повторите позже.`);
    this.name = "RateLimitError";
  }
}

// ═══════════════════════════════════════
// Определение TTL по типу эндпоинта
// ═══════════════════════════════════════

function getTtlForEndpoint(endpointName: string): number {
  const upper = endpointName.toUpperCase();

  if (upper.includes("ORDER")) return TTL_ORDERS;
  if (upper.includes("STOCK")) return TTL_STOCKS;
  if (upper.includes("FINANCE")) return TTL_FINANCE;
  if (upper.includes("PRODUCT") || upper.includes("CATALOG")) return TTL_PRODUCTS;
  if (upper.includes("WAREHOUSE") || upper.includes("DIRECTOR") || upper.includes("CATEGOR") || upper.includes("BRAND")) {
    return TTL_DIRECTORIES;
  }

  // По умолчанию — TTL товаров
  return TTL_PRODUCTS;
}

// ═══════════════════════════════════════
// Главная функция шлюза
// ═══════════════════════════════════════

/**
 * Единая точка входа для всех API-запросов к маркетплейсам.
 *
 * Порядок работы:
 * 1. Формирование ключа кеша
 * 2. Проверка кеша → если есть, возврат без обращения к API
 * 3. Проверка лимита → выброс ошибки при превышении
 * 4. Получение данных (заглушка в демо-режиме)
 * 5. Определение TTL и запись в кеш
 * 6. Логирование запроса
 * 7. Возврат результата
 */
export async function executeApiRequest(
  companyId: string,
  marketplace: Marketplace,
  endpointName: string,
  params?: Record<string, any>,
): Promise<GatewayResult> {
  const startTime = Date.now();

  // 1. Формирование ключа кеша
  const paramsSuffix = params ? `:${JSON.stringify(params)}` : "";
  const cacheKey = `cache:${companyId}:${marketplace}:${endpointName}${paramsSuffix}`;

  // 2. Проверка кеша
  const cached = await getCache(cacheKey);
  if (cached !== null) {
    const durationMs = Date.now() - startTime;

    // Логируем попадание в кеш
    await logApiRequest({
      companyId,
      marketplace,
      endpointName,
      statusCode: 200,
      isCacheHit: true,
      weight: 0,
      durationMs,
    });

    return {
      data: cached,
      fromCache: true,
      durationMs,
    };
  }

  // 3. Проверка лимита
  const hasCapacity = await checkLimit(companyId, marketplace);
  if (!hasCapacity) {
    // Логируем отказ из-за лимита
    await logApiRequest({
      companyId,
      marketplace,
      endpointName,
      statusCode: 429,
      isCacheHit: false,
      weight: 0,
      durationMs: Date.now() - startTime,
    });

    throw new RateLimitError(marketplace);
  }

  // Расходуем токен
  const tokenConsumed = await consumeToken(companyId, marketplace);
  if (!tokenConsumed) {
    await logApiRequest({
      companyId,
      marketplace,
      endpointName,
      statusCode: 429,
      isCacheHit: false,
      weight: 0,
      durationMs: Date.now() - startTime,
    });

    throw new RateLimitError(marketplace);
  }

  // 4. Получение данных (демо-заглушка)
  const data = getStubResponse(marketplace, endpointName);

  // 5. Определение TTL и запись в кеш
  const ttl = getTtlForEndpoint(endpointName);
  await setCache(cacheKey, data, ttl);

  const durationMs = Date.now() - startTime;

  // 6. Логирование запроса
  await logApiRequest({
    companyId,
    marketplace,
    endpointName,
    statusCode: 200,
    isCacheHit: false,
    weight: 1,
    durationMs,
  });

  // 7. Возврат результата
  return {
    data,
    fromCache: false,
    durationMs,
  };
}
