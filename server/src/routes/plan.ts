import { Router, Request, Response } from "express";
import { prisma } from "../lib/prisma.js";
import { requireRole } from "../middleware/roles.js";

const router = Router();

router.use(requireRole("plan"));

/**
 * GET /
 * Список планов продаж для компании
 */
router.get("/", async (req: Request, res: Response) => {
  try {
    const companyId = req.companyId;
    const { year } = req.query;

    const where: any = { companyId };
    if (year) {
      where.year = parseInt(year as string);
    }

    const plans = await prisma.salesPlanMonthly.findMany({
      where,
      orderBy: [{ year: "desc" }, { month: "asc" }],
    });

    const data = plans.map((p) => ({
      ...p,
      planRevenue: Number(p.planRevenue),
      factRevenue: Number(p.factRevenue),
    }));

    res.json({ data });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Ошибка получения планов" });
  }
});

/**
 * POST /
 * Создать или обновить план продаж (upsert по companyId + year + month)
 */
router.post("/", requireRole("plan", "write"), async (req: Request, res: Response) => {
  try {
    const companyId = req.companyId;
    const { year, month, planUnits, planRevenue } = req.body;

    if (!year || !month) {
      res.status(400).json({ error: "Год и месяц обязательны" });
      return;
    }

    if (month < 1 || month > 12) {
      res.status(400).json({ error: "Месяц должен быть от 1 до 12" });
      return;
    }

    const plan = await prisma.salesPlanMonthly.upsert({
      where: {
        companyId_year_month: {
          companyId,
          year: parseInt(year),
          month: parseInt(month),
        },
      },
      update: {
        ...(planUnits !== undefined && { planUnits: parseInt(planUnits) }),
        ...(planRevenue !== undefined && { planRevenue }),
      },
      create: {
        companyId,
        year: parseInt(year),
        month: parseInt(month),
        planUnits: planUnits ? parseInt(planUnits) : 0,
        planRevenue: planRevenue ?? 0,
      },
    });

    res.json({
      data: {
        ...plan,
        planRevenue: Number(plan.planRevenue),
        factRevenue: Number(plan.factRevenue),
      },
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Ошибка сохранения плана" });
  }
});

export const planRouter = router;
