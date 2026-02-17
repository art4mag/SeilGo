import { Router, Request, Response } from "express";
import { requireRole } from "../middleware/roles.js";

const router = Router();

router.use(requireRole("sandbox"));

/**
 * POST /calc-unit
 * Калькулятор юнит-экономики из ручных входных данных
 */
router.post("/calc-unit", async (req: Request, res: Response) => {
  try {
    const { price, costPrice, fees, logistics, adSpend, taxRate } = req.body;

    if (price === undefined || costPrice === undefined) {
      res.status(400).json({ error: "Цена и себестоимость обязательны" });
      return;
    }

    const p = Number(price);
    const cp = Number(costPrice);
    const f = Number(fees ?? 0);
    const l = Number(logistics ?? 0);
    const ad = Number(adSpend ?? 0);
    const tr = Number(taxRate ?? 6);

    // Валовая прибыль = цена - себестоимость - комиссии - логистика - реклама
    const grossProfit = p - cp - f - l - ad;

    // Налог от выручки
    const tax = Math.round(p * (tr / 100) * 100) / 100;

    // Чистая прибыль
    const netProfit = Math.round((grossProfit - tax) * 100) / 100;

    // Маржинальность
    const margin = p > 0 ? Math.round((netProfit / p) * 10000) / 100 : 0;

    // ROI = чистая прибыль / (себестоимость + все расходы) * 100
    const totalCosts = cp + f + l + ad + tax;
    const roi = totalCosts > 0 ? Math.round((netProfit / totalCosts) * 10000) / 100 : 0;

    // Минимальная цена (при нулевой прибыли): себестоимость + комиссии + логистика + реклама + налог
    // netProfit = price - cp - f - l - ad - price * tr/100 = 0
    // price * (1 - tr/100) = cp + f + l + ad
    // price = (cp + f + l + ad) / (1 - tr/100)
    const minPrice =
      tr < 100
        ? Math.round(((cp + f + l + ad) / (1 - tr / 100)) * 100) / 100
        : 0;

    res.json({
      data: {
        grossProfit: Math.round(grossProfit * 100) / 100,
        tax,
        netProfit,
        margin,
        roi,
        minPrice,
      },
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Ошибка расчёта юнит-экономики" });
  }
});

/**
 * POST /calc-batch
 * Калькулятор партии
 */
router.post("/calc-batch", async (req: Request, res: Response) => {
  try {
    const { budget, costPrice, expectedPrice, expectedDemand, fees, logistics, taxRate } = req.body;

    if (budget === undefined || costPrice === undefined || expectedPrice === undefined) {
      res.status(400).json({ error: "Бюджет, себестоимость и ожидаемая цена обязательны" });
      return;
    }

    const b = Number(budget);
    const cp = Number(costPrice);
    const ep = Number(expectedPrice);
    const demand = Number(expectedDemand ?? 0);
    const f = Number(fees ?? 0);
    const l = Number(logistics ?? 0);
    const tr = Number(taxRate ?? 6);

    if (cp <= 0) {
      res.status(400).json({ error: "Себестоимость должна быть больше нуля" });
      return;
    }

    // Размер партии = бюджет / себестоимость (округляем вниз)
    const batchSize = Math.floor(b / cp);

    if (batchSize <= 0) {
      res.status(400).json({ error: "Бюджет слишком мал для закупки хотя бы одной единицы" });
      return;
    }

    // Выручка = min(batchSize, demand) * expectedPrice (если demand=0, продаём всё)
    const soldUnits = demand > 0 ? Math.min(batchSize, demand) : batchSize;
    const revenue = Math.round(soldUnits * ep * 100) / 100;

    // Расходы
    const costTotal = Math.round(batchSize * cp * 100) / 100;
    const feesTotal = Math.round(soldUnits * f * 100) / 100;
    const logisticsTotal = Math.round(soldUnits * l * 100) / 100;
    const taxTotal = Math.round(revenue * (tr / 100) * 100) / 100;
    const costs = Math.round((costTotal + feesTotal + logisticsTotal + taxTotal) * 100) / 100;

    // Прибыль
    const profit = Math.round((revenue - costs) * 100) / 100;

    // ROI
    const roi = costs > 0 ? Math.round((profit / costs) * 10000) / 100 : 0;

    // Окупаемость в днях (при равномерных продажах demand штук/месяц)
    let paybackDays = 0;
    if (demand > 0 && profit > 0) {
      const dailySales = demand / 30;
      const profitPerUnit = profit / soldUnits;
      const daysToSell = batchSize / dailySales;
      paybackDays = Math.ceil(daysToSell);
    } else if (profit > 0) {
      paybackDays = 30; // условно 30 дней при неизвестном спросе
    }

    res.json({
      data: {
        batchSize,
        revenue,
        costs,
        profit,
        roi,
        paybackDays,
      },
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Ошибка расчёта партии" });
  }
});

export const sandboxRouter = router;
