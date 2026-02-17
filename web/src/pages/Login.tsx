import { useState, FormEvent } from "react";
import { useAuth } from "../lib/auth";

export function Login() {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(email, password);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Ошибка авторизации");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-sm">
      <div className="text-center mb-8">
        <div className="w-16 h-16 rounded-[var(--radius-xl)] bg-[var(--color-accent)] flex items-center justify-center mx-auto mb-4 shadow-[var(--shadow-accent)]">
          <span className="text-white font-bold text-2xl">SG</span>
        </div>
        <h1 className="text-2xl font-bold text-[var(--color-text)]">SeilGo</h1>
        <p className="text-sm text-[var(--color-text-3)] mt-1">
          Управление продажами на маркетплейсах
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="glass rounded-[var(--radius-xl)] p-6 space-y-4"
      >
        <div>
          <label className="block text-sm font-medium text-[var(--color-text-2)] mb-1.5">
            Электронная почта
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="demo@seilgo.ru"
            required
            className="w-full h-11 px-4 rounded-[var(--radius-md)] bg-[var(--glass-2)] border border-[var(--glass-border)] text-[var(--color-text)] placeholder:text-[var(--color-text-3)] focus:outline-none focus:border-[var(--color-accent)] transition-colors"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-[var(--color-text-2)] mb-1.5">
            Пароль
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            required
            className="w-full h-11 px-4 rounded-[var(--radius-md)] bg-[var(--glass-2)] border border-[var(--glass-border)] text-[var(--color-text)] placeholder:text-[var(--color-text-3)] focus:outline-none focus:border-[var(--color-accent)] transition-colors"
          />
        </div>

        {error && (
          <div className="text-sm text-[var(--color-bad)] bg-[rgba(208,48,80,0.1)] rounded-[var(--radius-sm)] px-3 py-2">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full h-11 rounded-[var(--radius-md)] bg-[var(--color-accent)] text-white font-medium hover:brightness-110 active:scale-[0.98] transition-all disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {loading ? "Вход..." : "Войти"}
        </button>

        <p className="text-xs text-[var(--color-text-3)] text-center">
          Демо: owner@seilgo.ru / demo123
        </p>
      </form>
    </div>
  );
}
