import { Request, Response, NextFunction } from "express";
import { UserRole } from "@prisma/client";
import { prisma } from "../lib/prisma.js";

// Какие роли имеют доступ к каким модулям
const MODULE_ACCESS: Record<string, { read: UserRole[]; write: UserRole[] }> = {
  dashboard: {
    read: ["ADMIN", "MANAGER", "ANALYST", "PRODUCT_MANAGER", "PURCHASING", "LOGISTICS", "ACCOUNTANT"],
    write: ["ADMIN"],
  },
  connections: {
    read: ["ADMIN"],
    write: ["ADMIN"],
  },
  products: {
    read: ["ADMIN", "MANAGER", "ANALYST", "PRODUCT_MANAGER", "PURCHASING"],
    write: ["ADMIN", "PRODUCT_MANAGER"],
  },
  orders: {
    read: ["ADMIN", "MANAGER", "ANALYST", "PRODUCT_MANAGER", "LOGISTICS"],
    write: ["ADMIN"],
  },
  finance: {
    read: ["ADMIN", "MANAGER", "ANALYST", "ACCOUNTANT"],
    write: ["ADMIN", "ACCOUNTANT"],
  },
  warehouse: {
    read: ["ADMIN", "PURCHASING", "LOGISTICS"],
    write: ["ADMIN", "PURCHASING", "LOGISTICS"],
  },
  plan: {
    read: ["ADMIN", "MANAGER", "ANALYST"],
    write: ["ADMIN", "MANAGER"],
  },
  sandbox: {
    read: ["ADMIN", "MANAGER", "ANALYST", "PRODUCT_MANAGER", "PURCHASING"],
    write: ["ADMIN", "MANAGER", "ANALYST", "PRODUCT_MANAGER", "PURCHASING"],
  },
  kanban: {
    read: ["ADMIN", "MANAGER", "PRODUCT_MANAGER", "PURCHASING", "LOGISTICS"],
    write: ["ADMIN", "MANAGER", "PRODUCT_MANAGER", "PURCHASING", "LOGISTICS"],
  },
  notifications: {
    read: ["ADMIN", "MANAGER", "ANALYST", "PRODUCT_MANAGER", "PURCHASING", "LOGISTICS", "ACCOUNTANT"],
    write: ["ADMIN"],
  },
  settings: {
    read: ["ADMIN"],
    write: ["ADMIN"],
  },
};

export function requireRole(module: string, access: "read" | "write" = "read") {
  return async (req: Request, res: Response, next: NextFunction) => {
    if (!req.auth) {
      res.status(401).json({ error: "Требуется авторизация" });
      return;
    }

    // Owner имеет полный доступ
    if (req.auth.isOwner) {
      next();
      return;
    }

    const companyId = req.headers["x-company-id"] as string;
    if (!companyId) {
      res.status(400).json({ error: "Требуется выбрать юр.лицо (x-company-id)" });
      return;
    }

    const role = await prisma.companyRole.findUnique({
      where: {
        accountId_companyId: {
          accountId: req.auth.accountId,
          companyId,
        },
      },
    });

    if (!role) {
      res.status(403).json({ error: "Нет доступа к этому юр.лицу" });
      return;
    }

    const moduleConfig = MODULE_ACCESS[module];
    if (!moduleConfig) {
      next();
      return;
    }

    const allowedRoles = moduleConfig[access];
    if (!allowedRoles.includes(role.role)) {
      res.status(403).json({ error: "Недоступно по уровню доступа" });
      return;
    }

    next();
  };
}
