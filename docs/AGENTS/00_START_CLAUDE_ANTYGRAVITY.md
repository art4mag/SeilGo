# 00_START_CLAUDE_ANTYGRAVITY - старт для Claude (Pro) в Antygravity (SeilGo)

Этот файл нужен, чтобы Claude в Antygravity генерировал и правил проект строго по docs.

## Что обязательно закрепить (pinned)
В Antygravity закрепи (pin) короткое сообщение, чтобы Claude всегда выполнял правила:

- Всегда сначала читать `docs/00_ОГЛАВЛЕНИЕ.md`
- Затем читать `docs/AGENTS/CLAUDE_RULES.md`
- Затем читать `docs/AGENTS/WORKFLOW.md`
- Работать только в рамках требований из docs
- Видеофон запрещен: никаких `.webm/.mp4/.mov`, никаких `<video autoplay loop>`, никаких фоновых canvas-анимаций

## Стартовое сообщение (после pinned prompt)
Скопируй и вставь Claude как user message:

"Работаем над проектом SeilGo. Сначала прочитай `docs/00_ОГЛАВЛЕНИЕ.md`, затем `docs/AGENTS/CLAUDE_RULES.md` и `docs/AGENTS/WORKFLOW.md`. После чтения выполни текущую задачу. Если нужно менять файлы - присылай полный текст файлов для замены. Видеофон запрещен."

## Проверка запрета видеофона (локально)
Команда для проверки:

grep -RInE --exclude-dir=node_modules --exclude-dir=.git "видеофон|видео фон|BackgroundVideo|VideoBackground|\.webm|\.mp4|\.mov|<video|autoplay|loop\b|playsInline|poster=" docs web/src
