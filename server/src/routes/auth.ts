import { Router, Request, Response } from "express";
import bcrypt from "bcryptjs";
import { prisma } from "../lib/prisma.js";
import { signToken, authMiddleware } from "../middleware/auth.js";

const router = Router();

/**
 * POST /login
 * Авторизация по email + пароль
 */
router.post("/login", async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({ error: "Необходимо указать email и пароль" });
      return;
    }

    const account = await prisma.account.findUnique({
      where: { email: email.toLowerCase().trim() },
    });

    if (!account) {
      res.status(401).json({ error: "Неверный email или пароль" });
      return;
    }

    if (account.status === "BANNED") {
      res.status(403).json({ error: "Аккаунт заблокирован" });
      return;
    }

    const valid = await bcrypt.compare(password, account.passwordHash);
    if (!valid) {
      res.status(401).json({ error: "Неверный email или пароль" });
      return;
    }

    const token = signToken({
      accountId: account.id,
      email: account.email,
      isOwner: account.isOwner,
    });

    res.json({
      token,
      account: {
        id: account.id,
        email: account.email,
        displayName: account.displayName,
        phone: account.phone,
        isOwner: account.isOwner,
        status: account.status,
        createdAt: account.createdAt,
      },
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Ошибка авторизации" });
  }
});

/**
 * POST /logout
 * Выход (no-op, токен на клиенте удаляется)
 */
router.post("/logout", (_req: Request, res: Response) => {
  res.json({ success: true, message: "Сессия завершена" });
});

/**
 * GET /me
 * Текущий аккаунт с компаниями и ролями
 */
router.get("/me", authMiddleware, async (req: Request, res: Response) => {
  try {
    const account = await prisma.account.findUnique({
      where: { id: req.auth!.accountId },
      select: {
        id: true,
        email: true,
        phone: true,
        displayName: true,
        isOwner: true,
        status: true,
        createdAt: true,
        updatedAt: true,
        companyRoles: {
          include: {
            company: {
              select: {
                id: true,
                title: true,
                inn: true,
                currency: true,
                isActive: true,
              },
            },
          },
        },
      },
    });

    if (!account) {
      res.status(404).json({ error: "Аккаунт не найден" });
      return;
    }

    res.json({ account });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Ошибка получения профиля" });
  }
});

export const authRouter = router;
