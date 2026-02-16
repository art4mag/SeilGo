# 29 - ENV переменные и примеры

Важно:
- Видеофон запрещен. Никаких `.webm/.mp4/.mov`, никаких `<video autoplay loop>`, никаких фоновых canvas-анимаций.
- Все секреты храним только в `.env` (не коммитим). В репозитории держим `.env.example`.

## 1) База данных (Postgres)
Пример:
```env
DATABASE_URL=postgresql://seilgo:seilgo@localhost:5432/seilgo?schema=public
```

## 2) Redis (кеш/очередь/лимитер)
Пример:
```env
REDIS_URL=redis://localhost:6379/0
```

## 3) Frontend (Vite)
Если фронту нужен URL API:
```env
VITE_API_BASE_URL=http://localhost:3000
```

## 4) (DEPRECATED) Старые переменные видеофона - НЕ ИСПОЛЬЗОВАТЬ
Раньше могли быть переменные типа `BG_VIDEO_*`.
Сейчас это запрещено и должно оставаться пустым или отсутствовать.

Никаких:
- BG_VIDEO_LIGHT
- BG_VIDEO_DARK
- ссылок на `.webm/.mp4/.mov`
