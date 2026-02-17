import { Router, Request, Response } from "express";
import { Prisma } from "@prisma/client";
import { prisma } from "../lib/prisma.js";
import { requireRole } from "../middleware/roles.js";

const router = Router();

router.use(requireRole("finance"));

/**
 * GET /dds
 * Движение денежных средств (ДДС) — список операций с фильтрами
 */
router.get("/dds", async (req: Request, res: Response) => {
  try {
    const companyId = req.companyId;
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 20));
    const skip = (page - 1) * limit;

    const { type, dateFrom, dateTo, category } = req.query;

    const where: Prisma.FinanceOperationWhereInput = {
      companyId,
      ...(type && { operationType: type as any }),
      ...(category && { category: { contains: category as string, mode: "insensitive" } }),
      ...(dateFrom || dateTo
        ? {
            operationDate: {
              ...(dateFrom && { gte: new Date(dateFrom as string) }),
              ...(dateTo && { lte: new Date(dateTo as string) }),
            },
          }
        : {}),
    };

    const [data, total] = await Promise.all([
      prisma.financeOperation.findMany({
        where,
        skip,
        take: limit,
        orderBy: { operationDate: "desc" },
      }),
      prisma.financeOperation.count({ where }),
    ]);

    const operations = data.map((op) => ({
      ...op,
      amount: Number(op.amount),
    }));

    res.json({ data: operations, total, page, limit });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Ошибка получения ДДС" });
  }
});

/**
 * GET /opiu
 * Отчёт о прибылях и убытках (ОПиУ) — агрегация доходов и расходов по категориям
 */
router.get("/opiu", async (req: Request, res: Response) => {
  try {
    const companyId = req.companyId;
    const { dateFrom, dateTo } = req.query;

    const dateFilter: Prisma.FinanceOperationWhereInput = {
      companyId,
      ...(dateFrom || dateTo
        ? {
            operationDate: {
              ...(dateFrom && { gte: new Date(dateFrom as string) }),
              ...(dateTo && { lte: new Date(dateTo as string) }),
            },
          }
        : {}),
    };

    // Доходы по категориям
    const incomeByCategory = await prisma.financeOperation.groupBy({
      by: ["category"],
      where: { ...dateFilter, operationType: "INCOME" },
      _sum: { amount: true },
    });

    // Расходы по категориям
    const expenseByCategory = await prisma.financeOperation.groupBy({
      by: ["category"],
      where: { ...dateFilter, operationType: "EXPENSE" },
      _sum: { amount: true },
    });

    const income = incomeByCategory.map((g) => ({
      category: g.category || "Без категории",
      amount: Number(g._sum.amount ?? 0),
    }));

    const expenses = expenseByCategory.map((g) => ({
      category: g.category || "Без категории",
      amount: Number(g._sum.amount ?? 0),
    }));

    const totalIncome = income.reduce((s, i) => s + i.amount, 0);
    const totalExpenses = expenses.reduce((s, e) => s + e.amount, 0);
    const profit = totalIncome - totalExpenses;
    const marginPercent = totalIncome > 0 ? Math.round((profit / totalIncome) * 10000) / 100 : 0;

    res.json({
      data: {
        income,
        expenses,
        totalIncome,
        totalExpenses,
        profit,
        marginPercent,
      },
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Ошибка формирования ОПиУ" });
  }
});

/**
 * POST /operations
 * Создать финансовую операцию
 */
router.post("/operations", requireRole("finance", "write"), async (req: Request, res: Response) => {
  try {
    const companyId = req.companyId;
    const { operationType, category, amount, operationDate, description, marketplace } = req.body;

    if (!operationType || amount === undefined) {
      res.status(400).json({ error: "Тип операции и сумма обязательны" });
      return;
    }

    const operation = await prisma.financeOperation.create({
      data: {
        companyId,
        operationType,
        category: category || null,
        amount,
        operationDate: operationDate ? new Date(operationDate) : new Date(),
        description: description || null,
        marketplace: marketplace || null,
      },
    });

    res.status(201).json({
      data: {
        ...operation,
        amount: Number(operation.amount),
      },
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Ошибка создания операции" });
  }
});

/**
 * POST /transfers
 * Перевод между юр.лицами: создаёт CompanyTransfer + 2 FinanceOperation
 */
router.post("/transfers", requireRole("finance", "write"), async (req: Request, res: Response) => {
  try {
    const companyId = req.companyId;
    const { toCompanyId, amount, description, transferDate } = req.body;

    if (!toCompanyId || amount === undefined) {
      res.status(400).json({ error: "Получатель и сумма обязательны" });
      return;
    }

    if (toCompanyId === companyId) {
      res.status(400).json({ error: "Нельзя перевести средства самому себе" });
      return;
    }

    // Проверяем существование компании-получателя
    const toCompany = await prisma.company.findUnique({
      where: { id: toCompanyId },
    });

    if (!toCompany) {
      res.status(404).json({ error: "Компания-получатель не найдена" });
      return;
    }

    const date = transferDate ? new Date(transferDate) : new Date();
    const groupId = crypto.randomUUID();

    // Создаём всё в одной транзакции
    const [transfer] = await prisma.$transaction([
      prisma.companyTransfer.create({
        data: {
          fromCompanyId: companyId,
          toCompanyId,
          amount,
          description: description || null,
          transferDate: date,
        },
      }),
      prisma.financeOperation.create({
        data: {
          companyId,
          operationType: "TRANSFER_OUT",
          category: "Перевод между юр.лицами",
          amount,
          operationDate: date,
          description: `Перевод в ${toCompany.title}`,
          transferGroupId: groupId,
        },
      }),
      prisma.financeOperation.create({
        data: {
          companyId: toCompanyId,
          operationType: "TRANSFER_IN",
          category: "Перевод между юр.лицами",
          amount,
          operationDate: date,
          description: `Перевод от ${companyId}`,
          transferGroupId: groupId,
        },
      }),
    ]);

    res.status(201).json({
      data: {
        ...transfer,
        amount: Number(transfer.amount),
      },
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Ошибка создания перевода" });
  }
});

/**
 * GET /transfers
 * Список переводов между юр.лицами
 */
router.get("/transfers", async (req: Request, res: Response) => {
  try {
    const companyId = req.companyId;
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 20));
    const skip = (page - 1) * limit;

    const where: Prisma.CompanyTransferWhereInput = {
      OR: [{ fromCompanyId: companyId }, { toCompanyId: companyId }],
    };

    const [data, total] = await Promise.all([
      prisma.companyTransfer.findMany({
        where,
        skip,
        take: limit,
        orderBy: { transferDate: "desc" },
        include: {
          fromCompany: { select: { id: true, title: true } },
          toCompany: { select: { id: true, title: true } },
        },
      }),
      prisma.companyTransfer.count({ where }),
    ]);

    const transfers = data.map((t) => ({
      ...t,
      amount: Number(t.amount),
    }));

    res.json({ data: transfers, total, page, limit });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Ошибка получения переводов" });
  }
});

export const financeRouter = router;
