import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { prisma } from "../lib/prisma.js";

const JWT_SECRET = process.env.JWT_SECRET || "seilgo-dev-secret-change-me";

export interface AuthPayload {
  accountId: string;
  email: string;
  isOwner: boolean;
}

declare global {
  namespace Express {
    interface Request {
      auth?: AuthPayload;
      companyId: string;
    }
  }
}

export function signToken(payload: AuthPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "7d" });
}

export function verifyToken(token: string): AuthPayload {
  return jwt.verify(token, JWT_SECRET) as AuthPayload;
}

export async function authMiddleware(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    res.status(401).json({ error: "Требуется авторизация" });
    return;
  }

  try {
    const token = header.slice(7);
    const payload = verifyToken(token);

    // Проверяем, что аккаунт существует и не заблокирован
    const account = await prisma.account.findUnique({
      where: { id: payload.accountId },
      select: { id: true, status: true, isOwner: true },
    });

    if (!account || account.status === "BANNED") {
      res.status(403).json({ error: "Аккаунт заблокирован" });
      return;
    }

    req.auth = payload;
    // Извлекаем companyId из заголовка для удобства
    const cid = req.headers["x-company-id"];
    req.companyId = Array.isArray(cid) ? cid[0] ?? "" : cid ?? "";
    next();
  } catch {
    res.status(401).json({ error: "Неверный токен" });
  }
}

export function ownerOnly(req: Request, res: Response, next: NextFunction) {
  if (!req.auth?.isOwner) {
    res.status(403).json({ error: "Доступ только для владельца" });
    return;
  }
  next();
}
