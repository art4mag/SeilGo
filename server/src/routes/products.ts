import { Router, Request, Response } from "express";
import { Prisma } from "@prisma/client";
import { prisma } from "../lib/prisma.js";
import { requireRole } from "../middleware/roles.js";

const router = Router();

router.use(requireRole("products"));

/**
 * GET /
 * Список товаров с фильтрами и пагинацией
 */
router.get("/", async (req: Request, res: Response) => {
  try {
    const companyId = req.companyId;
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 20));
    const skip = (page - 1) * limit;

    const { marketplace, brand, search } = req.query;

    const where: Prisma.ProductWhereInput = {
      companyId,
      ...(marketplace && { marketplace: marketplace as any }),
      ...(brand && { brand: { contains: brand as string, mode: "insensitive" } }),
      ...(search && {
        OR: [
          { title: { contains: search as string, mode: "insensitive" } },
          { article: { contains: search as string, mode: "insensitive" } },
          { brand: { contains: search as string, mode: "insensitive" } },
        ],
      }),
    };

    const [data, total] = await Promise.all([
      prisma.product.findMany({
        where,
        skip,
        take: limit,
        orderBy: { updatedAt: "desc" },
        include: {
          stocks: {
            select: { quantity: true, warehouseType: true },
          },
          unitEconomicsCache: {
            take: 1,
            orderBy: { updatedAt: "desc" },
            select: {
              price: true,
              profitNet: true,
              marginPercent: true,
              roiPercent: true,
            },
          },
        },
      }),
      prisma.product.count({ where }),
    ]);

    // Суммируем остатки по каждому продукту
    const products = data.map((p) => {
      const stockTotal = p.stocks.reduce((sum, s) => sum + s.quantity, 0);
      const latestUE = p.unitEconomicsCache[0] || null;
      return {
        ...p,
        stockTotal,
        unitEconomics: latestUE
          ? {
              price: Number(latestUE.price),
              profitNet: Number(latestUE.profitNet),
              marginPercent: latestUE.marginPercent ? Number(latestUE.marginPercent) : null,
              roiPercent: latestUE.roiPercent ? Number(latestUE.roiPercent) : null,
            }
          : null,
        stocks: undefined,
        unitEconomicsCache: undefined,
      };
    });

    res.json({ data: products, total, page, limit });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Ошибка получения товаров" });
  }
});

/**
 * GET /:id
 * Полная информация о товаре
 */
router.get("/:id", async (req: Request, res: Response) => {
  try {
    const companyId = req.companyId;
    const { id } = req.params;

    const product = await prisma.product.findFirst({
      where: { id, companyId },
      include: {
        stocks: {
          include: {
            warehouseInternal: { select: { id: true, title: true } },
            warehouseMarketplace: { select: { id: true, title: true } },
          },
        },
        costInputs: true,
        unitEconomicsCache: {
          orderBy: { updatedAt: "desc" },
          include: {
            warehouseMarketplace: { select: { id: true, title: true } },
          },
        },
        _count: { select: { orderItems: true } },
      },
    });

    if (!product) {
      res.status(404).json({ error: "Товар не найден" });
      return;
    }

    // Конвертируем Decimal поля в числа
    const result = {
      ...product,
      costInputs: product.costInputs.map((ci) => ({
        ...ci,
        costPrice: Number(ci.costPrice),
        packing: Number(ci.packing),
        deliveryToInternal: Number(ci.deliveryToInternal),
        otherCosts: Number(ci.otherCosts),
        drrPlanPercent: ci.drrPlanPercent ? Number(ci.drrPlanPercent) : null,
        minPriceManual: ci.minPriceManual ? Number(ci.minPriceManual) : null,
      })),
      unitEconomicsCache: product.unitEconomicsCache.map((ue) => ({
        ...ue,
        price: Number(ue.price),
        marketplaceFees: Number(ue.marketplaceFees),
        logistics: Number(ue.logistics),
        storage: Number(ue.storage),
        adSpendUnit: Number(ue.adSpendUnit),
        costPrice: Number(ue.costPrice),
        taxAmount: Number(ue.taxAmount),
        profitNet: Number(ue.profitNet),
        marginPercent: ue.marginPercent ? Number(ue.marginPercent) : null,
        roiPercent: ue.roiPercent ? Number(ue.roiPercent) : null,
        minPriceCalc: ue.minPriceCalc ? Number(ue.minPriceCalc) : null,
      })),
      ordersCount: product._count.orderItems,
    };

    res.json({ data: result });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Ошибка получения товара" });
  }
});

/**
 * GET /:id/unit-economics
 * Юнит-экономика по складам + средневзвешенная
 */
router.get("/:id/unit-economics", async (req: Request, res: Response) => {
  try {
    const companyId = req.companyId;
    const { id } = req.params;

    const cacheEntries = await prisma.productUnitEconomicsCache.findMany({
      where: { productId: id, companyId },
      include: {
        warehouseMarketplace: { select: { id: true, title: true } },
      },
      orderBy: { updatedAt: "desc" },
    });

    if (cacheEntries.length === 0) {
      res.json({ data: { byWarehouse: [], weighted: null } });
      return;
    }

    const byWarehouse = cacheEntries.map((ue) => ({
      ...ue,
      price: Number(ue.price),
      marketplaceFees: Number(ue.marketplaceFees),
      logistics: Number(ue.logistics),
      storage: Number(ue.storage),
      adSpendUnit: Number(ue.adSpendUnit),
      costPrice: Number(ue.costPrice),
      taxAmount: Number(ue.taxAmount),
      profitNet: Number(ue.profitNet),
      marginPercent: ue.marginPercent ? Number(ue.marginPercent) : null,
      roiPercent: ue.roiPercent ? Number(ue.roiPercent) : null,
      minPriceCalc: ue.minPriceCalc ? Number(ue.minPriceCalc) : null,
    }));

    // Средневзвешенная по всем складам
    const count = cacheEntries.length;
    const weighted = {
      price: byWarehouse.reduce((s, e) => s + e.price, 0) / count,
      marketplaceFees: byWarehouse.reduce((s, e) => s + e.marketplaceFees, 0) / count,
      logistics: byWarehouse.reduce((s, e) => s + e.logistics, 0) / count,
      storage: byWarehouse.reduce((s, e) => s + e.storage, 0) / count,
      adSpendUnit: byWarehouse.reduce((s, e) => s + e.adSpendUnit, 0) / count,
      costPrice: byWarehouse.reduce((s, e) => s + e.costPrice, 0) / count,
      taxAmount: byWarehouse.reduce((s, e) => s + e.taxAmount, 0) / count,
      profitNet: byWarehouse.reduce((s, e) => s + e.profitNet, 0) / count,
      marginPercent:
        byWarehouse.reduce((s, e) => s + (e.marginPercent ?? 0), 0) / count,
      roiPercent:
        byWarehouse.reduce((s, e) => s + (e.roiPercent ?? 0), 0) / count,
    };

    res.json({ data: { byWarehouse, weighted } });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Ошибка получения юнит-экономики" });
  }
});

/**
 * PUT /:id/cost
 * Создать или обновить себестоимость товара
 */
router.put("/:id/cost", requireRole("products", "write"), async (req: Request, res: Response) => {
  try {
    const companyId = req.companyId;
    const { id: productId } = req.params;
    const {
      warehouseMarketplaceId,
      costPrice,
      packing,
      deliveryToInternal,
      otherCosts,
      drrPlanPercent,
      minPriceManual,
    } = req.body;

    // Проверяем, что товар принадлежит компании
    const product = await prisma.product.findFirst({
      where: { id: productId, companyId },
    });

    if (!product) {
      res.status(404).json({ error: "Товар не найден" });
      return;
    }

    if (costPrice === undefined || costPrice === null) {
      res.status(400).json({ error: "Себестоимость обязательна" });
      return;
    }

    // Upsert: ищем по productId + companyId + warehouseMarketplaceId
    const existing = await prisma.productCostInput.findFirst({
      where: {
        productId,
        companyId,
        warehouseMarketplaceId: warehouseMarketplaceId || null,
      },
    });

    let costInput;
    if (existing) {
      costInput = await prisma.productCostInput.update({
        where: { id: existing.id },
        data: {
          costPrice,
          packing: packing ?? 0,
          deliveryToInternal: deliveryToInternal ?? 0,
          otherCosts: otherCosts ?? 0,
          drrPlanPercent: drrPlanPercent ?? null,
          minPriceManual: minPriceManual ?? null,
        },
      });
    } else {
      costInput = await prisma.productCostInput.create({
        data: {
          productId,
          companyId,
          warehouseMarketplaceId: warehouseMarketplaceId || null,
          costPrice,
          packing: packing ?? 0,
          deliveryToInternal: deliveryToInternal ?? 0,
          otherCosts: otherCosts ?? 0,
          drrPlanPercent: drrPlanPercent ?? null,
          minPriceManual: minPriceManual ?? null,
        },
      });
    }

    res.json({
      data: {
        ...costInput,
        costPrice: Number(costInput.costPrice),
        packing: Number(costInput.packing),
        deliveryToInternal: Number(costInput.deliveryToInternal),
        otherCosts: Number(costInput.otherCosts),
        drrPlanPercent: costInput.drrPlanPercent ? Number(costInput.drrPlanPercent) : null,
        minPriceManual: costInput.minPriceManual ? Number(costInput.minPriceManual) : null,
      },
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Ошибка обновления себестоимости" });
  }
});

export const productsRouter = router;
