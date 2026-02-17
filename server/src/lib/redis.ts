import Redis from "ioredis";

const REDIS_URL = process.env.REDIS_URL || "redis://localhost:6379/0";

export const redis = new Redis(REDIS_URL, {
  maxRetriesPerRequest: 3,
  retryStrategy: (times) => Math.min(times * 200, 5000),
});

redis.on("error", (err) => {
  console.error("[Redis] Ошибка подключения:", err.message);
});

redis.on("connect", () => {
  console.log("[Redis] Подключено");
});
