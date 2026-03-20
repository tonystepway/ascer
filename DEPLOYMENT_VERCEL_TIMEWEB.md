# 🚀 Деплой на Vercel + Timeweb

> **Frontend:** Vercel (бесплатно)  
> **Backend:** Timeweb Cloud (VPS)  
> **База данных:** PostgreSQL на Timeweb

---

## 📋 Оглавление

1. [Подготовка проекта](#подготовка-проекта)
2. [Деплой Backend на Timeweb](#деплой-backend-на-timeweb)
3. [Деплой Frontend на Vercel](#деплой-frontend-на-vercel)
4. [Настройка CORS и проверка](#настройка-cors-и-проверка)
5. [Решение проблем](#решение-проблем)

---

## 1️⃣ Подготовка проекта

### Файлы для деплоя

**Backend (Timeweb):**
```
backend/
├── src/
├── prisma/
├── package.json
├── tsconfig.json
└── .env.example → скопируйте в .env
```

**Frontend (Vercel):**
```
frontend/
├── src/
├── public/
├── package.json
├── vite.config.ts
├── tailwind.config.js
└── vercel.json
```

---

## 2️⃣ Деплой Backend на Timeweb

### Шаг 1: Регистрация и создание сервера

1. Зарегистрируйтесь на [Timeweb Cloud](https://timeweb.cloud/)
2. Создайте VPS:
   - **OS:** Ubuntu 22.04
   - **Tariff:** от 200₽/мес (минимальный подойдет)
   - **Location:** Россия (Москва/СПб)

### Шаг 2: Подключение по SSH

```bash
ssh root@ВАШ_IP
```

### Шаг 3: Установка Node.js и PostgreSQL

```bash
# Обновление системы
apt update && apt upgrade -y

# Установка Node.js 20.x
curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
apt install -y nodejs

# Установка PostgreSQL
apt install -y postgresql postgresql-contrib

# Установка PM2 для управления процессами
npm install -g pm2
```

### Шаг 4: Настройка PostgreSQL

```bash
# Вход в PostgreSQL
sudo -u postgres psql

# Создание БД и пользователя
CREATE DATABASE giveaway_db;
CREATE USER giveaway_user WITH PASSWORD 'НАДЕЖНЫЙ_ПАРОЛЬ';
GRANT ALL PRIVILEGES ON DATABASE giveaway_db TO giveaway_user;
\q
```

### Шаг 5: Загрузка проекта

```bash
# Создание директории
mkdir -p /var/www/giveaway-backend
cd /var/www/giveaway-backend

# Загрузите файлы backend через SFTP (FileZilla, WinSCP)
# Или через git:
# git clone ВАШ РЕПОЗИТОРИЙ
# cd backend
```

### Шаг 6: Настройка .env

```bash
cd /var/www/giveaway-backend
cp .env.example .env
nano .env
```

**Заполните .env:**

```env
PORT=5000
DATABASE_URL="postgresql://giveaway_user:НАДЕЖНЫЙ_ПАРОЛЬ@localhost:5432/giveaway_db"
JWT_SECRET="случайная_строка_минимум_32_символа"
ALLOWED_ORIGINS="https://your-app.vercel.app"
NODE_ENV="production"
```

### Шаг 7: Установка зависимостей и запуск

```bash
# Установка зависимостей
npm install --production

# Генерация Prisma клиента
npx prisma generate

# Применение миграций
npx prisma migrate deploy

# Инициализация БД (создание админа)
npm run db:init

# Сборка проекта
npm run build

# Запуск через PM2
pm2 start dist/index.js --name giveaway-backend

# Сохранение конфигурации PM2
pm2 save

# Автозапуск PM2 при загрузке
pm2 startup
# Выполните команду из вывода (например: env PATH=... pm2 startup)
```

### Шаг 8: Настройка брандмауэра

```bash
# Разрешить порты
ufw allow 22/tcp    # SSH
ufw allow 5000/tcp  # Backend API
ufw allow 5432/tcp  # PostgreSQL (опционально, если нужно удаленное подключение)
ufw enable
```

### Шаг 9: Проверка backend

```bash
# Проверка статуса
pm2 status

# Просмотр логов
pm2 logs giveaway-backend

# Проверка API
curl http://localhost:5000/api/health
```

**Ожидаемый ответ:**
```json
{
  "status": "ok",
  "timestamp": "2026-03-20T...",
  "uptime": 123.456
}
```

---

## 3️⃣ Деплой Frontend на Vercel

### Шаг 1: Подготовка

1. Установите [Vercel CLI](https://vercel.com/docs/cli):
   ```bash
   npm i -g vercel
   ```

2. Или используйте [GitHub](https://github.com/) + [Vercel Dashboard](https://vercel.com/dashboard)

### Шаг 2: Деплой через CLI

```bash
cd frontend

# Логин в Vercel
vercel login

# Деплой
vercel
```

**Ответьте на вопросы:**
- Set up and deploy? **Yes**
- Which scope? **Выберите аккаунт**
- Link to existing project? **No**
- Project name? **giveaway-aggregator**
- Directory? **./frontend** (если в корне)
- Override settings? **No**

### Шаг 3: Настройка переменных окружения

**В Vercel Dashboard:**

1. Project Settings → Environment Variables
2. Добавьте переменные (если нужны):
   ```
   VITE_API_URL=https://ВАШ_TIMWEB_URL:5000/api
   ```

### Шаг 4: Обновление vercel.json

**Откройте `frontend/vercel.json` и замените `YOUR_TIMEWEB_URL`:**

```json
{
  "rewrites": [
    {
      "source": "/api/(.*)",
      "destination": "https://ВАШ_IP_ИЛИ_ДОМЕН:5000/api/$1"
    },
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

### Шаг 5: Повторный деплой

```bash
vercel --prod
```

**Vercel выдаст URL:** `https://your-app.vercel.app`

---

## 4️⃣ Настройка CORS и проверка

### Backend (Timeweb)

**Обновите `.env` на сервере:**

```bash
nano /var/www/giveaway-backend/.env
```

**Добавьте Vercel URL в ALLOWED_ORIGINS:**

```env
ALLOWED_ORIGINS="https://your-app.vercel.app,http://localhost:3000"
```

**Перезапустите backend:**

```bash
pm2 restart giveaway-backend
```

### Frontend (Vercel)

**Обновите `vercel.json` с правильным backend URL:**

```bash
cd frontend
vercel --prod
```

### Проверка работы

1. **Откройте Vercel URL** в браузере
2. **Проверьте витрину** — должны отображаться розыгрыши
3. **Войдите в админ-панель:**
   - URL: `https://your-app.vercel.app/admin/login`
   - Логин: `admin`
   - Пароль: `admin123`

4. **Создайте тестовый розыгрыш**

---

## 5️⃣ Решение проблем

### ❌ Ошибка CORS

**Симптомы:**
```
Access to fetch at ... has been blocked by CORS policy
```

**Решение:**

1. Проверьте `.env` на backend:
   ```env
   ALLOWED_ORIGINS="https://your-app.vercel.app"
   ```

2. Перезапустите backend:
   ```bash
   pm2 restart giveaway-backend
   ```

3. Проверьте `vercel.json` — путь должен начинаться с `/api/`

---

### ❌ 502 Bad Gateway

**Симптомы:** Frontend не может подключиться к backend

**Решение:**

1. Проверьте статус backend:
   ```bash
   pm2 status
   ```

2. Проверьте логи:
   ```bash
   pm2 logs giveaway-backend
   ```

3. Убедитесь, что порт 5000 открыт:
   ```bash
   ufw status
   ```

---

### ❌ Ошибка подключения к БД

**Симптомы:**
```
Can't reach database server
```

**Решение:**

1. Проверьте PostgreSQL:
   ```bash
   systemctl status postgresql
   ```

2. Проверьте `.env`:
   ```bash
   cat /var/www/giveaway-backend/.env
   ```

3. Перезапустите PostgreSQL:
   ```bash
   systemctl restart postgresql
   ```

---

### ❌ Vercel деплой не работает

**Симптомы:** Белый экран или 404

**Решение:**

1. Проверьте `vercel.json`:
   ```json
   {
     "rewrites": [
       { "source": "/(.*)", "destination": "/index.html" }
     ]
   }
   ```

2. Проверьте логи в Vercel Dashboard → Functions → Logs

3. Попробуйте локально:
   ```bash
   vercel dev
   ```

---

## 📊 Архитектура после деплоя

```
┌─────────────────┐
│   Vercel CDN    │
│  (Frontend)     │
│  your-app.vercel.app
└────────┬────────┘
         │
         │ HTTPS /api/*
         │
         ▼
┌─────────────────┐
│   Timeweb VPS   │
│   (Backend)     │
│   IP:5000       │
└────────┬────────┘
         │
         │ PostgreSQL
         │
         ▼
┌─────────────────┐
│   PostgreSQL    │
│   giveaway_db   │
└─────────────────┘
```

---

## ✅ Чек-лист успешного деплоя

- [ ] Backend запущен на Timeweb (`pm2 status` → `online`)
- [ ] PostgreSQL подключен (`curl localhost:5000/api/health`)
- [ ] Frontend деплоен на Vercel
- [ ] CORS настроен (ALLOWED_ORIGINS)
- [ ] Витрина загружается
- [ ] Админ-панель работает
- [ ] Создание розыгрышей работает
- [ ] Загрузка изображений работает
- [ ] HTTPS работает (зелёный замок)

---

## 🔒 Безопасность

### После деплоя:

1. **Смените пароль админа:**
   - Войдите в админ-панель
   - Смените пароль через API (если реализовано)
   - Или пересоздайте админа в БД

2. **Настройте брандмауэр:**
   ```bash
   ufw allow 22/tcp
   ufw allow 5000/tcp
   ufw enable
   ```

3. **Обновите JWT_SECRET:**
   ```env
   JWT_SECRET=$(openssl rand -hex 32)
   ```

4. **Настройте автоматические обновления:**
   ```bash
   apt install unattended-upgrades
   ```

---

## 📞 Поддержка

### Vercel:
- Документация: https://vercel.com/docs
- Dashboard: https://vercel.com/dashboard

### Timeweb Cloud:
- Панель: https://timeweb.cloud/
- Поддержка: 24/7 через тикеты
- Телефон: 8 800 555-78-23

---

**🎉 Успешного деплоя!** 🚀
