import express from "express";
import cors from "cors";
import { authRouter } from "./routes/auth.js";
import { companiesRouter } from "./routes/companies.js";
import { connectionsRouter } from "./routes/connections.js";
import { dashboardRouter } from "./routes/dashboard.js";
import { productsRouter } from "./routes/products.js";
import { ordersRouter } from "./routes/orders.js";
import { financeRouter } from "./routes/finance.js";
import { warehouseRouter } from "./routes/warehouse.js";
import { planRouter } from "./routes/plan.js";
import { sandboxRouter } from "./routes/sandbox.js";
import { kanbanRouter } from "./routes/kanban.js";
import { notificationsRouter } from "./routes/notifications.js";
import { ownerRouter } from "./routes/owner.js";
import { authMiddleware } from "./middleware/auth.js";

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({ origin: process.env.CORS_ORIGIN || "http://localhost:5173", credentials: true }));
app.use(express.json());

// Публичные роуты
app.use("/api/auth", authRouter);

// Защищённые роуты
app.use("/api/companies", authMiddleware, companiesRouter);
app.use("/api/connections", authMiddleware, connectionsRouter);
app.use("/api/dashboard", authMiddleware, dashboardRouter);
app.use("/api/products", authMiddleware, productsRouter);
app.use("/api/orders", authMiddleware, ordersRouter);
app.use("/api/finance", authMiddleware, financeRouter);
app.use("/api/warehouse", authMiddleware, warehouseRouter);
app.use("/api/plan", authMiddleware, planRouter);
app.use("/api/sandbox", authMiddleware, sandboxRouter);
app.use("/api/kanban", authMiddleware, kanbanRouter);
app.use("/api/notifications", authMiddleware, notificationsRouter);
app.use("/api/owner", authMiddleware, ownerRouter);

// Проверка здоровья
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`[SeilGo] Сервер запущен на http://localhost:${PORT}`);
});
