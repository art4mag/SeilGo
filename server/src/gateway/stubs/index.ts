/**
 * Заглушки (stubs) для демо-режима.
 * Возвращают реалистичные фейковые данные вместо реальных API маркетплейсов.
 */

// ═══════════════════════════════════════
// Типы заглушек
// ═══════════════════════════════════════

interface StubProduct {
  id: string;
  title: string;
  article: string;
  brand: string;
  price: number;
  imageUrl: string;
  category: string;
}

interface StubWarehouse {
  id: string;
  title: string;
  address: string;
}

interface StubStockEntry {
  productId: string;
  warehouseId: string;
  quantity: number;
}

interface StubOrder {
  id: string;
  status: string;
  createdAt: string;
  region: string;
  totalAmount: number;
  items: { productId: string; quantity: number; price: number }[];
}

interface StubFinanceEntry {
  id: string;
  type: string;
  amount: number;
  date: string;
  description: string;
}

// ═══════════════════════════════════════
// Демо-данные: товары
// ═══════════════════════════════════════

const DEMO_PRODUCTS: StubProduct[] = [
  { id: "p-001", title: "Термокружка 450мл", article: "TK-450", brand: "HomePro", price: 1290, imageUrl: "https://placehold.co/200x200/F28A2E/white?text=SG", category: "Посуда" },
  { id: "p-002", title: "Рюкзак городской 25л", article: "RZ-25L", brand: "UrbanGo", price: 3490, imageUrl: "https://placehold.co/200x200/F28A2E/white?text=SG", category: "Сумки" },
  { id: "p-003", title: "Наушники беспроводные TWS", article: "NB-TWS", brand: "SoundMax", price: 2790, imageUrl: "https://placehold.co/200x200/F28A2E/white?text=SG", category: "Электроника" },
  { id: "p-004", title: "Чехол iPhone 15 Pro", article: "CH-IP15P", brand: "CasePro", price: 890, imageUrl: "https://placehold.co/200x200/F28A2E/white?text=SG", category: "Аксессуары" },
  { id: "p-005", title: "Футболка хлопок оверсайз", article: "FT-OVS", brand: "StyleBase", price: 1590, imageUrl: "https://placehold.co/200x200/F28A2E/white?text=SG", category: "Одежда" },
  { id: "p-006", title: "Кроссовки спортивные", article: "KR-SPT", brand: "RunFlex", price: 4990, imageUrl: "https://placehold.co/200x200/F28A2E/white?text=SG", category: "Обувь" },
  { id: "p-007", title: "Набор кистей для макияжа 12шт", article: "NK-MK12", brand: "BeautyKit", price: 1190, imageUrl: "https://placehold.co/200x200/F28A2E/white?text=SG", category: "Красота" },
  { id: "p-008", title: "Блокнот А5 в клетку 120л", article: "BL-A5K", brand: "NoteStyle", price: 490, imageUrl: "https://placehold.co/200x200/F28A2E/white?text=SG", category: "Канцелярия" },
  { id: "p-009", title: "Зарядное устройство 65W GaN", article: "ZU-65W", brand: "PowerTech", price: 2290, imageUrl: "https://placehold.co/200x200/F28A2E/white?text=SG", category: "Электроника" },
  { id: "p-010", title: "Коврик для йоги 6мм", article: "KY-6MM", brand: "FitZone", price: 1890, imageUrl: "https://placehold.co/200x200/F28A2E/white?text=SG", category: "Спорт" },
];

// ═══════════════════════════════════════
// Демо-данные: склады
// ═══════════════════════════════════════

const DEMO_WAREHOUSES: StubWarehouse[] = [
  { id: "wh-001", title: "Коледино", address: "Московская обл., г. Подольск, д. Коледино" },
  { id: "wh-002", title: "Казань", address: "Республика Татарстан, г. Казань, ул. Складская 10" },
  { id: "wh-003", title: "Краснодар", address: "Краснодарский край, г. Краснодар, ул. Логистическая 5" },
];

// ═══════════════════════════════════════
// Демо-данные: остатки
// ═══════════════════════════════════════

function generateStocks(): StubStockEntry[] {
  const stocks: StubStockEntry[] = [];
  for (const product of DEMO_PRODUCTS) {
    for (const warehouse of DEMO_WAREHOUSES) {
      stocks.push({
        productId: product.id,
        warehouseId: warehouse.id,
        quantity: Math.floor(Math.random() * 200) + 5,
      });
    }
  }
  return stocks;
}

// ═══════════════════════════════════════
// Демо-данные: заказы
// ═══════════════════════════════════════

const REGIONS = ["Москва", "Санкт-Петербург", "Новосибирск", "Екатеринбург", "Казань"];
const ORDER_STATUSES = ["NEW", "PROCESSING", "DELIVERING", "DELIVERED", "DELIVERED"];

function generateOrders(): StubOrder[] {
  const orders: StubOrder[] = [];
  for (let i = 0; i < 5; i++) {
    const product = DEMO_PRODUCTS[Math.floor(Math.random() * DEMO_PRODUCTS.length)];
    const qty = Math.floor(Math.random() * 3) + 1;
    const daysAgo = Math.floor(Math.random() * 7);
    const date = new Date();
    date.setDate(date.getDate() - daysAgo);

    orders.push({
      id: `ord-${String(i + 1).padStart(3, "0")}`,
      status: ORDER_STATUSES[Math.floor(Math.random() * ORDER_STATUSES.length)],
      createdAt: date.toISOString(),
      region: REGIONS[Math.floor(Math.random() * REGIONS.length)],
      totalAmount: product.price * qty,
      items: [
        {
          productId: product.id,
          quantity: qty,
          price: product.price,
        },
      ],
    });
  }
  return orders;
}

// ═══════════════════════════════════════
// Демо-данные: финансы
// ═══════════════════════════════════════

function generateFinance(): StubFinanceEntry[] {
  const entries: StubFinanceEntry[] = [];
  const descriptions = [
    { type: "INCOME", desc: "Выплата за реализацию" },
    { type: "EXPENSE", desc: "Комиссия маркетплейса" },
    { type: "EXPENSE", desc: "Логистика до покупателя" },
    { type: "INCOME", desc: "Выплата за возвраты" },
    { type: "EXPENSE", desc: "Рекламная кампания" },
  ];

  for (let i = 0; i < 5; i++) {
    const entry = descriptions[i];
    const daysAgo = Math.floor(Math.random() * 14);
    const date = new Date();
    date.setDate(date.getDate() - daysAgo);

    entries.push({
      id: `fin-${String(i + 1).padStart(3, "0")}`,
      type: entry.type,
      amount: entry.type === "INCOME"
        ? Math.floor(Math.random() * 50000) + 10000
        : -(Math.floor(Math.random() * 15000) + 1000),
      date: date.toISOString(),
      description: entry.desc,
    });
  }
  return entries;
}

// ═══════════════════════════════════════
// Маппинг эндпоинтов → заглушки
// ═══════════════════════════════════════

const STUBS: Record<string, () => any> = {
  AUTH_TEST: () => ({
    success: true,
    shopName: "Демо магазин",
    message: "Подключение успешно (демо-режим)",
  }),
  PRODUCTS_LIST: () => DEMO_PRODUCTS,
  WAREHOUSES_LIST: () => DEMO_WAREHOUSES,
  STOCKS_LIST: () => generateStocks(),
  ORDERS_LIST: () => generateOrders(),
  FINANCE: () => generateFinance(),
};

/**
 * Получить заглушку для указанного маркетплейса и эндпоинта.
 * Если для комбинации нет заглушки — возвращает общую заглушку по endpointName.
 *
 * @param _marketplace — маркетплейс (WB / OZON / YM), зарезервирован для будущего ветвления
 * @param endpointName — имя эндпоинта (AUTH_TEST, PRODUCTS_LIST и т.д.)
 */
export function getStubResponse(_marketplace: string, endpointName: string): any {
  const factory = STUBS[endpointName];
  if (!factory) {
    return {
      error: false,
      message: `Демо-данные для эндпоинта "${endpointName}" не настроены`,
      data: [],
    };
  }
  return factory();
}
