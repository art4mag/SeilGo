import { Router, Request, Response } from "express";
import { Prisma } from "@prisma/client";
import { prisma } from "../lib/prisma.js";
import { requireRole } from "../middleware/roles.js";

const router = Router();

router.use(requireRole("notifications"));

/**
 * GET /
 * Список уведомлений компании с фильтрами
 */
router.get("/", async (req: Request, res: Response) => {
  try {
    const companyId = req.companyId;
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 20));
    const skip = (page - 1) * limit;

    const { level, isRead } = req.query;

    const where: Prisma.NotificationWhereInput = {
      companyId,
      ...(level && { level: level as any }),
      ...(isRead !== undefined && { isRead: isRead === "true" }),
    };

    const [data, total] = await Promise.all([
      prisma.notification.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
      }),
      prisma.notification.count({ where }),
    ]);

    res.json({ data, total, page, limit });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Ошибка получения уведомлений" });
  }
});

/**
 * PUT /:id/read
 * Отметить одно уведомление как прочитанное
 */
router.put("/:id/read", async (req: Request, res: Response) => {
  try {
    const companyId = req.companyId;
    const { id } = req.params;

    const notification = await prisma.notification.findFirst({
      where: { id, companyId },
    });

    if (!notification) {
      res.status(404).json({ error: "Уведомление не найдено" });
      return;
    }

    const updated = await prisma.notification.update({
      where: { id },
      data: { isRead: true },
    });

    res.json({ data: updated });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Ошибка обновления уведомления" });
  }
});

/**
 * PUT /read-all
 * Отметить все уведомления компании как прочитанные
 */
router.put("/read-all", async (req: Request, res: Response) => {
  try {
    const companyId = req.companyId;

    const result = await prisma.notification.updateMany({
      where: { companyId, isRead: false },
      data: { isRead: true },
    });

    res.json({
      success: true,
      message: `Отмечено как прочитанное: ${result.count}`,
      count: result.count,
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Ошибка массовой отметки уведомлений" });
  }
});

export const notificationsRouter = router;
