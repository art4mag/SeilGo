import { Router, Request, Response } from "express";
import { prisma } from "../lib/prisma.js";
import { requireRole } from "../middleware/roles.js";

const router = Router();

router.use(requireRole("warehouse"));

/**
 * GET /internal
 * Список внутренних складов компании
 */
router.get("/internal", async (req: Request, res: Response) => {
  try {
    const companyId = req.companyId;

    const warehouses = await prisma.warehouseInternal.findMany({
      where: { companyId },
      orderBy: { createdAt: "desc" },
      include: {
        _count: { select: { stocks: true, batches: true, shipments: true } },
      },
    });

    res.json({ data: warehouses });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Ошибка получения складов" });
  }
});

/**
 * POST /internal
 * Создать внутренний склад
 */
router.post("/internal", requireRole("warehouse", "write"), async (req: Request, res: Response) => {
  try {
    const companyId = req.companyId;
    const { title, address } = req.body;

    if (!title) {
      res.status(400).json({ error: "Название склада обязательно" });
      return;
    }

    const warehouse = await prisma.warehouseInternal.create({
      data: {
        companyId,
        title,
        address: address || null,
      },
    });

    res.status(201).json({ data: warehouse });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Ошибка создания склада" });
  }
});

/**
 * GET /batches
 * Список приходных партий с позициями
 */
router.get("/batches", async (req: Request, res: Response) => {
  try {
    const companyId = req.companyId;
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 20));
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      prisma.incomingBatch.findMany({
        where: { companyId },
        skip,
        take: limit,
        orderBy: { batchDate: "desc" },
        include: {
          warehouseInternal: { select: { id: true, title: true } },
          items: {
            include: {
              product: {
                select: { id: true, title: true, article: true },
              },
            },
          },
        },
      }),
      prisma.incomingBatch.count({ where: { companyId } }),
    ]);

    const batches = data.map((b) => ({
      ...b,
      items: b.items.map((item) => ({
        ...item,
        costPrice: Number(item.costPrice),
      })),
    }));

    res.json({ data: batches, total, page, limit });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Ошибка получения партий" });
  }
});

/**
 * POST /batches
 * Создать приходную партию с позициями и обновить остатки
 */
router.post("/batches", requireRole("warehouse", "write"), async (req: Request, res: Response) => {
  try {
    const companyId = req.companyId;
    const { warehouseInternalId, supplier, batchDate, items } = req.body;

    if (!warehouseInternalId) {
      res.status(400).json({ error: "Необходимо указать склад" });
      return;
    }

    if (!items || !Array.isArray(items) || items.length === 0) {
      res.status(400).json({ error: "Необходимо указать хотя бы одну позицию" });
      return;
    }

    // Проверяем, что склад принадлежит компании
    const warehouse = await prisma.warehouseInternal.findFirst({
      where: { id: warehouseInternalId, companyId },
    });

    if (!warehouse) {
      res.status(404).json({ error: "Склад не найден" });
      return;
    }

    // Создаём партию и обновляем остатки в транзакции
    const batch = await prisma.$transaction(async (tx) => {
      const newBatch = await tx.incomingBatch.create({
        data: {
          companyId,
          warehouseInternalId,
          supplier: supplier || null,
          batchDate: batchDate ? new Date(batchDate) : new Date(),
          items: {
            create: items.map((item: { productId: string; quantity: number; costPrice: number }) => ({
              productId: item.productId,
              quantity: item.quantity,
              costPrice: item.costPrice,
            })),
          },
        },
        include: {
          items: {
            include: {
              product: { select: { id: true, title: true, article: true } },
            },
          },
          warehouseInternal: { select: { id: true, title: true } },
        },
      });

      // Обновляем остатки на внутреннем складе
      for (const item of items) {
        const existingStock = await tx.stock.findFirst({
          where: {
            productId: item.productId,
            warehouseType: "INTERNAL",
            warehouseInternalId,
          },
        });

        if (existingStock) {
          await tx.stock.update({
            where: { id: existingStock.id },
            data: { quantity: existingStock.quantity + item.quantity },
          });
        } else {
          await tx.stock.create({
            data: {
              productId: item.productId,
              warehouseType: "INTERNAL",
              warehouseInternalId,
              quantity: item.quantity,
            },
          });
        }
      }

      return newBatch;
    });

    res.status(201).json({
      data: {
        ...batch,
        items: batch.items.map((item) => ({
          ...item,
          costPrice: Number(item.costPrice),
        })),
      },
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Ошибка создания партии" });
  }
});

/**
 * GET /shipments
 * Список отгрузок с позициями
 */
router.get("/shipments", async (req: Request, res: Response) => {
  try {
    const companyId = req.companyId;
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 20));
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      prisma.shipment.findMany({
        where: { companyId },
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          fromWarehouseInternal: { select: { id: true, title: true } },
          items: {
            include: {
              product: {
                select: { id: true, title: true, article: true },
              },
            },
          },
        },
      }),
      prisma.shipment.count({ where: { companyId } }),
    ]);

    res.json({ data, total, page, limit });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Ошибка получения отгрузок" });
  }
});

/**
 * POST /shipments
 * Создать отгрузку с позициями
 */
router.post("/shipments", requireRole("warehouse", "write"), async (req: Request, res: Response) => {
  try {
    const companyId = req.companyId;
    const { toMarketplace, unitId, fromWarehouseInternalId, items } = req.body;

    if (!toMarketplace || !fromWarehouseInternalId) {
      res.status(400).json({ error: "Маркетплейс и склад отправления обязательны" });
      return;
    }

    if (!items || !Array.isArray(items) || items.length === 0) {
      res.status(400).json({ error: "Необходимо указать хотя бы одну позицию" });
      return;
    }

    // Проверяем склад
    const warehouse = await prisma.warehouseInternal.findFirst({
      where: { id: fromWarehouseInternalId, companyId },
    });

    if (!warehouse) {
      res.status(404).json({ error: "Склад не найден" });
      return;
    }

    const shipment = await prisma.shipment.create({
      data: {
        companyId,
        toMarketplace,
        unitId: unitId || null,
        fromWarehouseInternalId,
        status: "DRAFT",
        items: {
          create: items.map((item: { productId: string; quantity: number }) => ({
            productId: item.productId,
            quantity: item.quantity,
          })),
        },
      },
      include: {
        fromWarehouseInternal: { select: { id: true, title: true } },
        items: {
          include: {
            product: { select: { id: true, title: true, article: true } },
          },
        },
      },
    });

    res.status(201).json({ data: shipment });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Ошибка создания отгрузки" });
  }
});

/**
 * PUT /shipments/:id/status
 * Обновить статус отгрузки
 */
router.put("/shipments/:id/status", requireRole("warehouse", "write"), async (req: Request, res: Response) => {
  try {
    const companyId = req.companyId;
    const { id } = req.params;
    const { status } = req.body;

    if (!status) {
      res.status(400).json({ error: "Необходимо указать статус" });
      return;
    }

    const validStatuses = ["DRAFT", "ASSEMBLING", "SHIPPED", "ACCEPTED", "CANCELLED"];
    if (!validStatuses.includes(status)) {
      res.status(400).json({ error: `Допустимые статусы: ${validStatuses.join(", ")}` });
      return;
    }

    const shipment = await prisma.shipment.findFirst({
      where: { id, companyId },
    });

    if (!shipment) {
      res.status(404).json({ error: "Отгрузка не найдена" });
      return;
    }

    const updated = await prisma.shipment.update({
      where: { id },
      data: { status },
      include: {
        fromWarehouseInternal: { select: { id: true, title: true } },
        items: {
          include: {
            product: { select: { id: true, title: true, article: true } },
          },
        },
      },
    });

    res.json({ data: updated });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Ошибка обновления статуса отгрузки" });
  }
});

export const warehouseRouter = router;
