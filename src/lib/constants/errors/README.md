# Error Constants

Централизованные константы для сообщений об ошибках.

## Структура

```
errors/
├── common.errors.ts    # Общие ошибки (INTERNAL_SERVER_ERROR, VALIDATION_FAILED, etc.)
├── job.errors.ts       # Ошибки модуля Job
├── client.errors.ts    # Ошибки модуля Client
└── index.ts            # Экспорт всех констант
```

## Использование

### 1. Импорт констант

```typescript
import { JOB_ERRORS, CLIENT_ERRORS, COMMON_ERRORS } from '@/lib/constants/errors';
import { NotFoundException, BadRequestException } from '@/lib/http-exceptions';
```

### 2. Использование в сервисах

```typescript
// ❌ Плохо - хардкод строк
throw new NotFoundException(`Job with ID "${id}" not found`);

// ✅ Хорошо - использование констант
throw new NotFoundException(JOB_ERRORS.JOB_NOT_FOUND, { id });
```

### 3. Примеры

```typescript
// Job Service
if (!job) {
  throw new NotFoundException(JOB_ERRORS.JOB_NOT_FOUND, { id });
}

if (!client) {
  throw new NotFoundException(JOB_ERRORS.JOB_CLIENT_NOT_FOUND, { clientId });
}

if (!user) {
  throw new NotFoundException(JOB_ERRORS.JOB_USER_NOT_FOUND, { userId });
}

// Client Service
if (!client) {
  throw new NotFoundException(CLIENT_ERRORS.CLIENT_NOT_FOUND, { id });
}

if (!company) {
  throw new NotFoundException(CLIENT_ERRORS.CLIENT_COMPANY_NOT_FOUND, { companyId });
}
```

## Формат констант

Все константы следуют формату `МОДУЛЬ_ОПИСАНИЕ`:

```typescript
export const JOB_ERRORS = {
  JOB_NOT_FOUND: 'JOB_NOT_FOUND',
  JOB_CLIENT_NOT_FOUND: 'JOB_CLIENT_NOT_FOUND',
  JOB_USER_NOT_FOUND: 'JOB_USER_NOT_FOUND',
} as const;
```

## Преимущества

1. **Централизация** - все ошибки в одном месте
2. **Типобезопасность** - TypeScript проверяет существование констант
3. **Рефакторинг** - легко изменить текст ошибки во всем проекте
4. **Консистентность** - одинаковый формат ошибок
5. **i18n ready** - легко добавить переводы в будущем

## Добавление новых ошибок

1. Добавьте константу в соответствующий файл:

```typescript
// job.errors.ts
export const JOB_ERRORS = {
  // ... existing errors
  JOB_CANNOT_ASSIGN_TO_COMPLETED: 'JOB_CANNOT_ASSIGN_TO_COMPLETED',
} as const;
```

2. Используйте в коде:

```typescript
if (job.status === 'COMPLETED') {
  throw new BadRequestException(JOB_ERRORS.JOB_CANNOT_ASSIGN_TO_COMPLETED, { 
    jobId: job.id 
  });
}
```

## Response Format

Когда вы бросаете exception с константой:

```typescript
throw new NotFoundException(JOB_ERRORS.JOB_NOT_FOUND, { id: '123' });
```

Клиент получает:

```json
{
  "error": "Not Found",
  "message": "JOB_NOT_FOUND",
  "statusCode": 404,
  "details": {
    "id": "123"
  }
}
```

Frontend может использовать `message` для отображения локализованного текста:

```typescript
// Frontend
const errorMessages = {
  JOB_NOT_FOUND: 'Задача не найдена',
  JOB_CLIENT_NOT_FOUND: 'Клиент не найден',
  // ...
};

const displayError = errorMessages[error.message] || 'Произошла ошибка';
```
