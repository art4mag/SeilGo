import { Router, Request, Response } from "express";
import { Prisma } from "@prisma/client";
import { prisma } from "../lib/prisma.js";
import { requireRole } from "../middleware/roles.js";

const router = Router();

router.use(requireRole("orders"));

/**
 * GET /
 * Список заказов с фильтрами и пагинацией
 */
router.get("/", async (req: Request, res: Response) => {
  try {
    const companyId = req.companyId;
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 20));
    const skip = (page - 1) * limit;

    const { status, dateFrom, dateTo, marketplace } = req.query;

    const where: Prisma.OrderWhereInput = {
      companyId,
      ...(status && { status: status as any }),
      ...(marketplace && { marketplace: marketplace as any }),
      ...(dateFrom || dateTo
        ? {
            createdAtMarketplace: {
              ...(dateFrom && { gte: new Date(dateFrom as string) }),
              ...(dateTo && { lte: new Date(dateTo as string) }),
            },
          }
        : {}),
    };

    const [data, total] = await Promise.all([
      prisma.order.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAtMarketplace: "desc" },
        include: {
          items: {
            include: {
              product: {
                select: {
                  id: true,
                  title: true,
                  article: true,
                  brand: true,
                  imageUrl: true,
                },
              },
            },
          },
        },
      }),
      prisma.order.count({ where }),
    ]);

    // Конвертируем Decimal поля
    const orders = data.map((o) => ({
      ...o,
      revenueTotal: Number(o.revenueTotal),
      items: o.items.map((item) => ({
        ...item,
        price: Number(item.price),
        revenue: Number(item.revenue),
      })),
    }));

    res.json({ data: orders, total, page, limit });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Ошибка получения заказов" });
  }
});

/**
 * GET /:id
 * Детали заказа
 */
router.get("/:id", async (req: Request, res: Response) => {
  try {
    const companyId = req.companyId;
    const { id } = req.params;

    const order = await prisma.order.findFirst({
      where: { id, companyId },
      include: {
        items: {
          include: {
            product: {
              select: {
                id: true,
                title: true,
                article: true,
                brand: true,
                imageUrl: true,
                marketplace: true,
              },
            },
          },
        },
      },
    });

    if (!order) {
      res.status(404).json({ error: "Заказ не найден" });
      return;
    }

    res.json({
      data: {
        ...order,
        revenueTotal: Number(order.revenueTotal),
        items: order.items.map((item) => ({
          ...item,
          price: Number(item.price),
          revenue: Number(item.revenue),
        })),
      },
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Ошибка получения заказа" });
  }
});

export const ordersRouter = router;
