import { prisma } from "../lib/prisma.js";
import { Marketplace } from "@prisma/client";

export interface LogApiRequestParams {
  companyId: string;
  marketplace: Marketplace;
  endpointName: string;
  statusCode?: number;
  isCacheHit?: boolean;
  weight?: number;
  durationMs?: number;
}

/**
 * Записать событие API-запроса в таблицу api_raw_events.
 */
export async function logApiRequest(
  params: LogApiRequestParams,
): Promise<void> {
  await prisma.apiRawEvent.create({
    data: {
      companyId: params.companyId,
      marketplace: params.marketplace,
      endpointName: params.endpointName,
      statusCode: params.statusCode ?? 200,
      isCacheHit: params.isCacheHit ?? false,
      weight: params.weight ?? 1,
      durationMs: params.durationMs ?? 0,
    },
  });
}
