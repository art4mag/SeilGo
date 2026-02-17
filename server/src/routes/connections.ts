import { Router, Request, Response } from "express";
import { prisma } from "../lib/prisma.js";
import { requireRole } from "../middleware/roles.js";

const router = Router();

// Все маршруты требуют роль "connections"
router.use(requireRole("connections"));

/**
 * GET /
 * Список подключений маркетплейсов для компании
 */
router.get("/", async (req: Request, res: Response) => {
  try {
    const companyId = req.companyId;

    const connections = await prisma.marketplaceConnection.findMany({
      where: { companyId },
      orderBy: { createdAt: "desc" },
      include: {
        _count: { select: { units: true, warehousesMarketplace: true } },
      },
    });

    res.json({ data: connections });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Ошибка получения подключений" });
  }
});

/**
 * POST /
 * Создать подключение к маркетплейсу
 */
router.post("/", async (req: Request, res: Response) => {
  try {
    const companyId = req.companyId;
    const { marketplace, credentials } = req.body;

    if (!marketplace) {
      res.status(400).json({ error: "Необходимо указать маркетплейс" });
      return;
    }

    // Проверяем, нет ли уже подключения к этому маркетплейсу
    const existing = await prisma.marketplaceConnection.findUnique({
      where: {
        companyId_marketplace: { companyId, marketplace },
      },
    });

    if (existing) {
      res.status(409).json({ error: "Подключение к этому маркетплейсу уже существует" });
      return;
    }

    const connection = await prisma.marketplaceConnection.create({
      data: {
        companyId,
        marketplace,
        credentialsEncrypted: credentials ? JSON.stringify(credentials) : null,
        status: "NOT_CONNECTED",
      },
    });

    res.status(201).json({ data: connection });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Ошибка создания подключения" });
  }
});

/**
 * POST /:id/test
 * Тестирование подключения
 */
router.post("/:id/test", async (req: Request, res: Response) => {
  try {
    const companyId = req.companyId;
    const { id } = req.params;

    const connection = await prisma.marketplaceConnection.findFirst({
      where: { id, companyId },
    });

    if (!connection) {
      res.status(404).json({ error: "Подключение не найдено" });
      return;
    }

    // В реальном приложении здесь вызов API маркетплейса
    res.json({ success: true, message: "Соединение установлено" });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Ошибка тестирования подключения" });
  }
});

/**
 * POST /:id/sync
 * Запуск синхронизации — создаёт ApiJob
 */
router.post("/:id/sync", async (req: Request, res: Response) => {
  try {
    const companyId = req.companyId;
    const { id } = req.params;

    const connection = await prisma.marketplaceConnection.findFirst({
      where: { id, companyId },
    });

    if (!connection) {
      res.status(404).json({ error: "Подключение не найдено" });
      return;
    }

    const job = await prisma.apiJob.create({
      data: {
        companyId,
        marketplace: connection.marketplace,
        endpointName: "full_sync",
        priority: 3,
        status: "PENDING",
        payloadJson: { connectionId: id },
      },
    });

    res.status(201).json({ jobId: job.id });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Ошибка запуска синхронизации" });
  }
});

/**
 * GET /log
 * Лог API-запросов для компании
 */
router.get("/log", async (req: Request, res: Response) => {
  try {
    const companyId = req.companyId;

    const events = await prisma.apiRawEvent.findMany({
      where: { companyId },
      orderBy: { createdAt: "desc" },
      take: 200,
    });

    res.json({ data: events });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Ошибка получения лога" });
  }
});

/**
 * DELETE /:id
 * Удалить подключение
 */
router.delete("/:id", async (req: Request, res: Response) => {
  try {
    const companyId = req.companyId;
    const { id } = req.params;

    const connection = await prisma.marketplaceConnection.findFirst({
      where: { id, companyId },
    });

    if (!connection) {
      res.status(404).json({ error: "Подключение не найдено" });
      return;
    }

    await prisma.marketplaceConnection.delete({ where: { id } });

    res.json({ success: true, message: "Подключение удалено" });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Ошибка удаления подключения" });
  }
});

export const connectionsRouter = router;
