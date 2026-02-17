import { Router, Request, Response } from "express";
import { prisma } from "../lib/prisma.js";
import { requireRole } from "../middleware/roles.js";

const router = Router();

router.use(requireRole("kanban"));

const DEFAULT_COLUMNS = [
  { title: "Бэклог", position: 0 },
  { title: "В работе", position: 1 },
  { title: "На проверке", position: 2 },
  { title: "Готово", position: 3 },
];

/**
 * GET /boards
 * Список досок компании
 */
router.get("/boards", async (req: Request, res: Response) => {
  try {
    const companyId = req.companyId;

    const boards = await prisma.board.findMany({
      where: { companyId },
      orderBy: { createdAt: "desc" },
      include: {
        _count: { select: { columns: true } },
      },
    });

    res.json({ data: boards });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Ошибка получения досок" });
  }
});

/**
 * POST /boards
 * Создать доску с 4 стандартными колонками
 */
router.post("/boards", requireRole("kanban", "write"), async (req: Request, res: Response) => {
  try {
    const companyId = req.companyId;
    const { title } = req.body;

    if (!title) {
      res.status(400).json({ error: "Название доски обязательно" });
      return;
    }

    const board = await prisma.board.create({
      data: {
        companyId,
        title,
        columns: {
          create: DEFAULT_COLUMNS,
        },
      },
      include: {
        columns: {
          orderBy: { position: "asc" },
        },
      },
    });

    res.status(201).json({ data: board });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Ошибка создания доски" });
  }
});

/**
 * GET /boards/:id
 * Доска с колонками и задачами (включая количество комментариев)
 */
router.get("/boards/:id", async (req: Request, res: Response) => {
  try {
    const companyId = req.companyId;
    const { id } = req.params;

    const board = await prisma.board.findFirst({
      where: { id, companyId },
      include: {
        columns: {
          orderBy: { position: "asc" },
          include: {
            tasks: {
              orderBy: { position: "asc" },
              include: {
                _count: { select: { comments: true } },
              },
            },
          },
        },
      },
    });

    if (!board) {
      res.status(404).json({ error: "Доска не найдена" });
      return;
    }

    res.json({ data: board });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Ошибка получения доски" });
  }
});

/**
 * POST /tasks
 * Создать задачу в колонке
 */
router.post("/tasks", requireRole("kanban", "write"), async (req: Request, res: Response) => {
  try {
    const companyId = req.companyId;
    const { columnId, title, description, assigneeId, dueDate, labels, relatedType, relatedId } = req.body;

    if (!columnId || !title) {
      res.status(400).json({ error: "Колонка и название задачи обязательны" });
      return;
    }

    // Проверяем, что колонка принадлежит доске этой компании
    const column = await prisma.boardColumn.findFirst({
      where: {
        id: columnId,
        board: { companyId },
      },
      include: { board: true },
    });

    if (!column) {
      res.status(404).json({ error: "Колонка не найдена" });
      return;
    }

    // Определяем позицию — в конец
    const lastTask = await prisma.task.findFirst({
      where: { columnId },
      orderBy: { position: "desc" },
    });
    const position = lastTask ? lastTask.position + 1 : 0;

    const task = await prisma.task.create({
      data: {
        companyId,
        boardId: column.boardId,
        columnId,
        title,
        description: description || null,
        assigneeId: assigneeId || null,
        dueDate: dueDate ? new Date(dueDate) : null,
        labels: labels || [],
        relatedType: relatedType || null,
        relatedId: relatedId || null,
        position,
      },
      include: {
        _count: { select: { comments: true } },
      },
    });

    res.status(201).json({ data: task });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Ошибка создания задачи" });
  }
});

/**
 * PUT /tasks/:id
 * Обновить задачу (перемещение, редактирование)
 */
router.put("/tasks/:id", requireRole("kanban", "write"), async (req: Request, res: Response) => {
  try {
    const companyId = req.companyId;
    const { id } = req.params;
    const { columnId, title, description, assigneeId, dueDate, position, labels } = req.body;

    const task = await prisma.task.findFirst({
      where: { id, companyId },
    });

    if (!task) {
      res.status(404).json({ error: "Задача не найдена" });
      return;
    }

    // Если перемещаем в другую колонку — проверяем, что она принадлежит той же доске
    if (columnId && columnId !== task.columnId) {
      const column = await prisma.boardColumn.findFirst({
        where: { id: columnId, boardId: task.boardId },
      });

      if (!column) {
        res.status(404).json({ error: "Колонка не найдена в этой доске" });
        return;
      }
    }

    const updated = await prisma.task.update({
      where: { id },
      data: {
        ...(columnId !== undefined && { columnId }),
        ...(title !== undefined && { title }),
        ...(description !== undefined && { description }),
        ...(assigneeId !== undefined && { assigneeId }),
        ...(dueDate !== undefined && { dueDate: dueDate ? new Date(dueDate) : null }),
        ...(position !== undefined && { position }),
        ...(labels !== undefined && { labels }),
      },
      include: {
        _count: { select: { comments: true } },
      },
    });

    res.json({ data: updated });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Ошибка обновления задачи" });
  }
});

/**
 * POST /tasks/:id/comments
 * Добавить комментарий к задаче
 */
router.post("/tasks/:id/comments", requireRole("kanban", "write"), async (req: Request, res: Response) => {
  try {
    const companyId = req.companyId;
    const { id: taskId } = req.params;
    const { message } = req.body;

    if (!message) {
      res.status(400).json({ error: "Текст комментария обязателен" });
      return;
    }

    // Проверяем, что задача принадлежит компании
    const task = await prisma.task.findFirst({
      where: { id: taskId, companyId },
    });

    if (!task) {
      res.status(404).json({ error: "Задача не найдена" });
      return;
    }

    const comment = await prisma.taskComment.create({
      data: {
        taskId,
        accountId: req.auth!.accountId,
        message,
      },
      include: {
        account: {
          select: { id: true, email: true, displayName: true },
        },
      },
    });

    res.status(201).json({ data: comment });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Ошибка добавления комментария" });
  }
});

/**
 * GET /tasks/:id/comments
 * Список комментариев к задаче
 */
router.get("/tasks/:id/comments", async (req: Request, res: Response) => {
  try {
    const companyId = req.companyId;
    const { id: taskId } = req.params;

    // Проверяем, что задача принадлежит компании
    const task = await prisma.task.findFirst({
      where: { id: taskId, companyId },
    });

    if (!task) {
      res.status(404).json({ error: "Задача не найдена" });
      return;
    }

    const comments = await prisma.taskComment.findMany({
      where: { taskId },
      orderBy: { createdAt: "asc" },
      include: {
        account: {
          select: { id: true, email: true, displayName: true },
        },
      },
    });

    res.json({ data: comments });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Ошибка получения комментариев" });
  }
});

export const kanbanRouter = router;
