# 28 - Инструкция установки на Mac (полностью)

Цель: подготовить Mac для работы с SeilGo (git + GitHub + Node + Docker + локальная инфраструктура).

Важно:
- В терминале комментарии через `#` работают только если включен `setopt interactivecomments` в zsh.
- Видеофон запрещен. Никаких `.webm/.mp4/.mov`, никаких `<video autoplay loop>`, никаких фоновых canvas-анимаций.

## 1) Установка Homebrew
```bash
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
echo >> ~/.zprofile
echo 'eval "$(/usr/local/bin/brew shellenv zsh)"' >> ~/.zprofile
eval "$(/usr/local/bin/brew shellenv zsh)"
brew --version
```

## 2) Установка утилит
```bash
brew install ripgrep tree git gh node
rg --version
tree --version
git --version
gh --version
node -v
npm -v
```

Если `node` не найден после установки:
```bash
brew unlink node || true
brew link --overwrite --force node
hash -r
node -v
npm -v
```

## 3) Включить комментарии `#` в zsh
Чтобы команды с `#` не вызывали `zsh: command not found: #`:
```bash
echo 'setopt interactivecomments' >> ~/.zshrc
source ~/.zshrc
```

## 4) Docker Desktop
Если Docker Desktop уже стоит, просто запусти его. Если нет:
```bash
brew install --cask docker
open -a Docker
```

Проверка:
```bash
docker --version
docker compose version
docker info
```

Если `docker info` пишет про `docker.sock` - Docker Desktop не запущен. Открой Docker и подожди пока он полностью стартует.

## 5) Git: инициализация репозитория
В корне проекта:
```bash
cd ~/Documents/SeilGo
git status || true
git init
git branch -M main
```

Настрой имя и email (один раз):
```bash
git config --global user.name "art4mag"
git config --global user.email "art4mag@gmail.com"
```

## 6) .gitignore и первый коммит
Создай/обнови `.gitignore` (см. файл в корне проекта).

Проверь, что `web/node_modules` не коммитится:
```bash
rm -rf web/node_modules
git add -A
git status
git commit -m "Initial commit" || true
```

## 7) GitHub CLI: логин и создание репозитория
Логин:
```bash
gh auth login
gh auth status
```

Создание репо и пуш:
```bash
cd ~/Documents/SeilGo
gh repo create SeilGo --private --source=. --remote=origin --push
git remote -v
git log --oneline -5
```

## 8) Frontend (Vite)
Установка зависимостей и запуск:
```bash
cd ~/Documents/SeilGo/web
npm ci || npm install
npm run dev
```

Открой:
- http://localhost:5173

## 9) Локальная инфраструктура (Postgres + Redis) через docker compose
В корне проекта должен быть `docker-compose.yml`.

Запуск:
```bash
cd ~/Documents/SeilGo
docker compose up -d
docker compose ps
```

Проверка Postgres:
```bash
docker compose exec postgres pg_isready -U seilgo -d seilgo
```

Проверка Redis:
```bash
docker compose exec redis redis-cli ping
```

## 10) Проверка запрета видеофона
```bash
cd ~/Documents/SeilGo
rg -n "видеофон|видео фон|BackgroundVideo|VideoBackground|webm|mp4|mov|<video|autoplay|loop\\b|playsInline|poster=" docs web/src || true
```

Должно находить только запреты/упоминания в правилах, но не реальный код с видео.

## 11) Быстрые решения типовых проблем
### zsh ругается на `#`
Включи:
```bash
echo 'setopt interactivecomments' >> ~/.zshrc
source ~/.zshrc
```

### `docker compose up -d` пишет `no configuration file provided`
Нет `docker-compose.yml` в корне проекта - добавь файл.

### `docker info` не видит сервер
Docker Desktop не запущен или не до конца стартовал. Открой Docker и дождись зеленого статуса.
