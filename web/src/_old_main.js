import "./style.css";

const STORAGE_KEY = "seilgo-theme";

function getInitialTheme() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved === "light" || saved === "dark") return saved;
  const prefersDark = window.matchMedia?.("(prefers-color-scheme: dark)")?.matches;
  return prefersDark ? "dark" : "light";
}

function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  localStorage.setItem(STORAGE_KEY, theme);
}

function icon(theme) {
  return theme === "dark" ? "☾" : "☀";
}

function render(theme) {
  const app = document.querySelector("#app");

  app.innerHTML = `
    <div class="bg">
      <div class="shell">
        <aside class="sidebar glass">
          <div class="brand">
            <div class="logo">S</div>
            <div class="brandText">
              <div class="name">SeilGo</div>
              <div class="sub">Dashboard</div>
            </div>
          </div>

          <nav class="nav">
            <a class="navItem active" href="#">
              <span class="dot"></span>
              Обзор
            </a>
            <a class="navItem" href="#">
              <span class="dot"></span>
              Товары
            </a>
            <a class="navItem" href="#">
              <span class="dot"></span>
              Заказы
            </a>
            <a class="navItem" href="#">
              <span class="dot"></span>
              Финансы
            </a>
            <a class="navItem" href="#">
              <span class="dot"></span>
              Настройки
            </a>
          </nav>

          <div class="sidebarFooter">
            <div class="hint glass">
              <div class="hintTitle">Правила UI</div>
              <div class="hintText">
                Видеофон запрещен. Фон - однотонный с мягкими радиальными подсветками.
              </div>
            </div>
          </div>
        </aside>

        <main class="main">
          <header class="topbar">
            <div class="titleBlock">
              <div class="h1">Обзор</div>
              <div class="muted">Шаблон интерфейса под дизайн refs (light/dark)</div>
            </div>

            <div class="topbarRight">
              <label class="search glass" aria-label="Поиск">
                <span class="searchIcon">⌕</span>
                <input placeholder="Поиск по товарам, заказам, SKU" />
              </label>

              <button class="btn glass" id="themeBtn" type="button" aria-label="Сменить тему">
                <span class="btnIcon">${icon(theme)}</span>
                <span>${theme === "dark" ? "Dark" : "Light"}</span>
              </button>
            </div>
          </header>

          <section class="grid">
            <div class="card glass">
              <div class="cardTop">
                <div class="kpiName">Выручка</div>
                <div class="chip">+12%</div>
              </div>
              <div class="kpiValue">2 418 900 ₽</div>
              <div class="kpiSub muted">за 30 дней</div>
            </div>

            <div class="card glass">
              <div class="cardTop">
                <div class="kpiName">Заказы</div>
                <div class="chip">+4%</div>
              </div>
              <div class="kpiValue">1 284</div>
              <div class="kpiSub muted">за 30 дней</div>
            </div>

            <div class="card glass">
              <div class="cardTop">
                <div class="kpiName">Маржа</div>
                <div class="chip warn">-1%</div>
              </div>
              <div class="kpiValue">18.6%</div>
              <div class="kpiSub muted">за 30 дней</div>
            </div>

            <div class="card glass">
              <div class="cardTop">
                <div class="kpiName">ROAS</div>
                <div class="chip">3.2</div>
              </div>
              <div class="kpiValue">3.2</div>
              <div class="kpiSub muted">реклама</div>
            </div>
          </section>

          <section class="split">
            <div class="panel glass">
              <div class="panelHead">
                <div class="panelTitle">Топ товары</div>
                <button class="linkBtn" type="button">Все</button>
              </div>

              <div class="list">
                ${[
      ["SKU-10421", "Подарочный набор", "WB", "489 200 ₽"],
      ["SKU-99210", "Набор свечей", "Ozon", "311 900 ₽"],
      ["SKU-55190", "Органайзер", "YM", "208 600 ₽"],
      ["SKU-33301", "Термокружка", "WB", "179 400 ₽"],
    ]
      .map(
        ([sku, name, mp, sum]) => `
                    <div class="row">
                      <div class="rowMain">
                        <div class="rowTitle">${name}</div>
                        <div class="rowSub muted">${sku} - ${mp}</div>
                      </div>
                      <div class="rowRight">${sum}</div>
                    </div>
                  `
      )
      .join("")}
              </div>
            </div>

            <div class="panel glass">
              <div class="panelHead">
                <div class="panelTitle">Быстрые действия</div>
              </div>

              <div class="actions">
                <button class="action glass" type="button">
                  <div class="actionTitle">Импорт продаж</div>
                  <div class="muted">через API шлюз</div>
                </button>
                <button class="action glass" type="button">
                  <div class="actionTitle">Нормализация</div>
                  <div class="muted">WB/Ozon/YM</div>
                </button>
                <button class="action glass" type="button">
                  <div class="actionTitle">Отчеты</div>
                  <div class="muted">P&L, юнит экономика</div>
                </button>
                <button class="action glass" type="button">
                  <div class="actionTitle">Настройки ролей</div>
                  <div class="muted">матрица доступа</div>
                </button>
              </div>

              <div class="panelFoot muted">
                Это только стартовый каркас UI. Дальше добавим реальные экраны из docs.
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  `;

  document.querySelector("#themeBtn")?.addEventListener("click", () => {
    const next = (document.documentElement.dataset.theme === "dark") ? "light" : "dark";
    setTheme(next);
    render(next);
  });
}

const theme = getInitialTheme();
setTheme(theme);
render(theme);
