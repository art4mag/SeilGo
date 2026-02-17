import {
  PrismaClient,
  Marketplace,
  UserRole,
  OrderStatus,
  NotificationLevel,
  FinanceOperationType,
  WarehouseType,
  ShipmentStatus,
} from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

// ═══════════════════════════════════════
// Вспомогательные функции
// ═══════════════════════════════════════

/** Дата N дней назад */
function daysAgo(n: number): Date {
  const d = new Date();
  d.setDate(d.getDate() - n);
  d.setHours(Math.floor(Math.random() * 14) + 8, Math.floor(Math.random() * 60), 0, 0);
  return d;
}

/** Случайное число в диапазоне [min, max] */
function rand(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/** Случайный элемент массива */
function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

/** Случайная сумма с копейками */
function randAmount(min: number, max: number): number {
  return Math.round((Math.random() * (max - min) + min) * 100) / 100;
}

// ═══════════════════════════════════════
// Главная функция сида
// ═══════════════════════════════════════

async function main() {
  console.log("[Seed] Начало заполнения демо-данными...\n");

  // ─────────────────────────────────────
  // 0. Очистка существующих данных (в обратном порядке зависимостей)
  // ─────────────────────────────────────
  console.log("[Seed] Очистка данных...");

  await prisma.ownerAudit.deleteMany();
  await prisma.taskComment.deleteMany();
  await prisma.task.deleteMany();
  await prisma.boardColumn.deleteMany();
  await prisma.board.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.adStatsDaily.deleteMany();
  await prisma.adCampaign.deleteMany();
  await prisma.productUnitEconomicsCache.deleteMany();
  await prisma.productCostInput.deleteMany();
  await prisma.salesPlanMonthly.deleteMany();
  await prisma.shipmentItem.deleteMany();
  await prisma.shipment.deleteMany();
  await prisma.incomingBatchItem.deleteMany();
  await prisma.incomingBatch.deleteMany();
  await prisma.apiRawEvent.deleteMany();
  await prisma.apiRateLimit.deleteMany();
  await prisma.apiJob.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.financeOperation.deleteMany();
  await prisma.companyTransfer.deleteMany();
  await prisma.stock.deleteMany();
  await prisma.warehouseMarketplace.deleteMany();
  await prisma.warehouseInternal.deleteMany();
  await prisma.marketplaceUnit.deleteMany();
  await prisma.marketplaceConnection.deleteMany();
  await prisma.product.deleteMany();
  await prisma.companyRole.deleteMany();
  await prisma.company.deleteMany();
  await prisma.accountSession.deleteMany();
  await prisma.account.deleteMany();

  console.log("[Seed] Данные очищены.\n");

  // ─────────────────────────────────────
  // 1. Аккаунты
  // ─────────────────────────────────────
  console.log("[Seed] Создание аккаунтов...");

  const passwordHash = await bcrypt.hash("demo123", 10);

  const owner = await prisma.account.create({
    data: {
      email: "owner@seilgo.ru",
      passwordHash,
      displayName: "Владелец",
      isOwner: true,
    },
  });

  const demo = await prisma.account.create({
    data: {
      email: "demo@seilgo.ru",
      passwordHash,
      displayName: "Менеджер",
      isOwner: false,
    },
  });

  console.log(`  Владелец: ${owner.email} (id: ${owner.id})`);
  console.log(`  Менеджер: ${demo.email} (id: ${demo.id})`);

  // ─────────────────────────────────────
  // 2. Компании
  // ─────────────────────────────────────
  console.log("[Seed] Создание компаний...");

  const company1 = await prisma.company.create({
    data: {
      title: "ООО Пример",
      inn: "7712345678",
      taxRatePercent: 6,
      currency: "RUB",
    },
  });

  const company2 = await prisma.company.create({
    data: {
      title: "ИП Демо",
      inn: "771234567890",
      taxRatePercent: 6,
      currency: "RUB",
    },
  });

  console.log(`  ${company1.title} (id: ${company1.id})`);
  console.log(`  ${company2.title} (id: ${company2.id})`);

  // ─────────────────────────────────────
  // 3. Роли в компаниях
  // ─────────────────────────────────────
  console.log("[Seed] Назначение ролей...");

  await prisma.companyRole.create({
    data: { accountId: owner.id, companyId: company1.id, role: UserRole.ADMIN },
  });
  await prisma.companyRole.create({
    data: { accountId: owner.id, companyId: company2.id, role: UserRole.ADMIN },
  });
  await prisma.companyRole.create({
    data: { accountId: demo.id, companyId: company1.id, role: UserRole.PRODUCT_MANAGER },
  });

  // ─────────────────────────────────────
  // 4. Подключения маркетплейсов
  // ─────────────────────────────────────
  console.log("[Seed] Подключения маркетплейсов...");

  const connWB = await prisma.marketplaceConnection.create({
    data: {
      companyId: company1.id,
      marketplace: Marketplace.WB,
      status: "CONNECTED",
      lastSyncAt: daysAgo(0),
    },
  });

  const connOZON = await prisma.marketplaceConnection.create({
    data: {
      companyId: company1.id,
      marketplace: Marketplace.OZON,
      status: "CONNECTED",
      lastSyncAt: daysAgo(0),
    },
  });

  const connYM = await prisma.marketplaceConnection.create({
    data: {
      companyId: company1.id,
      marketplace: Marketplace.YM,
      status: "NOT_CONNECTED",
    },
  });

  // ─────────────────────────────────────
  // 5. Юниты маркетплейсов
  // ─────────────────────────────────────
  console.log("[Seed] Юниты маркетплейсов...");

  await prisma.marketplaceUnit.create({
    data: {
      connectionId: connWB.id,
      unitType: "shop",
      externalId: "wb-shop-001",
      title: "Магазин WB «Пример»",
    },
  });
  await prisma.marketplaceUnit.create({
    data: {
      connectionId: connWB.id,
      unitType: "brand",
      externalId: "wb-brand-001",
      title: "Бренд HomePro (WB)",
    },
  });
  await prisma.marketplaceUnit.create({
    data: {
      connectionId: connOZON.id,
      unitType: "shop",
      externalId: "ozon-shop-001",
      title: "Магазин OZON «Пример»",
    },
  });

  // ─────────────────────────────────────
  // 6. Склады
  // ─────────────────────────────────────
  console.log("[Seed] Склады...");

  // Внутренние склады
  const whInternal1 = await prisma.warehouseInternal.create({
    data: { companyId: company1.id, title: "Основной склад", address: "Москва, ул. Складская 1" },
  });
  const whInternal2 = await prisma.warehouseInternal.create({
    data: { companyId: company1.id, title: "Склад Москва", address: "Москва, ул. Промышленная 15" },
  });

  // Склады маркетплейсов — WB
  const whWB1 = await prisma.warehouseMarketplace.create({
    data: { connectionId: connWB.id, externalWarehouseId: "wb-wh-koledino", title: "WB Коледино" },
  });
  const whWB2 = await prisma.warehouseMarketplace.create({
    data: { connectionId: connWB.id, externalWarehouseId: "wb-wh-kazan", title: "WB Казань" },
  });
  const whWB3 = await prisma.warehouseMarketplace.create({
    data: { connectionId: connWB.id, externalWarehouseId: "wb-wh-krasnodar", title: "WB Краснодар" },
  });

  // Склады маркетплейсов — OZON
  const whOZ1 = await prisma.warehouseMarketplace.create({
    data: { connectionId: connOZON.id, externalWarehouseId: "ozon-wh-horugvino", title: "OZON Хоругвино" },
  });
  const whOZ2 = await prisma.warehouseMarketplace.create({
    data: { connectionId: connOZON.id, externalWarehouseId: "ozon-wh-tver", title: "OZON Тверь" },
  });

  const marketplaceWarehouses = [whWB1, whWB2, whWB3, whOZ1, whOZ2];

  // ─────────────────────────────────────
  // 7. Товары (30 штук)
  // ─────────────────────────────────────
  console.log("[Seed] Товары (30 шт.)...");

  const IMAGE_URL = "https://placehold.co/200x200/F28A2E/white?text=SG";

  const productDefs: { title: string; article: string; brand: string; category: string; price: number }[] = [
    { title: "Термокружка 450мл", article: "TK-450", brand: "HomePro", category: "Посуда", price: 1290 },
    { title: "Рюкзак городской 25л", article: "RZ-25L", brand: "UrbanGo", category: "Сумки", price: 3490 },
    { title: "Наушники беспроводные TWS", article: "NB-TWS", brand: "SoundMax", category: "Электроника", price: 2790 },
    { title: "Чехол iPhone 15 Pro", article: "CH-IP15P", brand: "CasePro", category: "Аксессуары", price: 890 },
    { title: "Футболка хлопок оверсайз", article: "FT-OVS", brand: "StyleBase", category: "Одежда", price: 1590 },
    { title: "Кроссовки спортивные", article: "KR-SPT", brand: "RunFlex", category: "Обувь", price: 4990 },
    { title: "Набор кистей для макияжа 12шт", article: "NK-MK12", brand: "BeautyKit", category: "Красота", price: 1190 },
    { title: "Блокнот А5 в клетку 120л", article: "BL-A5K", brand: "NoteStyle", category: "Канцелярия", price: 490 },
    { title: "Зарядное устройство 65W GaN", article: "ZU-65W", brand: "PowerTech", category: "Электроника", price: 2290 },
    { title: "Коврик для йоги 6мм", article: "KY-6MM", brand: "FitZone", category: "Спорт", price: 1890 },
    { title: "Бутылка спортивная 750мл", article: "BT-750", brand: "FitZone", category: "Спорт", price: 790 },
    { title: "Перчатки кожаные зимние", article: "PR-KZ", brand: "StyleBase", category: "Аксессуары", price: 2490 },
    { title: "Портативная колонка 10W", article: "PK-10W", brand: "SoundMax", category: "Электроника", price: 1990 },
    { title: "Сумка-шоппер экокожа", article: "SM-SH", brand: "UrbanGo", category: "Сумки", price: 2190 },
    { title: "Очки солнцезащитные поляризация", article: "OC-POL", brand: "StyleBase", category: "Аксессуары", price: 1690 },
    { title: "Худи флис оверсайз", article: "HD-FL", brand: "StyleBase", category: "Одежда", price: 2890 },
    { title: "Массажный ролик 45см", article: "MR-45", brand: "FitZone", category: "Спорт", price: 990 },
    { title: "Набор отвёрток 24 в 1", article: "NO-24", brand: "ToolPro", category: "Инструменты", price: 890 },
    { title: "Светильник настольный LED", article: "SV-LED", brand: "HomePro", category: "Дом", price: 1790 },
    { title: "Кабель USB-C 2м 100W", article: "KB-2M", brand: "PowerTech", category: "Электроника", price: 590 },
    { title: "Набор для барбекю 6 предметов", article: "NB-BBQ", brand: "HomePro", category: "Дом", price: 2390 },
    { title: "Чемодан на колёсах 55л", article: "CM-55L", brand: "UrbanGo", category: "Сумки", price: 5990 },
    { title: "Гантели разборные 2x10кг", article: "GN-2X10", brand: "FitZone", category: "Спорт", price: 4490 },
    { title: "Ланчбокс двойной с приборами", article: "LB-2PR", brand: "HomePro", category: "Посуда", price: 890 },
    { title: "Крем для рук увлажняющий", article: "KR-UV", brand: "BeautyKit", category: "Красота", price: 390 },
    { title: "Повербанк 20000mAh", article: "PB-20K", brand: "PowerTech", category: "Электроника", price: 2490 },
    { title: "Носки спортивные набор 5шт", article: "NS-5", brand: "RunFlex", category: "Одежда", price: 690 },
    { title: "Подставка для ноутбука", article: "PN-ALU", brand: "PowerTech", category: "Электроника", price: 1990 },
    { title: "Свеча ароматическая ваниль", article: "SV-VAN", brand: "HomePro", category: "Дом", price: 590 },
    { title: "Скакалка с счётчиком", article: "SK-CNT", brand: "FitZone", category: "Спорт", price: 490 },
  ];

  // Распределение: 12 WB, 12 OZON, 6 YM
  const marketplaceAssignment: Marketplace[] = [
    ...Array(12).fill(Marketplace.WB),
    ...Array(12).fill(Marketplace.OZON),
    ...Array(6).fill(Marketplace.YM),
  ];

  const products = [];
  for (let i = 0; i < productDefs.length; i++) {
    const def = productDefs[i];
    const mp = marketplaceAssignment[i];
    const product = await prisma.product.create({
      data: {
        companyId: company1.id,
        marketplace: mp,
        externalProductId: `ext-${mp.toLowerCase()}-${String(i + 1).padStart(3, "0")}`,
        article: def.article,
        title: def.title,
        brand: def.brand,
        imageUrl: IMAGE_URL,
        category: def.category,
        isActive: true,
      },
    });
    products.push({ ...product, _price: def.price });
  }

  console.log(`  Создано товаров: ${products.length}`);

  // ─────────────────────────────────────
  // 8. Остатки (2–3 на товар, тип MARKETPLACE)
  // ─────────────────────────────────────
  console.log("[Seed] Остатки...");

  let stockCount = 0;
  for (const product of products) {
    // Выбираем 2-3 склада для товара
    const numStocks = rand(2, 3);
    const usedWarehouses = new Set<string>();

    for (let s = 0; s < numStocks; s++) {
      let wh;
      // Подбираем склад, соответствующий маркетплейсу товара
      if (product.marketplace === Marketplace.WB) {
        wh = pick([whWB1, whWB2, whWB3]);
      } else if (product.marketplace === Marketplace.OZON) {
        wh = pick([whOZ1, whOZ2]);
      } else {
        // YM — используем WB склады для разнообразия
        wh = pick([whWB1, whWB2]);
      }

      if (usedWarehouses.has(wh.id)) continue;
      usedWarehouses.add(wh.id);

      // Часть товаров с низкими остатками (5–15)
      const isLowStock = Math.random() < 0.2;
      const quantity = isLowStock ? rand(5, 15) : rand(30, 300);

      await prisma.stock.create({
        data: {
          productId: product.id,
          warehouseType: WarehouseType.MARKETPLACE,
          warehouseMarketplaceId: wh.id,
          quantity,
        },
      });
      stockCount++;
    }
  }

  console.log(`  Создано остатков: ${stockCount}`);

  // ─────────────────────────────────────
  // 9. Заказы (120 штук за 30 дней)
  // ─────────────────────────────────────
  console.log("[Seed] Заказы (120 шт.)...");

  const REGIONS = ["Москва", "Санкт-Петербург", "Новосибирск", "Екатеринбург", "Казань", "Краснодар"];
  const ORDER_STATUS_WEIGHTS: OrderStatus[] = [
    OrderStatus.DELIVERED, OrderStatus.DELIVERED, OrderStatus.DELIVERED, OrderStatus.DELIVERED,
    OrderStatus.DELIVERED, OrderStatus.DELIVERING, OrderStatus.DELIVERING,
    OrderStatus.PROCESSING, OrderStatus.NEW,
    OrderStatus.RETURNED, OrderStatus.CANCELLED,
  ];

  const orders = [];
  for (let i = 0; i < 120; i++) {
    const dayOffset = rand(0, 29);
    const mp = pick([Marketplace.WB, Marketplace.WB, Marketplace.OZON, Marketplace.OZON, Marketplace.YM]);
    const status = pick(ORDER_STATUS_WEIGHTS);
    const region = pick(REGIONS);

    // Выбрать 1-2 товара нужного маркетплейса
    const mpProducts = products.filter((p) => p.marketplace === mp);
    const numItems = rand(1, 2);
    let revenueTotal = 0;

    const order = await prisma.order.create({
      data: {
        companyId: company1.id,
        marketplace: mp,
        externalOrderId: `${mp}-ORD-${String(i + 1).padStart(5, "0")}`,
        status,
        createdAtMarketplace: daysAgo(dayOffset),
        region,
        revenueTotal: 0, // Обновим после создания позиций
      },
    });

    for (let j = 0; j < numItems; j++) {
      const product = pick(mpProducts);
      const qty = rand(1, 3);
      const price = product._price;
      const revenue = price * qty;
      revenueTotal += revenue;

      await prisma.orderItem.create({
        data: {
          orderId: order.id,
          productId: product.id,
          quantity: qty,
          price,
          revenue,
        },
      });
    }

    // Обновляем итоговую выручку
    await prisma.order.update({
      where: { id: order.id },
      data: { revenueTotal },
    });

    orders.push(order);
  }

  console.log(`  Создано заказов: ${orders.length}`);

  // ─────────────────────────────────────
  // 10. Финансовые операции (40+ штук)
  // ─────────────────────────────────────
  console.log("[Seed] Финансовые операции...");

  let finCount = 0;

  // INCOME — выплаты за реализацию
  for (let i = 0; i < 12; i++) {
    const mp = pick([Marketplace.WB, Marketplace.OZON]);
    await prisma.financeOperation.create({
      data: {
        companyId: company1.id,
        marketplace: mp,
        operationType: FinanceOperationType.INCOME,
        category: "Выплата за реализацию",
        amount: randAmount(50000, 350000),
        operationDate: daysAgo(rand(0, 29)),
        description: `Еженедельная выплата ${mp}`,
      },
    });
    finCount++;
  }

  // EXPENSE — реклама
  for (let i = 0; i < 8; i++) {
    const mp = pick([Marketplace.WB, Marketplace.OZON]);
    await prisma.financeOperation.create({
      data: {
        companyId: company1.id,
        marketplace: mp,
        operationType: FinanceOperationType.EXPENSE,
        category: "Реклама",
        amount: randAmount(3000, 25000),
        operationDate: daysAgo(rand(0, 29)),
        description: `Расход на рекламу ${mp}`,
      },
    });
    finCount++;
  }

  // EXPENSE — логистика
  for (let i = 0; i < 10; i++) {
    const mp = pick([Marketplace.WB, Marketplace.OZON]);
    await prisma.financeOperation.create({
      data: {
        companyId: company1.id,
        marketplace: mp,
        operationType: FinanceOperationType.EXPENSE,
        category: "Логистика",
        amount: randAmount(5000, 40000),
        operationDate: daysAgo(rand(0, 29)),
        description: `Логистика до покупателей ${mp}`,
      },
    });
    finCount++;
  }

  // EXPENSE — комиссии
  for (let i = 0; i < 8; i++) {
    const mp = pick([Marketplace.WB, Marketplace.OZON]);
    await prisma.financeOperation.create({
      data: {
        companyId: company1.id,
        marketplace: mp,
        operationType: FinanceOperationType.EXPENSE,
        category: "Комиссия маркетплейса",
        amount: randAmount(8000, 50000),
        operationDate: daysAgo(rand(0, 29)),
        description: `Комиссия ${mp} за период`,
      },
    });
    finCount++;
  }

  // TRANSFER — пара операций (перевод между компаниями)
  const transferGroupId = crypto.randomUUID();
  const transferDate = daysAgo(5);

  await prisma.financeOperation.create({
    data: {
      companyId: company1.id,
      operationType: FinanceOperationType.TRANSFER_OUT,
      category: "Перевод между юрлицами",
      amount: 50000,
      operationDate: transferDate,
      description: "Перевод в ИП Демо",
      transferGroupId,
    },
  });
  finCount++;

  await prisma.financeOperation.create({
    data: {
      companyId: company2.id,
      operationType: FinanceOperationType.TRANSFER_IN,
      category: "Перевод между юрлицами",
      amount: 50000,
      operationDate: transferDate,
      description: "Получение от ООО Пример",
      transferGroupId,
    },
  });
  finCount++;

  console.log(`  Создано финансовых операций: ${finCount}`);

  // ─────────────────────────────────────
  // 11. Перевод между компаниями
  // ─────────────────────────────────────
  console.log("[Seed] Перевод между компаниями...");

  await prisma.companyTransfer.create({
    data: {
      fromCompanyId: company1.id,
      toCompanyId: company2.id,
      amount: 50000,
      description: "Перевод оборотных средств",
      transferDate,
    },
  });

  // ─────────────────────────────────────
  // 12. Рекламные кампании (4 шт.) + статистика за 30 дней
  // ─────────────────────────────────────
  console.log("[Seed] Рекламные кампании и статистика...");

  const adCampaignDefs = [
    { title: "WB Автоматическая кампания", marketplace: Marketplace.WB, status: "active" },
    { title: "WB Поиск+Каталог", marketplace: Marketplace.WB, status: "active" },
    { title: "OZON Трафареты", marketplace: Marketplace.OZON, status: "active" },
    { title: "OZON Акция «Скидка недели»", marketplace: Marketplace.OZON, status: "paused" },
  ];

  for (const def of adCampaignDefs) {
    const campaign = await prisma.adCampaign.create({
      data: {
        companyId: company1.id,
        marketplace: def.marketplace,
        externalCampaignId: `ext-ad-${def.marketplace.toLowerCase()}-${Math.floor(Math.random() * 10000)}`,
        title: def.title,
        status: def.status,
      },
    });

    // 30 дней статистики
    for (let day = 0; day < 30; day++) {
      const d = new Date();
      d.setDate(d.getDate() - day);
      d.setHours(0, 0, 0, 0);

      const spend = randAmount(500, 5000);
      const revenue = randAmount(spend * 1.5, spend * 6);
      const ordersCount = rand(2, 25);
      const drr = spend > 0 ? Math.round((spend / revenue) * 10000) / 100 : 0;

      await prisma.adStatsDaily.create({
        data: {
          campaignId: campaign.id,
          date: d,
          spend,
          revenue,
          orders: ordersCount,
          drrPercent: drr,
        },
      });
    }
  }

  console.log(`  Создано кампаний: ${adCampaignDefs.length}, дней статистики: ${adCampaignDefs.length * 30}`);

  // ─────────────────────────────────────
  // 13. Себестоимость товаров (ProductCostInput)
  // ─────────────────────────────────────
  console.log("[Seed] Себестоимость товаров...");

  const costProducts = products.slice(0, 10);
  for (const product of costProducts) {
    const costPrice = randAmount(200, 800);
    await prisma.productCostInput.create({
      data: {
        productId: product.id,
        companyId: company1.id,
        warehouseMarketplaceId: pick(marketplaceWarehouses).id,
        costPrice,
        packing: randAmount(20, 80),
        deliveryToInternal: randAmount(30, 150),
        otherCosts: randAmount(10, 50),
        drrPlanPercent: randAmount(5, 15),
      },
    });
  }

  console.log(`  Создано записей себестоимости: ${costProducts.length}`);

  // ─────────────────────────────────────
  // 14. Кеш юнит-экономики (ProductUnitEconomicsCache)
  // ─────────────────────────────────────
  console.log("[Seed] Кеш юнит-экономики...");

  for (const product of costProducts) {
    const price = product._price;
    const costPrice = randAmount(200, 800);
    const mpFees = Math.round(price * 0.15 * 100) / 100;
    const logistics = randAmount(80, 250);
    const storage = randAmount(10, 60);
    const adSpend = randAmount(30, 150);
    const tax = Math.round(price * 0.06 * 100) / 100;
    const profitNet = Math.round((price - costPrice - mpFees - logistics - storage - adSpend - tax) * 100) / 100;
    const margin = price > 0 ? Math.round((profitNet / price) * 10000) / 100 : 0;
    const roi = costPrice > 0 ? Math.round((profitNet / costPrice) * 10000) / 100 : 0;
    const minPriceCalc = Math.round((costPrice + mpFees + logistics + storage + adSpend + tax) * 100) / 100;

    await prisma.productUnitEconomicsCache.create({
      data: {
        productId: product.id,
        companyId: company1.id,
        warehouseMarketplaceId: pick(marketplaceWarehouses).id,
        price,
        marketplaceFees: mpFees,
        logistics,
        storage,
        adSpendUnit: adSpend,
        costPrice,
        taxAmount: tax,
        profitNet,
        marginPercent: margin,
        roiPercent: roi,
        minPriceCalc,
      },
    });
  }

  console.log(`  Создано записей юнит-экономики: ${costProducts.length}`);

  // ─────────────────────────────────────
  // 15. Планы продаж (SalesPlanMonthly)
  // ─────────────────────────────────────
  console.log("[Seed] Планы продаж...");

  const now = new Date();
  for (let offset = 0; offset < 3; offset++) {
    const d = new Date(now.getFullYear(), now.getMonth() - offset, 1);
    const planUnits = rand(500, 1500);
    const planRevenue = randAmount(500000, 2000000);
    const factMultiplier = offset === 0 ? Math.random() * 0.7 + 0.3 : Math.random() * 0.3 + 0.7;
    const factUnits = Math.floor(planUnits * factMultiplier);
    const factRevenue = Math.round(planRevenue * factMultiplier * 100) / 100;

    await prisma.salesPlanMonthly.create({
      data: {
        companyId: company1.id,
        year: d.getFullYear(),
        month: d.getMonth() + 1,
        planUnits,
        planRevenue,
        factUnits,
        factRevenue,
      },
    });
  }

  console.log("  Создано планов: 3");

  // ─────────────────────────────────────
  // 16. Канбан: доска, колонки, задачи, комментарии
  // ─────────────────────────────────────
  console.log("[Seed] Канбан-доска...");

  const board = await prisma.board.create({
    data: { companyId: company1.id, title: "Рабочая доска" },
  });

  const columnDefs = [
    { title: "Бэклог", position: 0 },
    { title: "В работе", position: 1 },
    { title: "На проверке", position: 2 },
    { title: "Готово", position: 3 },
  ];

  const columns = [];
  for (const colDef of columnDefs) {
    const col = await prisma.boardColumn.create({
      data: { boardId: board.id, title: colDef.title, position: colDef.position },
    });
    columns.push(col);
  }

  const taskDefs = [
    { title: "Обновить фото товаров WB", col: 0, labels: ["WB", "контент"] },
    { title: "Настроить автоматическую кампанию OZON", col: 0, labels: ["OZON", "реклама"] },
    { title: "Проверить остатки на складе Коледино", col: 1, labels: ["WB", "склад"] },
    { title: "Подготовить отгрузку в Казань", col: 1, labels: ["WB", "логистика"] },
    { title: "Оптимизировать карточки товаров", col: 1, labels: ["контент"] },
    { title: "Сверить финансы за прошлую неделю", col: 2, labels: ["финансы"] },
    { title: "Обновить SEO-описания", col: 2, labels: ["контент", "SEO"] },
    { title: "Загрузить новые товары на OZON", col: 3, labels: ["OZON", "контент"] },
    { title: "Настроить автообновление остатков", col: 3, labels: ["интеграция"] },
    { title: "Проанализировать ДРР за месяц", col: 0, labels: ["аналитика", "реклама"] },
  ];

  const tasks = [];
  for (let i = 0; i < taskDefs.length; i++) {
    const def = taskDefs[i];
    const task = await prisma.task.create({
      data: {
        companyId: company1.id,
        boardId: board.id,
        columnId: columns[def.col].id,
        title: def.title,
        description: `Описание задачи: ${def.title}`,
        assigneeId: i % 2 === 0 ? owner.id : demo.id,
        dueDate: daysAgo(-rand(1, 14)), // будущие даты
        position: i,
        labels: def.labels,
      },
    });
    tasks.push(task);
  }

  // Комментарии к задачам
  const commentTexts = [
    "Начал работу над этой задачей",
    "Нужна помощь с выгрузкой данных",
    "Готово, можно проверять",
    "Обнаружил расхождение, разбираюсь",
    "Обновил статус, жду обратной связи",
  ];

  for (let i = 0; i < 5; i++) {
    await prisma.taskComment.create({
      data: {
        taskId: tasks[i].id,
        accountId: i % 2 === 0 ? owner.id : demo.id,
        message: commentTexts[i],
      },
    });
  }

  console.log(`  Доска: 1, колонки: ${columns.length}, задачи: ${tasks.length}, комментарии: 5`);

  // ─────────────────────────────────────
  // 17. Уведомления (10 штук)
  // ─────────────────────────────────────
  console.log("[Seed] Уведомления...");

  const notificationDefs: { level: NotificationLevel; title: string; message: string; relatedType?: string }[] = [
    { level: NotificationLevel.CRITICAL, title: "Остатки заканчиваются", message: "Термокружка 450мл — осталось 7 шт. на складе Коледино", relatedType: "product" },
    { level: NotificationLevel.CRITICAL, title: "Ошибка синхронизации", message: "Не удалось обновить остатки WB. Повторная попытка через 5 мин.", relatedType: "connection" },
    { level: NotificationLevel.IMPORTANT, title: "Новый заказ на крупную сумму", message: "Заказ WB-ORD-00042 на сумму 14 970 ₽ (Москва)", relatedType: "order" },
    { level: NotificationLevel.IMPORTANT, title: "Выплата получена", message: "Поступила выплата от WB: 187 430 ₽", relatedType: "finance" },
    { level: NotificationLevel.IMPORTANT, title: "ДРР превышен", message: "Кампания «WB Автоматическая» — ДРР 28%, план 15%", relatedType: "ad_campaign" },
    { level: NotificationLevel.INFO, title: "Синхронизация завершена", message: "Данные OZON успешно обновлены. 12 товаров, 45 остатков.", relatedType: "connection" },
    { level: NotificationLevel.INFO, title: "Задача назначена", message: "Вам назначена задача «Обновить фото товаров WB»", relatedType: "task" },
    { level: NotificationLevel.INFO, title: "Новый комментарий", message: "Менеджер оставил комментарий к задаче «Сверить финансы»", relatedType: "task" },
    { level: NotificationLevel.IMPORTANT, title: "Возврат товара", message: "Заказ OZON-ORD-00078 — покупатель оформил возврат (Наушники TWS)", relatedType: "order" },
    { level: NotificationLevel.INFO, title: "План продаж обновлён", message: "Установлен план на текущий месяц: 1200 шт., 1 500 000 ₽", relatedType: "sales_plan" },
  ];

  for (let i = 0; i < notificationDefs.length; i++) {
    const def = notificationDefs[i];
    await prisma.notification.create({
      data: {
        companyId: company1.id,
        level: def.level,
        title: def.title,
        message: def.message,
        relatedType: def.relatedType,
        isRead: i > 5, // Первые 6 — непрочитанные
        createdAt: daysAgo(rand(0, 3)),
      },
    });
  }

  console.log(`  Создано уведомлений: ${notificationDefs.length}`);

  // ─────────────────────────────────────
  // Итог
  // ─────────────────────────────────────
  console.log("\n[Seed] Демо-данные успешно загружены!");
  console.log("  Аккаунты:     owner@seilgo.ru / demo123");
  console.log("                demo@seilgo.ru  / demo123");
  console.log(`  Компании:     ${company1.title}, ${company2.title}`);
  console.log(`  Товары:       ${products.length}`);
  console.log(`  Заказы:       ${orders.length}`);
  console.log(`  Фин. операции: ${finCount}`);
  console.log(`  Уведомления:  ${notificationDefs.length}`);
}

// ═══════════════════════════════════════
// Запуск
// ═══════════════════════════════════════

main()
  .catch((e) => {
    console.error("[Seed] Ошибка:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
