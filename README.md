# FSM Platform - Backend API

Fastify-based backend для Field Service Management платформы.

## Стек

- **Backend**: Node.js LTS, Fastify, REST API
- **Database**: PostgreSQL + Prisma ORM
- **Validation**: Zod schemas
- **TypeScript**: Строгая типизация
- **Docker**: PostgreSQL + Redis

## Быстрый старт

### 1. Установка зависимостей

```bash
npm install
```

### 2. Запуск базы данных

```bash
docker-compose up -d
```

### 3. Применение миграций

```bash
npm run prisma:migrate
```

### 4. Заполнение тестовыми данными

```bash
npm run prisma:seed
```

### 5. Запуск сервера

```bash
# Development mode с hot reload
npm run dev

# Production build
npm run build
npm start
```

Сервер запустится на `http://localhost:3000`

При запуске вы увидите красивый banner:

```
╔═══════════════════════════════════════════════════════════╗
║                                                           ║
║   🚀  FSM Platform API                                   ║
║                                                           ║
║   Local:   http://localhost:3000                         ║
║   Network: http://0.0.0.0:3000                           ║
║                                                           ║
║   📚 Docs:   http://localhost:3000/docs                  ║
║   🏥 Health: http://localhost:3000/health                ║
║                                                           ║
║   Environment: Development 🛠️                            ║
║                                                           ║
╚═══════════════════════════════════════════════════════════╝
```

## Логирование

Проект использует красивое логирование с цветами и эмодзи:

**Успешные запросы:**
```
→ GET    /jobs
✅ GET    /jobs 200 45ms
```

**Ошибки валидации:**
```
→ POST   /jobs
⚠️ POST   /jobs - Validation failed
⚠️ POST   /jobs 400 12ms
```

**Серверные ошибки:**
```
→ GET    /jobs/invalid
💥 GET    /jobs/invalid - Record not found
❌ GET    /jobs/invalid 500 234ms
```

**Цвета времени ответа:**
- 🟢 < 100ms - быстро
- 🟡 100-500ms - нормально
- 🔴 > 500ms - медленно

## Swagger Documentation

После запуска сервера, Swagger UI доступен по адресу:

**http://localhost:3000/docs**

Swagger предоставляет:
- Интерактивную документацию всех эндпоинтов
- Возможность тестировать API прямо из браузера
- Автоматическую валидацию запросов
- Примеры request/response для каждого эндпоинта

## API Endpoints

### Jobs (Задачи)

#### GET /jobs
Получить список всех задач с фильтрацией

**Query параметры:**
- `status` - фильтр по статусу (SCHEDULED, IN_PROGRESS, COMPLETED, CANCELLED)
- `assignedToId` - фильтр по исполнителю
- `clientId` - фильтр по клиенту
- `limit` - количество записей (по умолчанию 20)
- `offset` - смещение для пагинации

**Пример:**
```bash
curl http://localhost:3000/jobs?status=SCHEDULED&limit=10
```

#### GET /jobs/:id
Получить задачу по ID

**Пример:**
```bash
curl http://localhost:3000/jobs/clxxx123456789
```

#### POST /jobs
Создать новую задачу

**Body:**
```json
{
  "title": "Plumbing Repair",
  "description": "Fix leaking sink",
  "scheduledAt": "2026-05-14T10:00:00Z",
  "address": "123 Main St, San Francisco, CA",
  "latitude": 37.7749,
  "longitude": -122.4194,
  "estimatedPrice": 150.00,
  "clientId": "seed-client-1"
}
```

**Пример:**
```bash
curl -X POST http://localhost:3000/jobs \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Emergency Repair",
    "scheduledAt": "2026-05-14T14:00:00Z",
    "address": "456 Oak Ave",
    "clientId": "seed-client-1"
  }'
```

#### PATCH /jobs/:id
Обновить задачу

**Body (все поля опциональны):**
```json
{
  "status": "IN_PROGRESS",
  "finalPrice": 175.00,
  "completedAt": "2026-05-13T15:30:00Z"
}
```

**Пример:**
```bash
curl -X PATCH http://localhost:3000/jobs/clxxx123456789 \
  -H "Content-Type: application/json" \
  -d '{"status": "COMPLETED", "finalPrice": 150.00}'
```

#### DELETE /jobs/:id
Удалить задачу

**Пример:**
```bash
curl -X DELETE http://localhost:3000/jobs/clxxx123456789
```

### Clients (Клиенты)

#### GET /clients
Получить список всех клиентов

**Пример:**
```bash
curl http://localhost:3000/clients
```

#### GET /clients/:id
Получить клиента по ID с историей задач

**Пример:**
```bash
curl http://localhost:3000/clients/seed-client-1
```

#### POST /clients
Создать нового клиента

**Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "+1-555-1234",
  "address": "789 Pine St, New York, NY",
  "companyId": "clxxx123456789"
}
```

**Пример:**
```bash
curl -X POST http://localhost:3000/clients \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Jane Smith",
    "phone": "+1-555-5678",
    "companyId": "clxxx123456789"
  }'
```

#### PATCH /clients/:id
Обновить клиента

**Пример:**
```bash
curl -X PATCH http://localhost:3000/clients/seed-client-1 \
  -H "Content-Type: application/json" \
  -d '{"email": "newemail@example.com"}'
```

#### DELETE /clients/:id
Удалить клиента

**Пример:**
```bash
curl -X DELETE http://localhost:3000/clients/seed-client-1
```

## Структура проекта

```
src/
├── app.ts              # Fastify app configuration
├── server.ts           # Server entry point
├── lib/
│   └── prisma.ts       # Prisma client singleton
├── plugins/
│   ├── sensible.ts     # HTTP utilities plugin
│   └── support.ts      # Custom plugins
├── routes/
│   ├── jobs.ts         # Jobs endpoints
│   ├── clients.ts      # Clients endpoints
│   └── root.ts         # Root endpoint
└── schemas/
    ├── job.schema.ts   # Job validation schemas
    └── client.schema.ts # Client validation schemas

prisma/
├── schema.prisma       # Database schema
├── seed.ts             # Seed script
└── migrations/         # Database migrations
```

## Database Schema

### Company (Multi-tenancy)
- Организация/компания
- Связь с users, jobs, clients

### User (Роли)
- OWNER - владелец компании
- ADMIN - администратор
- DISPATCHER - диспетчер
- FIELD_WORKER - полевой работник

### Client
- Клиенты компании
- История задач

### Job
- Задачи/заказы
- Статусы: SCHEDULED, IN_PROGRESS, COMPLETED, CANCELLED
- Геолокация (latitude, longitude)
- Pricing (estimated, final)

## Полезные команды

```bash
# Prisma Studio - GUI для базы данных
npm run prisma:studio

# Пересоздать базу
npm run prisma:migrate -- --name migration_name

# Сгенерировать Prisma Client
npm run prisma:generate

# Остановить Docker контейнеры
docker-compose down

# Посмотреть логи контейнеров
docker-compose logs -f
```

## Environment Variables

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5433/fsm_dev?schema=public"
REDIS_URL="redis://localhost:6379"
NODE_ENV="development"
PORT=3000
```

## Тестовые данные

После выполнения `npm run prisma:seed` будут созданы:

- 1 компания: Demo Service Company
- 3 пользователя: Owner, Dispatcher, Field Worker
- 2 клиента: Alice Johnson, Bob Smith
- 2 задачи: Plumbing Repair (SCHEDULED), HVAC Maintenance (IN_PROGRESS)

## Следующие шаги

- [ ] Добавить tRPC для type-safe API
- [ ] Реализовать WebSocket для real-time обновлений
- [ ] Добавить JWT authentication
- [ ] Реализовать RBAC middleware
- [ ] Интеграция с Stripe
- [ ] Добавить BullMQ для фоновых задач
- [ ] Настроить CI/CD
