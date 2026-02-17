import { Router, Request, Response } from "express";
import { prisma } from "../lib/prisma.js";
import { ownerOnly } from "../middleware/auth.js";

const router = Router();

// Все маршруты только для владельца
router.use(ownerOnly);

/**
 * GET /overview
 * Обзорная статистика для владельца
 */
router.get("/overview", async (req: Request, res: Response) => {
  try {
    const now = new Date();
    const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);

    const [
      accountsCount,
      companiesCount,
      connectionsCount,
      pendingJobsCount,
      recentErrors,
    ] = await Promise.all([
      prisma.account.count(),
      prisma.company.count(),
      prisma.marketplaceConnection.count(),
      prisma.apiJob.count({
        where: { status: "PENDING" },
      }),
      prisma.apiRawEvent.count({
        where: {
          createdAt: { gte: oneDayAgo },
          statusCode: { gte: 400 },
        },
      }),
    ]);

    res.json({
      data: {
        accountsCount,
        companiesCount,
        connectionsCount,
        pendingJobsCount,
        recentErrors,
      },
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Ошибка получения обзора" });
  }
});

/**
 * GET /accounts
 * Список всех аккаунтов с количеством ролей
 */
router.get("/accounts", async (req: Request, res: Response) => {
  try {
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 20));
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      prisma.account.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          email: true,
          phone: true,
          displayName: true,
          isOwner: true,
          status: true,
          createdAt: true,
          updatedAt: true,
          _count: { select: { companyRoles: true } },
        },
      }),
      prisma.account.count(),
    ]);

    res.json({ data, total, page, limit });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Ошибка получения аккаунтов" });
  }
});

/**
 * PUT /accounts/:id/ban
 * Заблокировать аккаунт
 */
router.put("/accounts/:id/ban", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const account = await prisma.account.findUnique({
      where: { id },
    });

    if (!account) {
      res.status(404).json({ error: "Аккаунт не найден" });
      return;
    }

    if (account.isOwner) {
      res.status(403).json({ error: "Нельзя заблокировать владельца" });
      return;
    }

    if (account.status === "BANNED") {
      res.status(400).json({ error: "Аккаунт уже заблокирован" });
      return;
    }

    const [updated] = await prisma.$transaction([
      prisma.account.update({
        where: { id },
        data: { status: "BANNED" },
      }),
      prisma.ownerAudit.create({
        data: {
          accountId: req.auth!.accountId,
          action: "BAN_ACCOUNT",
          targetType: "Account",
          targetId: id,
          metaJson: { email: account.email, previousStatus: account.status },
          ip: String(req.headers["x-forwarded-for"] || req.ip || ""),
        },
      }),
    ]);

    res.json({
      data: {
        id: updated.id,
        email: updated.email,
        status: updated.status,
      },
      message: "Аккаунт заблокирован",
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Ошибка блокировки аккаунта" });
  }
});

/**
 * PUT /accounts/:id/unban
 * Разблокировать аккаунт
 */
router.put("/accounts/:id/unban", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const account = await prisma.account.findUnique({
      where: { id },
    });

    if (!account) {
      res.status(404).json({ error: "Аккаунт не найден" });
      return;
    }

    if (account.status !== "BANNED") {
      res.status(400).json({ error: "Аккаунт не заблокирован" });
      return;
    }

    const [updated] = await prisma.$transaction([
      prisma.account.update({
        where: { id },
        data: { status: "ACTIVE" },
      }),
      prisma.ownerAudit.create({
        data: {
          accountId: req.auth!.accountId,
          action: "UNBAN_ACCOUNT",
          targetType: "Account",
          targetId: id,
          metaJson: { email: account.email },
          ip: String(req.headers["x-forwarded-for"] || req.ip || ""),
        },
      }),
    ]);

    res.json({
      data: {
        id: updated.id,
        email: updated.email,
        status: updated.status,
      },
      message: "Аккаунт разблокирован",
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Ошибка разблокировки аккаунта" });
  }
});

/**
 * GET /connections
 * Все подключения с названием компании
 */
router.get("/connections", async (req: Request, res: Response) => {
  try {
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 20));
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      prisma.marketplaceConnection.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          company: { select: { id: true, title: true } },
        },
      }),
      prisma.marketplaceConnection.count(),
    ]);

    res.json({ data, total, page, limit });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Ошибка получения подключений" });
  }
});

/**
 * GET /api-log
 * Лог всех API-запросов (последние 100)
 */
router.get("/api-log", async (_req: Request, res: Response) => {
  try {
    const events = await prisma.apiRawEvent.findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
      include: {
        company: { select: { id: true, title: true } },
      },
    });

    res.json({ data: events });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Ошибка получения API-лога" });
  }
});

/**
 * GET /audit
 * Лог действий владельца
 */
router.get("/audit", async (_req: Request, res: Response) => {
  try {
    const events = await prisma.ownerAudit.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        account: {
          select: { id: true, email: true, displayName: true },
        },
      },
    });

    res.json({ data: events });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Ошибка получения журнала аудита" });
  }
});

export const ownerRouter = router;
