import { Router, Request, Response } from "express";
import { prisma } from "../lib/prisma.js";
import { requireRole } from "../middleware/roles.js";

const router = Router();

router.use(requireRole("dashboard"));

/**
 * GET /
 * Агрегированные KPI для дашборда компании
 */
router.get("/", async (req: Request, res: Response) => {
  try {
    const companyId = req.companyId;
    const days = parseInt(req.query.days as string) || 30;
    const dateFrom = new Date();
    dateFrom.setDate(dateFrom.getDate() - days);

    // --- Параллельные запросы для KPI ---
    const [
      ordersAgg,
      ordersCount,
      expensesAgg,
      stocksAgg,
      adSpendAgg,
      adRevenueAgg,
      warningsCount,
      chartRaw,
      recentNotifications,
    ] = await Promise.all([
      // Выручка за период
      prisma.order.aggregate({
        where: {
          companyId,
          createdAtMarketplace: { gte: dateFrom },
          status: { notIn: ["CANCELLED", "RETURNED"] },
        },
        _sum: { revenueTotal: true },
      }),
      // Количество заказов
      prisma.order.count({
        where: {
          companyId,
          createdAtMarketplace: { gte: dateFrom },
          status: { notIn: ["CANCELLED", "RETURNED"] },
        },
      }),
      // Расходы за период
      prisma.financeOperation.aggregate({
        where: {
          companyId,
          operationType: "EXPENSE",
          operationDate: { gte: dateFrom },
        },
        _sum: { amount: true },
      }),
      // Итого остатков
      prisma.stock.aggregate({
        where: {
          product: { companyId },
        },
        _sum: { quantity: true },
      }),
      // Расходы на рекламу
      prisma.adStatsDaily.aggregate({
        where: {
          campaign: { companyId },
          date: { gte: dateFrom },
        },
        _sum: { spend: true },
      }),
      // Доход с рекламы
      prisma.adStatsDaily.aggregate({
        where: {
          campaign: { companyId },
          date: { gte: dateFrom },
        },
        _sum: { revenue: true },
      }),
      // Количество непрочитанных предупреждений
      prisma.notification.count({
        where: {
          companyId,
          isRead: false,
          level: { in: ["CRITICAL", "IMPORTANT"] },
        },
      }),
      // Данные для графика: заказы по дням за последние 30 дней
      prisma.$queryRaw<Array<{ day: Date; revenue: number; cnt: bigint }>>`
        SELECT
          DATE_TRUNC('day', o.created_at_marketplace) AS day,
          COALESCE(SUM(o.revenue_total), 0)::float AS revenue,
          COUNT(o.id) AS cnt
        FROM orders o
        WHERE o.company_id = ${companyId}
          AND o.created_at_marketplace >= ${dateFrom}
          AND o.status NOT IN ('CANCELLED', 'RETURNED')
        GROUP BY day
        ORDER BY day
      `,
      // Последние 10 уведомлений
      prisma.notification.findMany({
        where: { companyId },
        orderBy: { createdAt: "desc" },
        take: 10,
      }),
    ]);

    const revenue = Number(ordersAgg._sum.revenueTotal ?? 0);
    const expenses = Number(expensesAgg._sum.amount ?? 0);
    const profit = revenue - expenses;
    const marginPercent = revenue > 0 ? Math.round((profit / revenue) * 10000) / 100 : 0;
    const stocksTotal = stocksAgg._sum.quantity ?? 0;
    const adSpend = Number(adSpendAgg._sum.spend ?? 0);
    const adRevenue = Number(adRevenueAgg._sum.revenue ?? 0);
    const drr = adRevenue > 0 ? Math.round((adSpend / adRevenue) * 10000) / 100 : 0;

    // Формируем данные графика
    const chart = chartRaw.map((row) => ({
      day: row.day,
      revenue: Number(row.revenue),
      count: Number(row.cnt),
    }));

    res.json({
      kpi: {
        revenue,
        ordersCount,
        profit,
        marginPercent,
        stocksTotal,
        adSpend,
        drr,
        warningsCount,
      },
      chart,
      events: recentNotifications,
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Ошибка загрузки дашборда" });
  }
});

export const dashboardRouter = router;
