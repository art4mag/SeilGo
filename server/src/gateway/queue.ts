import { redis } from "../lib/redis.js";
import { randomUUID } from "node:crypto";

/** Ключ списка очереди в Redis */
const QUEUE_KEY = "api:queue";

export interface ApiQueueJob {
  id: string;
  companyId: string;
  marketplace: string;
  endpointName: string;
  payload?: any;
  priority: number;
  enqueuedAt: string;
}

/**
 * Добавить задачу в очередь (RPUSH — в конец списка).
 * @returns id задачи
 */
export async function enqueueJob(job: {
  companyId: string;
  marketplace: string;
  endpointName: string;
  payload?: any;
  priority: number;
}): Promise<string> {
  const id = randomUUID();

  const queueJob: ApiQueueJob = {
    id,
    companyId: job.companyId,
    marketplace: job.marketplace,
    endpointName: job.endpointName,
    payload: job.payload ?? null,
    priority: job.priority,
    enqueuedAt: new Date().toISOString(),
  };

  await redis.rpush(QUEUE_KEY, JSON.stringify(queueJob));
  return id;
}

/**
 * Извлечь следующую задачу из очереди (LPOP — с начала списка, FIFO).
 * @returns задача или null, если очередь пуста.
 */
export async function dequeueJob(): Promise<ApiQueueJob | null> {
  const raw = await redis.lpop(QUEUE_KEY);
  if (!raw) return null;

  try {
    return JSON.parse(raw) as ApiQueueJob;
  } catch {
    return null;
  }
}

/**
 * Получить текущую длину очереди.
 */
export async function getQueueLength(): Promise<number> {
  return redis.llen(QUEUE_KEY);
}
