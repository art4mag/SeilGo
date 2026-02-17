import { Request } from "express";

/** Извлекает companyId из заголовка x-company-id */
export function getCompanyId(req: Request): string {
  const val = req.headers["x-company-id"];
  if (Array.isArray(val)) return val[0] ?? "";
  return val ?? "";
}
