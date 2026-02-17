import { useState, useEffect } from "react";
import { apiGet, apiPost } from "../lib/api";
import { Plus, MessageSquare } from "lucide-react";

interface Task {
  id: string;
  title: string;
  description: string | null;
  assigneeId: string | null;
  labels: string[];
  dueDate: string | null;
  _count: { comments: number };
}

interface Column {
  id: string;
  title: string;
  position: number;
  tasks: Task[];
}

interface Board {
  id: string;
  title: string;
  columns: Column[];
}

interface BoardPreview {
  id: string;
  title: string;
  _count: { columns: number };
}

export function Kanban() {
  const [boards, setBoards] = useState<BoardPreview[]>([]);
  const [board, setBoard] = useState<Board | null>(null);
  const [loading, setLoading] = useState(true);
  const [newTask, setNewTask] = useState({ columnId: "", title: "" });

  useEffect(() => {
    apiGet<{ data: BoardPreview[] }>("/kanban/boards")
      .then((r) => {
        setBoards(r.data);
        if (r.data.length > 0) loadBoard(r.data[0].id);
        else setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const loadBoard = (id: string) => {
    setLoading(true);
    apiGet<{ data: Board }>(`/kanban/boards/${id}`)
      .then((r) => setBoard(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  const addTask = async (columnId: string) => {
    if (!newTask.title.trim()) return;
    try {
      await apiPost("/kanban/tasks", { columnId, title: newTask.title });
      setNewTask({ columnId: "", title: "" });
      if (board) loadBoard(board.id);
    } catch { /* */ }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-[var(--color-accent)] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <h1 className="text-xl font-bold text-[var(--color-text)]">Канбан</h1>
        {boards.length > 1 && (
          <div className="flex gap-2">
            {boards.map((b) => (
              <button
                key={b.id}
                onClick={() => loadBoard(b.id)}
                className={`h-8 px-3 rounded-[var(--radius-sm)] text-xs font-medium transition-all ${
                  board?.id === b.id ? "bg-[var(--color-accent)] text-white" : "glass text-[var(--color-text-2)]"
                }`}
              >
                {b.title}
              </button>
            ))}
          </div>
        )}
      </div>

      {!board ? (
        <div className="glass rounded-[var(--radius-lg)] p-8 text-center text-[var(--color-text-3)]">Нет досок</div>
      ) : (
        <div className="flex gap-3 overflow-x-auto pb-4">
          {board.columns.map((col) => (
            <div key={col.id} className="min-w-[280px] w-[280px] flex flex-col">
              <div className="flex items-center justify-between mb-3 px-1">
                <h3 className="text-sm font-medium text-[var(--color-text-2)]">{col.title}</h3>
                <span className="text-xs text-[var(--color-text-3)] bg-[var(--glass-2)] rounded-full px-2 py-0.5">{col.tasks.length}</span>
              </div>

              <div className="space-y-2 flex-1">
                {col.tasks.map((task) => (
                  <div key={task.id} className="glass rounded-[var(--radius-md)] p-3 space-y-2">
                    <h4 className="text-sm font-medium text-[var(--color-text)]">{task.title}</h4>
                    {task.description && (
                      <p className="text-xs text-[var(--color-text-3)] line-clamp-2">{task.description}</p>
                    )}
                    <div className="flex items-center gap-2">
                      {task.labels.map((l, i) => (
                        <span key={i} className="text-[10px] px-1.5 py-0.5 rounded bg-[var(--color-accent-3)] text-[var(--color-accent)]">{l}</span>
                      ))}
                      {task._count.comments > 0 && (
                        <span className="flex items-center gap-1 text-[10px] text-[var(--color-text-3)] ml-auto">
                          <MessageSquare size={10} /> {task._count.comments}
                        </span>
                      )}
                    </div>
                    {task.dueDate && (
                      <span className="text-[10px] text-[var(--color-text-3)]">До {new Date(task.dueDate).toLocaleDateString("ru-RU")}</span>
                    )}
                  </div>
                ))}
              </div>

              {/* Add task */}
              {newTask.columnId === col.id ? (
                <div className="mt-2 space-y-2">
                  <input
                    type="text"
                    autoFocus
                    value={newTask.title}
                    onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                    onKeyDown={(e) => e.key === "Enter" && addTask(col.id)}
                    placeholder="Название задачи..."
                    className="w-full h-9 px-3 rounded-[var(--radius-sm)] bg-[var(--glass-2)] border border-[var(--glass-border)] text-sm text-[var(--color-text)] placeholder:text-[var(--color-text-3)] focus:outline-none focus:border-[var(--color-accent)]"
                  />
                  <div className="flex gap-2">
                    <button onClick={() => addTask(col.id)} className="h-8 px-3 rounded-[var(--radius-sm)] bg-[var(--color-accent)] text-white text-xs">Добавить</button>
                    <button onClick={() => setNewTask({ columnId: "", title: "" })} className="h-8 px-3 rounded-[var(--radius-sm)] glass text-xs text-[var(--color-text-2)]">Отмена</button>
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => setNewTask({ columnId: col.id, title: "" })}
                  className="mt-2 w-full h-8 rounded-[var(--radius-sm)] glass text-xs text-[var(--color-text-3)] hover:text-[var(--color-accent)] flex items-center justify-center gap-1 transition-colors"
                >
                  <Plus size={14} /> Задача
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
