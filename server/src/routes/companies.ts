import { Router, Request, Response } from "express";
import { prisma } from "../lib/prisma.js";

const router = Router();

/**
 * GET /
 * Список компаний, к которым у пользователя есть роль (или все, если isOwner)
 */
router.get("/", async (req: Request, res: Response) => {
  try {
    if (req.auth!.isOwner) {
      const companies = await prisma.company.findMany({
        orderBy: { createdAt: "desc" },
        include: {
          _count: { select: { roles: true, connections: true } },
        },
      });
      res.json({ data: companies });
      return;
    }

    const roles = await prisma.companyRole.findMany({
      where: { accountId: req.auth!.accountId },
      include: {
        company: {
          include: {
            _count: { select: { roles: true, connections: true } },
          },
        },
      },
    });

    const companies = roles.map((r) => ({
      ...r.company,
      myRole: r.role,
    }));

    res.json({ data: companies });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Ошибка получения списка компаний" });
  }
});

/**
 * POST /
 * Создать компанию + добавить текущего пользователя как ADMIN
 */
router.post("/", async (req: Request, res: Response) => {
  try {
    const { title, inn, taxRatePercent, currency } = req.body;

    if (!title) {
      res.status(400).json({ error: "Название компании обязательно" });
      return;
    }

    const company = await prisma.company.create({
      data: {
        title,
        inn: inn || null,
        taxRatePercent: taxRatePercent ?? 6,
        currency: currency || "RUB",
        roles: {
          create: {
            accountId: req.auth!.accountId,
            role: "ADMIN",
          },
        },
      },
      include: {
        roles: true,
      },
    });

    res.status(201).json({ data: company });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Ошибка создания компании" });
  }
});

/**
 * GET /:id
 * Детали компании
 */
router.get("/:id", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const company = await prisma.company.findUnique({
      where: { id },
      include: {
        roles: {
          include: {
            account: {
              select: { id: true, email: true, displayName: true },
            },
          },
        },
        _count: {
          select: {
            connections: true,
            products: true,
            orders: true,
          },
        },
      },
    });

    if (!company) {
      res.status(404).json({ error: "Компания не найдена" });
      return;
    }

    // Проверка доступа: owner или есть роль
    if (!req.auth!.isOwner) {
      const hasRole = company.roles.some((r) => r.accountId === req.auth!.accountId);
      if (!hasRole) {
        res.status(403).json({ error: "Нет доступа к этой компании" });
        return;
      }
    }

    res.json({ data: company });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Ошибка получения компании" });
  }
});

/**
 * PUT /:id
 * Обновить поля компании
 */
router.put("/:id", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { title, inn, taxRatePercent, currency, isActive } = req.body;

    // Проверка доступа: owner или ADMIN роль
    if (!req.auth!.isOwner) {
      const role = await prisma.companyRole.findUnique({
        where: {
          accountId_companyId: {
            accountId: req.auth!.accountId,
            companyId: id,
          },
        },
      });

      if (!role || role.role !== "ADMIN") {
        res.status(403).json({ error: "Только администратор может редактировать компанию" });
        return;
      }
    }

    const company = await prisma.company.update({
      where: { id },
      data: {
        ...(title !== undefined && { title }),
        ...(inn !== undefined && { inn }),
        ...(taxRatePercent !== undefined && { taxRatePercent }),
        ...(currency !== undefined && { currency }),
        ...(isActive !== undefined && { isActive }),
      },
    });

    res.json({ data: company });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Ошибка обновления компании" });
  }
});

export const companiesRouter = router;
