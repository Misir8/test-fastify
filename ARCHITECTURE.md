# Architecture Overview

## Модульная структура проекта

Проект организован по **модульному принципу** - каждая фича (job, client) содержит всю свою логику в одной папке.

```
src/
├── modules/                    # Модули приложения
│   ├── job/                   # Job модуль
│   │   ├── job.types.ts       # Zod схемы + DTOs + Mappers
│   │   ├── job.service.ts     # Бизнес-логика
│   │   ├── job.routes.ts      # HTTP handlers
│   │   └── index.ts           # Public API модуля
│   │
│   └── client/                # Client модуль
│       ├── client.types.ts
│       ├── client.service.ts
│       ├── client.routes.ts
│       └── index.ts
│
├── lib/                       # Shared utilities
│   ├── prisma.ts             # Database client
│   └── error-handler.ts      # Global error handler
│
├── plugins/                   # Fastify plugins
│   ├── sensible.ts
│   └── support.ts
│
├── routes/                    # Route registry (re-exports)
│   ├── jobs.ts               # → modules/job/job.routes.ts
│   └── clients.ts            # → modules/client/client.routes.ts
│
├── app.ts                     # App configuration
└── server.ts                  # Server entry point
```

## Слои архитектуры

### 1. **Types Layer** (`*.types.ts`)
Содержит:
- **Zod схемы** для валидации входных данных
- **DTOs** (Data Transfer Objects) - типы, генерируемые из Zod
- **Response DTOs** - кастомные интерфейсы для ответов
- **Mappers** - функции преобразования Prisma → DTO

**Пример:**
```typescript
// Validation schema
export const createJobSchema = z.object({
  title: z.string().min(1),
  // ...
});

// DTO (generated from Zod)
export type CreateJobDto = z.infer<typeof createJobSchema>;

// Response DTO (custom)
export interface JobResponseDto {
  id: string;
  title: string;
  // ...
}

// Mapper
export function toJobResponseDto(job: Job): JobResponseDto {
  return { /* ... */ };
}
```

**Преимущества:**
- ✅ Один источник правды (Zod схемы)
- ✅ Типы автоматически синхронизированы с валидацией
- ✅ Нет дублирования кода

### 2. **Service Layer** (`*.service.ts`)
Содержит всю бизнес-логику:
- CRUD операции
- Валидация бизнес-правил
- Работа с базой данных через Prisma
- Трансформация данных через mappers

**Пример:**
```typescript
export class JobService {
  async findAll(query: JobQuery): Promise<JobListResponseDto> {
    // Бизнес-логика
    const jobs = await prisma.job.findMany({...});
    return { data: jobs.map(toJobResponseDto) };
  }
}
```

**Преимущества:**
- ✅ Переиспользование логики (из REST, tRPC, WebSocket)
- ✅ Легко тестировать
- ✅ Независимость от HTTP

### 3. **Routes Layer** (`*.routes.ts`)
Тонкий слой HTTP handlers:
- Валидация входных данных (Zod)
- Вызов сервисов
- Обработка HTTP статусов
- Swagger документация

**Пример:**
```typescript
fastify.post<{ Body: CreateJobDto }>('/jobs', {
  schema: { /* Swagger */ },
}, async (request, reply) => {
  const data = createJobSchema.parse(request.body);
  const job = await jobService.create(data);
  return reply.code(201).send(job);
});
```

**Преимущества:**
- ✅ Минимум логики в роутах
- ✅ Легко читать и поддерживать
- ✅ Автоматическая документация

## Ключевые улучшения

### ✅ Централизованная обработка ошибок
```typescript
// lib/error-handler.ts
export async function errorHandler(error, request, reply) {
  // Zod errors → красивые сообщения
  // Prisma errors → понятные коды
  // Все остальное → 500
}
```

### ✅ Модульность
Каждый модуль независим и содержит:
- Types (схемы + DTOs)
- Service (логика)
- Routes (HTTP)

Легко добавить новый модуль:
```bash
src/modules/user/
  ├── user.types.ts
  ├── user.service.ts
  └── user.routes.ts
```

### ✅ Типобезопасность
- DTOs генерируются из Zod
- Prisma генерирует типы из схемы
- TypeScript проверяет все на этапе компиляции

### ✅ Переиспользование
Service Layer можно использовать из:
- REST API (текущая реализация)
- tRPC endpoints
- WebSocket handlers
- Background jobs
- CLI команд

## Добавление нового модуля

1. Создайте папку `src/modules/feature/`
2. Создайте файлы:
   - `feature.types.ts` - схемы и DTOs
   - `feature.service.ts` - бизнес-логика
   - `feature.routes.ts` - HTTP handlers
   - `index.ts` - экспорты
3. Добавьте роут в `src/routes/feature.ts`:
   ```typescript
   export { default } from '../modules/feature/feature.routes';
   ```

## Best Practices

### DO ✅
- Генерируйте DTOs из Zod схем
- Держите роуты тонкими
- Всю логику в сервисы
- Используйте mappers для трансформации
- Обрабатывайте ошибки в error handler

### DON'T ❌
- Не дублируйте типы и схемы
- Не пишите бизнес-логику в роутах
- Не используйте `any` (кроме крайних случаев)
- Не обрабатывайте ошибки в каждом роуте (есть global handler)

## Тестирование

```typescript
// Тестируем сервисы (unit tests)
describe('JobService', () => {
  it('should create job', async () => {
    const job = await jobService.create({...});
    expect(job.id).toBeDefined();
  });
});

// Тестируем роуты (integration tests)
describe('POST /jobs', () => {
  it('should return 201', async () => {
    const response = await fastify.inject({
      method: 'POST',
      url: '/jobs',
      payload: {...}
    });
    expect(response.statusCode).toBe(201);
  });
});
```

## Дальнейшие улучшения

1. **Repository Pattern** - если нужна абстракция от Prisma
2. **Config Management** - централизованная конфигурация
3. **Auth Middleware** - JWT + multi-tenancy
4. **Rate Limiting** - защита от abuse
5. **Monitoring** - метрики и трейсинг

## Логирование

Проект использует **Pino** с красивым форматированием через `pino-pretty` и `chalk`:

### Startup Banner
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

### Request/Response Logs
- **Входящие запросы**: `→ GET /jobs`
- **Успешные ответы**: `✅ GET /jobs 200 45ms` (зеленый)
- **Клиентские ошибки**: `⚠️ POST /jobs 400 12ms` (желтый)
- **Серверные ошибки**: `❌ GET /jobs 500 234ms` (красный)
- **Редиректы**: `↪️ GET /old 301 5ms` (голубой)

### Время ответа
- **< 100ms**: зеленый
- **100-500ms**: желтый
- **> 500ms**: красный

### Error Logs
- **Validation errors**: `⚠️ POST /jobs - Validation failed`
- **Database errors**: `⚠️ POST /jobs - Invalid reference`
- **Server errors**: `💥 GET /jobs - Internal error message`

Все логи форматируются с помощью:
- `src/plugins/logger.ts` - кастомный плагин для request/response
- `src/lib/error-handler.ts` - централизованная обработка ошибок
- `chalk` - цветной вывод в терминал
